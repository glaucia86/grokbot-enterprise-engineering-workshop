import postgres from "postgres";
import { expect, test } from "vitest";
import { labConnectionString } from "../../src/server/db/lab-config";
import { withLabSyncParticipant } from "../../src/server/db/lab-sync-barrier";

test("PostgreSQL reports when the second transaction depends on the participant at the checkpoint", async () => {
  const db = postgres(labConnectionString(), { max: 2, connect_timeout: 3, connection: { statement_timeout: 2500 } });
  const header = `ph42-${crypto.randomUUID()}:2`;
  const firstAtCheckpoint = Promise.withResolvers<void>();
  const key = crypto.getRandomValues(new Int32Array(1))[0];
  const transactions = [1, 2].map((order) => db.begin((transaction) => withLabSyncParticipant(
    header,
    "integration-test",
    async () => (await transaction<{ pid: number }[]>`select pg_backend_pid() as pid`)[0].pid,
    undefined,
    async (afterBudgetRead) => {
      if (order === 2) await firstAtCheckpoint.promise;
      await transaction`select pg_advisory_xact_lock(${key}::int, 42)`;
      if (order === 1) firstAtCheckpoint.resolve();
      await afterBudgetRead?.();
      return order;
    },
  )));

  try {
    await expect(Promise.all(transactions)).resolves.toEqual([1, 2]);
  } finally {
    firstAtCheckpoint.resolve();
    await db.end({ timeout: 1 });
  }
});
