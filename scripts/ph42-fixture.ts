import fixture from "../fixtures/ph42-duplicate-snapshot.json";
import { evaluateConcurrency, type PersistedCounts } from "./concurrency-observation";

export type Ph42FixtureSnapshot = {
  scope: { tenantId: string; idempotencyKey: string };
  responses: { status: number; id?: unknown }[];
  requests: { id: string; tenant_id: string; idempotency_key: string }[];
  auditEvents: { request_id: string; tenant_id: string; event_type: string }[];
};

export function countScopedFixtureRecords(snapshot: Ph42FixtureSnapshot): PersistedCounts {
  const requests = snapshot.requests.filter(
    (request) =>
      request.tenant_id === snapshot.scope.tenantId && request.idempotency_key === snapshot.scope.idempotencyKey,
  );
  const requestCount = new Set(requests.map((request) => request.id)).size;
  const requestById = new Map(requests.map((request) => [request.id, request]));
  const creationEventCount = snapshot.auditEvents.filter((event) => {
    const request = requestById.get(event.request_id);
    return request !== undefined && event.tenant_id === request.tenant_id && event.event_type === "CREATED";
  }).length;
  return { requestCount, creationEventCount };
}

export function evaluatePh42Fixture(snapshot: Ph42FixtureSnapshot = fixture) {
  return {
    source: "synthetic-snapshot" as const,
    ...evaluateConcurrency({
      responses: snapshot.responses,
      ...countScopedFixtureRecords(snapshot),
    }),
  };
}
