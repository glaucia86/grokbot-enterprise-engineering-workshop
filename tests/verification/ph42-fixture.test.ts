import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "vitest";
import { evaluatePh42Fixture } from "../../scripts/ph42-fixture";

const expectedSnapshot = {
  source: "synthetic-snapshot",
  status: "fail",
  httpStatuses: [201, 201],
  sameRequest: false,
  requestCount: 2,
  creationEventCount: 2,
} as const;

test("the synthetic PH-42 fixture reports the expected red snapshot without a database", () => {
  assert.deepEqual(evaluatePh42Fixture(), expectedSnapshot);
});

test("verify:ph42-fixture exits 1 with the synthetic snapshot payload", () => {
  const result = spawnSync(process.execPath, ["--bun", "scripts/verify-ph42-fixture.ts"], {
    encoding: "utf8",
    timeout: 12_000,
  });
  assert.equal(result.status, 1, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), expectedSnapshot);
});
