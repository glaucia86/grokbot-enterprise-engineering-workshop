import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { withLabSyncParticipant } from "../../src/server/db/lab-sync-barrier";

const observer = vi.hoisted(() => ({ probe: vi.fn(), end: vi.fn(async () => {}) }));
vi.mock("postgres", () => ({ default: () => Object.assign(observer.probe, { end: observer.end }) }));

const token = "ph42-test:2";
function participant(pid: number, read: () => Promise<void>, header = token, signal?: AbortSignal) {
  return withLabSyncParticipant(header, "tenant", async () => pid, signal, async (afterRead) => {
    await read();
    await afterRead?.();
    return pid;
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("WORKSHOP_LAB_MODE", "enabled");
  vi.stubEnv("WORKSHOP_DATABASE_URL", "postgresql://user:pw@127.0.0.1:5432/procurement_hub_lab");
  observer.probe.mockReset().mockResolvedValue([]);
  observer.end.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("waits for a delayed read and ignores blockers outside the current group", async () => {
  const secondRead = Promise.withResolvers<void>();
  const firstDone = vi.fn();
  const first = participant(1, async () => {}).then(firstDone);
  await vi.advanceTimersByTimeAsync(0);
  expect(firstDone).not.toHaveBeenCalled();
  observer.probe.mockResolvedValue([{ pid: 2, blockers: [1, 100] }]);
  const second = participant(2, () => secondRead.promise);
  await vi.advanceTimersByTimeAsync(25);
  expect(observer.probe).toHaveBeenCalled();
  expect(firstDone).not.toHaveBeenCalled();

  secondRead.resolve();
  await vi.advanceTimersByTimeAsync(25);
  await Promise.all([first, second]);
  expect(firstDone).toHaveBeenCalledWith(1);
  expect(observer.end).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});

test("releases the checkpoint on a same-group dependency without advancing the deadline", async () => {
  const secondRead = Promise.withResolvers<void>();
  observer.probe.mockResolvedValue([{ pid: 2, blockers: [1] }]);
  const first = participant(1, async () => {});
  const second = participant(2, () => secondRead.promise);
  await vi.advanceTimersByTimeAsync(0);
  await expect(first).resolves.toBe(1);
  secondRead.resolve();
  await expect(second).resolves.toBe(2);
  expect(vi.getTimerCount()).toBe(0);
});

test("missing and cancelled participants fail without releasing another group", async () => {
  const controller = new AbortController();
  const waiting = Promise.allSettled([
    participant(1, async () => {}, token, controller.signal),
    participant(3, async () => {}, "ph42-other:2"),
  ]);
  await vi.advanceTimersByTimeAsync(0);
  controller.abort();
  await vi.advanceTimersByTimeAsync(2_000);
  await expect(waiting).resolves.toMatchObject([
    { status: "rejected", reason: { message: expect.stringMatching(/cancel/i) } },
    { status: "rejected", reason: { message: expect.stringMatching(/timed out/i) } },
  ]);
  expect(observer.probe).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

test("an observer failure rejects both readings and the next group gets fresh state", async () => {
  observer.probe.mockRejectedValueOnce(new Error("observer unavailable"));
  const failed = Promise.allSettled([participant(1, async () => {}), participant(2, async () => {})]);
  await vi.advanceTimersByTimeAsync(0);
  await expect(failed).resolves.toMatchObject([{ status: "rejected" }, { status: "rejected" }]);
  expect(observer.end).toHaveBeenCalledTimes(1);

  const fresh = Promise.all([participant(1, async () => {}), participant(2, async () => {})]);
  await vi.advanceTimersByTimeAsync(0);
  await expect(fresh).resolves.toEqual([1, 2]);
  expect(vi.getTimerCount()).toBe(0);
});

test("a participant that completes before reading releases the other participant with an error", async () => {
  const waiting = Promise.allSettled([
    participant(1, async () => {}),
    withLabSyncParticipant(token, "tenant", async () => 2, undefined, async () => "early"),
  ]);
  await vi.advanceTimersByTimeAsync(0);
  await expect(waiting).resolves.toMatchObject([{ status: "rejected" }, { status: "fulfilled", value: "early" }]);
  expect(vi.getTimerCount()).toBe(0);
});

test("group sizes beyond the app pool capacity fail before opening an observer", async () => {
  const settled = Promise.allSettled([participant(1, async () => {}, "ph42-test:3")]);
  await vi.advanceTimersByTimeAsync(2_000);
  await expect(settled).resolves.toMatchObject([
    { status: "rejected", reason: { message: "Lab synchronization requires two participants." } },
  ]);
  expect(observer.probe).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});
