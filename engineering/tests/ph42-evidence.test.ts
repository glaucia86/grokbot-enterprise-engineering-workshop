import { expect, test } from "vitest";
import { PH42_SOURCE, verifyPh42Observation } from "../../scripts/ph42-evidence";

const center = "30000000-0000-4000-8000-000000000001";
const first = "30000000-0000-4000-8000-000000000002";
const second = "30000000-0000-4000-8000-000000000003";

function snapshot(approved: number) {
  return {
    costCenterId: center,
    costCenterCode: "CC-PH42-TEST",
    allocatedBudgetMinor: 1_000_000,
    committedBudgetMinor: approved * 700_000,
    availableBudgetMinor: 1_000_000 - approved * 700_000,
    commitmentsCount: approved,
    commitmentsSumMinor: approved * 700_000,
    approvedRequestCount: approved,
    approvedAuditCount: approved,
    requests: [first, second].map((id, index) => ({
      id,
      status: index < approved ? "APPROVED" : "PENDING",
      amountMinor: 700_000,
      commitmentsCount: Number(index < approved),
      commitmentsSumMinor: index < approved ? 700_000 : 0,
      approvedAuditCount: Number(index < approved),
    })),
  };
}

function report(approved: 1 | 2) {
  return {
    source: PH42_SOURCE,
    status: approved === 2 ? "fail" : "pass",
    before: snapshot(0),
    after: snapshot(approved),
    responses: [
      { requestId: first, httpStatus: 200, requestStatus: "APPROVED", errorCode: null },
      approved === 2
        ? { requestId: second, httpStatus: 200, requestStatus: "APPROVED", errorCode: null }
        : { requestId: second, httpStatus: 409, requestStatus: null, errorCode: "INSUFFICIENT_BUDGET" },
    ],
  };
}

test("proof requires both the expected exit and matching HTTP and persisted observations", () => {
  expect(verifyPh42Observation(report(2), 1, true)).toBe("pass");
  expect(verifyPh42Observation(report(1), 0, false)).toBe("pass");
  expect(verifyPh42Observation(report(2), 0, true)).toBe("fail");
  expect(verifyPh42Observation(report(1), 1, true)).toBe("fail");
  expect(verifyPh42Observation(undefined, 1, true)).toBe("fail");
});

test("HTTP 500 and infrastructure timeouts cannot prove the expected defect", () => {
  const failed = report(2);
  failed.responses[1].httpStatus = 500;
  expect(verifyPh42Observation(failed, 1, true)).toBe("blocked");
  expect(verifyPh42Observation({ source: PH42_SOURCE, status: "blocked", message: "timed out" }, 2, true)).toBe("blocked");
});

test("approval counts cannot replace the persisted loser state and audit evidence", () => {
  const wrongState = report(1);
  wrongState.after.requests[1].status = "REJECTED";
  expect(verifyPh42Observation(wrongState, 0, false)).toBe("fail");
  const wrongAudit = report(2);
  wrongAudit.after.approvedAuditCount = 1;
  expect(verifyPh42Observation(wrongAudit, 1, true)).toBe("fail");
});

test("matching totals cannot hide commitments or approval events on the wrong request", () => {
  const wrongCommitments = report(1);
  wrongCommitments.after.requests[0].commitmentsCount = 0;
  wrongCommitments.after.requests[1].commitmentsCount = 1;
  expect(verifyPh42Observation(wrongCommitments, 0, false)).toBe("fail");

  const wrongAudits = report(2);
  wrongAudits.after.requests[0].approvedAuditCount = 0;
  wrongAudits.after.requests[1].approvedAuditCount = 2;
  expect(verifyPh42Observation(wrongAudits, 1, true)).toBe("fail");
});
