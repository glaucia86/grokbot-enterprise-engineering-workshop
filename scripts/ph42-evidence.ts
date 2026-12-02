import { z } from "zod";

export const ALLOCATED_MINOR = 1_000_000;
export const REQUEST_AMOUNT_MINOR = 700_000;
export const PH42_SOURCE = "live-loopback-ph42";

const snapshotSchema = z.object({
  costCenterId: z.uuid(),
  costCenterCode: z.string(),
  allocatedBudgetMinor: z.int(),
  committedBudgetMinor: z.int(),
  availableBudgetMinor: z.int(),
  commitmentsCount: z.int(),
  commitmentsSumMinor: z.int(),
  approvedRequestCount: z.int(),
  approvedAuditCount: z.int(),
  requests: z.array(z.object({
    id: z.uuid(),
    status: z.string(),
    amountMinor: z.int(),
    commitmentsCount: z.int(),
    commitmentsSumMinor: z.int(),
    approvedAuditCount: z.int(),
  })),
});

export type BudgetSnapshot = z.infer<typeof snapshotSchema>;

const responseSchema = z.object({
  requestId: z.uuid(),
  httpStatus: z.int(),
  requestStatus: z.string().nullable(),
  errorCode: z.string().nullable(),
});

const observationSchema = z.object({
  source: z.literal(PH42_SOURCE),
  before: snapshotSchema,
  after: snapshotSchema,
  responses: z.tuple([responseSchema, responseSchema]),
});

export function violatedInvariants(after: BudgetSnapshot) {
  const violations: string[] = [];
  if (after.committedBudgetMinor > after.allocatedBudgetMinor || after.committedBudgetMinor !== after.commitmentsSumMinor) {
    violations.push("INV-01");
  }
  if (after.availableBudgetMinor < 0) violations.push("INV-02");
  if (after.requests.some((request) => request.approvedAuditCount !== Number(request.status === "APPROVED"))) {
    violations.push("INV-08");
  }
  if (after.commitmentsCount !== after.approvedRequestCount || after.requests.some((request) => {
    const approved = Number(request.status === "APPROVED");
    return request.commitmentsCount !== approved || request.commitmentsSumMinor !== approved * request.amountMinor;
  })) violations.push("INV-09");
  return violations;
}

function matchesBudget(snapshot: BudgetSnapshot, approvals: number) {
  const committed = approvals * REQUEST_AMOUNT_MINOR;
  return snapshot.allocatedBudgetMinor === ALLOCATED_MINOR &&
    snapshot.committedBudgetMinor === committed &&
    snapshot.availableBudgetMinor === ALLOCATED_MINOR - committed &&
    snapshot.commitmentsCount === approvals && snapshot.commitmentsSumMinor === committed &&
    snapshot.approvedRequestCount === approvals && snapshot.approvedAuditCount === approvals;
}

function matchesRequest(snapshot: BudgetSnapshot, id: string, status: "APPROVED" | "PENDING") {
  const request = snapshot.requests.find((request) => request.id === id);
  const approved = Number(status === "APPROVED");
  return request?.status === status && request.amountMinor === REQUEST_AMOUNT_MINOR &&
    request.commitmentsCount === approved && request.approvedAuditCount === approved &&
    request.commitmentsSumMinor === approved * REQUEST_AMOUNT_MINOR;
}

export function classifyPh42Observation(value: unknown): "serialized" | "reproduced" | "unexpected" | "blocked" {
  const parsed = observationSchema.safeParse(value);
  if (!parsed.success) return "unexpected";

  const { before, after, responses } = parsed.data;
  if (responses.some(({ httpStatus }) => httpStatus >= 500)) return "blocked";
  if (
    !matchesBudget(before, 0) || before.costCenterId !== after.costCenterId ||
    before.costCenterCode !== after.costCenterCode || before.requests.length !== 2 || after.requests.length !== 2 ||
    responses[0].requestId === responses[1].requestId ||
    !responses.every(({ requestId }) => matchesRequest(before, requestId, "PENDING"))
  ) return "unexpected";

  const outcomes = responses.map(({ requestId, httpStatus, requestStatus, errorCode }) => {
    if (httpStatus === 200 && requestStatus === "APPROVED" && errorCode === null && matchesRequest(after, requestId, "APPROVED")) return "approved";
    if (httpStatus === 409 && requestStatus === null && errorCode === "INSUFFICIENT_BUDGET" && matchesRequest(after, requestId, "PENDING")) return "declined";
    return "unexpected";
  });
  if (outcomes.every((outcome) => outcome === "approved") && matchesBudget(after, 2)) return "reproduced";
  if (outcomes.includes("approved") && outcomes.includes("declined") && matchesBudget(after, 1)) return "serialized";
  return "unexpected";
}

export function verifyPh42Observation(report: Record<string, unknown> | undefined, exitCode: number | null, expectDefect: boolean) {
  if (exitCode === 2 && report?.source === PH42_SOURCE && report.status === "blocked") return "blocked";
  const outcome = classifyPh42Observation(report);
  if (outcome === "blocked") return "blocked";
  const evidenceMatches = expectDefect ? outcome === "reproduced" : outcome === "serialized";
  const statusMatches = report?.status === (expectDefect ? "fail" : "pass");
  return evidenceMatches && statusMatches && exitCode === (expectDefect ? 1 : 0) ? "pass" : "fail";
}
