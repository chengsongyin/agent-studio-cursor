import type { Runbook } from "@/lib/types";

export const RUNTIME_RUNBOOKS: Runbook[] = [
  {
    id: "rb-sev2-latency",
    title: "SEV2 — Elevated P95 Latency",
    trigger: "runtime.p95_latency > 3000ms for 5m",
    severity: "SEV2",
    linkedIncidentId: "INC-2026-0142",
    lastExecutedAt: "2026-06-18T14:25:00Z",
    steps: [
      { order: 1, title: "Acknowledge alert", action: "PagerDuty ack within 15 min; open #inc channel", owner: "On-call SRE" },
      { order: 2, title: "Check queue depth", action: "Runtime → Queue; if depth > 20, scale workers", owner: "On-call SRE" },
      { order: 3, title: "Review recent deploys", action: "Correlate with /releases; consider rollback", owner: "On-call SRE" },
      { order: 4, title: "Scale concurrency", action: "Increase MAX_CONCURRENT per region (+50%)", owner: "Platform Engineering" },
      { order: 5, title: "Verify SLO recovery", action: "Confirm P95 < 3s for 10m; resolve incident", owner: "On-call SRE" },
      { order: 6, title: "Postmortem", action: "Blameless postmortem within 48h", owner: "Incident Commander" },
    ],
  },
  {
    id: "rb-rate-limit",
    title: "SEV3 — Tenant Rate Limit Breach",
    trigger: "tenant.rate_limit.remaining == 0",
    severity: "SEV3",
    steps: [
      { order: 1, title: "Identify tenant", action: "Runtime → Rate Limits; note tenantId and plan", owner: "On-call SRE" },
      { order: 2, title: "Validate traffic", action: "Check for abuse vs legitimate burst; review audit log", owner: "Security" },
      { order: 3, title: "Temporary bump", action: "If approved, raise limit 2x for 1h (change ticket required)", owner: "Platform Admin" },
      { order: 4, title: "Notify customer", action: "CSM outreach if enterprise customer impacted", owner: "Customer Success" },
    ],
  },
  {
    id: "rb-region-failover",
    title: "SEV2 — Regional Failover",
    trigger: "region.health == degraded",
    severity: "SEV2",
    linkedIncidentId: "INC-2026-0161",
    steps: [
      { order: 1, title: "Confirm region degradation", action: "Runtime → Regions; check availability < 99%", owner: "On-call SRE" },
      { order: 2, title: "Enable failover routing", action: "Traffic shifts to paired region per FAILOVER_MAP", owner: "On-call SRE" },
      { order: 3, title: "Verify data residency", action: "EU tenants must stay in eu-west-1; US may use cross-region", owner: "Security & Compliance" },
      { order: 4, title: "Monitor failover SLOs", action: "Watch latency increase; scale failover region", owner: "On-call SRE" },
      { order: 5, title: "Restore primary", action: "Failback when primary healthy 30m; gradual traffic shift", owner: "On-call SRE" },
    ],
  },
  {
    id: "rb-error-spike",
    title: "SEV2 — Error Rate Spike",
    trigger: "runtime.error_rate > 0.1%",
    severity: "SEV2",
    steps: [
      { order: 1, title: "Triage failures", action: "Runtime → Invocations filtered by failed; group by agent", owner: "On-call SRE" },
      { order: 2, title: "Check provider status", action: "OpenAI/status, internal tool connectors", owner: "On-call SRE" },
      { order: 3, title: "Enable circuit breaker", action: "If single tool failing, disable in catalog temporarily", owner: "Platform Engineering" },
      { order: 4, title: "Communicate status", action: "Update status page; notify enterprise customers", owner: "Customer Success" },
    ],
  },
];

export const RUNTIME_DELIVERABLES = [
  { id: "queue", title: "Invocation queue with concurrency controls", status: "completed" as const, href: "/runtime#queue" },
  { id: "rate-limit", title: "Per-tenant rate limiting", status: "completed" as const, href: "/runtime#rate-limits" },
  { id: "slos", title: "SLO dashboards (availability, latency, error rate)", status: "completed" as const, href: "/runtime#slos" },
  { id: "runbooks", title: "Runbook-driven incident response", status: "completed" as const, href: "/runtime/runbooks" },
  { id: "failover", title: "Multi-region failover (us-east, eu-west)", status: "completed" as const, href: "/runtime#regions" },
];

export function getRunbookById(id: string): Runbook | undefined {
  return RUNTIME_RUNBOOKS.find((r) => r.id === id);
}
