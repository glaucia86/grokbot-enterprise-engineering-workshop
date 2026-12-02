import postgres from "postgres";
import { isLabEnabled, labConnectionString } from "./lab-config";

type Participant = { pid?: number; readComplete: boolean };
type Group = {
  participants: Set<Participant>;
  ready: PromiseWithResolvers<void>;
  settled: boolean;
  deadline: ReturnType<typeof setTimeout>;
  poll?: ReturnType<typeof setTimeout>;
  observer?: postgres.Sql;
};

const groups = new Map<string, Group>();
const barrierPattern = /^([A-Za-z0-9_-]{1,64}):([2-8])$/;
const participantsPerGroup = 2;

function settle(group: Group, error?: Error) {
  if (group.settled) return;
  group.settled = true;
  clearTimeout(group.deadline);
  clearTimeout(group.poll);
  const complete = () => error ? group.ready.reject(error) : group.ready.resolve();
  if (!group.observer) complete();
  else void group.observer.end({ timeout: 0 }).then(complete, () => {
    group.ready.reject(error ?? new Error("Lab synchronization observer failed to close."));
  });
}

function newGroup(): Group {
  const ready = Promise.withResolvers<void>();
  // The deadline can expire while every participant is still in a query.
  void ready.promise.catch(() => {});
  const group: Group = {
    participants: new Set(),
    ready,
    settled: false,
    deadline: setTimeout(() => settle(group, new Error("Lab synchronization timed out.")), 2_000),
  };
  return group;
}

function observeWhenReady(group: Group) {
  if (group.settled || group.observer || group.participants.size !== participantsPerGroup) return;
  const participants = [...group.participants];
  const pids = participants.flatMap(({ pid }) => pid === undefined ? [] : [pid]);
  if (pids.length !== participantsPerGroup || !participants.some(({ readComplete }) => readComplete)) return;

  try {
    const observer = postgres(labConnectionString(), {
      max: 1,
      connect_timeout: 1,
      connection: {
        application_name: "procurement-lab-sync",
        default_transaction_read_only: true,
        statement_timeout: 500,
      },
    });
    group.observer = observer;
    const poll = async () => {
      try {
        const rows = await observer<{ pid: number; blockers: number[] }[]>`
          select pid, pg_blocking_pids(pid) as blockers from unnest(${pids}::int[]) as member(pid)
        `;
        if (group.settled) return;
        const readers = new Set(participants.filter(({ readComplete }) => readComplete).map(({ pid }) => pid));
        // Only dependencies on participants parked at this checkpoint can permit progress.
        const canRelease = participants.every(({ pid, readComplete }) => {
          if (readComplete) return true;
          const blockers = rows.find((row) => row.pid === pid)?.blockers;
          return blockers !== undefined && blockers.length > 0 && blockers.every((blocker) => readers.has(blocker));
        });
        if (canRelease) settle(group);
        else group.poll = setTimeout(() => void poll(), 25);
      } catch {
        settle(group, new Error("Lab synchronization observer failed."));
      }
    };
    void poll();
  } catch {
    settle(group, new Error("Lab synchronization observer failed."));
  }
}

export async function withLabSyncParticipant<T>(
  header: string | undefined,
  tenantId: string,
  backendPid: () => Promise<number>,
  signal: AbortSignal | undefined,
  run: (afterBudgetRead?: () => Promise<void>) => Promise<T>,
): Promise<T> {
  const match = isLabEnabled() && header ? barrierPattern.exec(header.trim()) : null;
  if (!match) return run();
  if (Number(match[2]) !== participantsPerGroup) throw new Error("Lab synchronization requires two participants.");

  const key = `${tenantId}:${match[1]}`;
  const group = groups.get(key) ?? newGroup();
  groups.set(key, group);
  if (group.settled) {
    await group.ready.promise;
    throw new Error("Lab synchronization group already released.");
  }
  if (group.participants.size >= participantsPerGroup) {
    const error = new Error("Invalid lab synchronization group membership.");
    settle(group, error);
    throw error;
  }

  const participant: Participant = { readComplete: false };
  group.participants.add(participant);
  const cancel = () => settle(group, new Error("Lab synchronization participant cancelled."));
  signal?.addEventListener("abort", cancel, { once: true });

  try {
    if (signal?.aborted) {
      cancel();
      await group.ready.promise;
    }
    const pid = await backendPid();
    if ([...group.participants].some((member) => member.pid === pid)) {
      throw new Error("Duplicate lab synchronization backend.");
    }
    participant.pid = pid;
    if (group.settled) await group.ready.promise;
    observeWhenReady(group);

    return await run(async () => {
      participant.readComplete = true;
      observeWhenReady(group);
      await group.ready.promise;
      signal?.throwIfAborted();
    });
  } finally {
    signal?.removeEventListener("abort", cancel);
    settle(group, new Error("Lab synchronization participant exited before the checkpoint."));
    group.participants.delete(participant);
    if (group.participants.size === 0) groups.delete(key);
  }
}
