import type { Incident, IncidentTimelineEvent } from "@/lib/types";

const SEED_INCIDENTS: Incident[] = [
  {
    id: "INC-2026-0142",
    title: "Elevated P95 latency on agent runtime (us-east-1)",
    severity: "SEV2",
    status: "resolved",
    commander: "Taylor Kim",
    tenantId: "tenant-acme",
    sloImpact: "P95 latency exceeded 3s target for 12 minutes",
    runbookId: "rb-sev2-latency",
    startedAt: "2026-06-18T14:22:00Z",
    resolvedAt: "2026-06-18T15:10:00Z",
    postmortemUrl: "https://wiki.company.com/postmortems/INC-2026-0142",
    timeline: [
      { at: "2026-06-18T14:22:00Z", type: "detected", actor: "PagerDuty", message: "SLO burn alert: runtime.p95_latency > 3000ms" },
      { at: "2026-06-18T14:25:00Z", type: "acknowledged", actor: "Taylor Kim", message: "SEV2 declared, incident channel #inc-0142 opened" },
      { at: "2026-06-18T14:32:00Z", type: "investigating", actor: "Taylor Kim", message: "Queue depth spike correlated with Finance Analyst deploy v2" },
      { at: "2026-06-18T14:48:00Z", type: "mitigated", actor: "Taylor Kim", message: "Scaled runtime workers 50→80, enabled aggressive rate limiting" },
      { at: "2026-06-18T15:10:00Z", type: "resolved", actor: "Taylor Kim", message: "P95 back under 2.1s, SLO healthy" },
      { at: "2026-06-20T10:00:00Z", type: "postmortem", actor: "Taylor Kim", message: "Blameless postmortem published — action items: soak test gate, autoscale tuning" },
    ],
  },
  {
    id: "INC-2026-0156",
    title: "Policy violation spike — unauthorized data-export attempts",
    severity: "SEV3",
    status: "monitoring",
    commander: "Sam Rivera",
    tenantId: "tenant-acme",
    sloImpact: "No availability impact; 14 policy violations in 1h",
    runbookId: "rb-rate-limit",
    startedAt: "2026-06-20T17:30:00Z",
    timeline: [
      { at: "2026-06-20T17:30:00Z", type: "detected", actor: "Audit Pipeline", message: "Anomaly: policy.violation events +400% for agent-finance-analyst" },
      { at: "2026-06-20T17:35:00Z", type: "acknowledged", actor: "Sam Rivera", message: "SEV3 — governance controls functioning as designed (blocks logged)" },
      { at: "2026-06-20T17:42:00Z", type: "investigating", actor: "Sam Rivera", message: "Root cause: agent prompt regression in staging, not production" },
      { at: "2026-06-21T09:00:00Z", type: "mitigated", actor: "Jordan Lee", message: "Prompt reverted, approval workflow request created for legitimate export" },
      { at: "2026-06-21T10:00:00Z", type: "monitoring", actor: "Sam Rivera", message: "Violation rate normalized, monitoring 24h" },
    ],
  },
  {
    id: "INC-2026-0161",
    title: "Globex EU tenant — intermittent SSO login failures",
    severity: "SEV2",
    status: "investigating",
    commander: "Alex Chen",
    tenantId: "tenant-globex",
    sloImpact: "Auth success rate 97.2% (target 99.9%)",
    runbookId: "rb-region-failover",
    startedAt: "2026-06-21T06:00:00Z",
    timeline: [
      { at: "2026-06-21T06:00:00Z", type: "detected", actor: "Customer Report", message: "Globex CSM escalated SSO failures for EU users" },
      { at: "2026-06-21T06:15:00Z", type: "acknowledged", actor: "Alex Chen", message: "SEV2 declared, engaging IdP vendor (Azure AD EU)" },
      { at: "2026-06-21T07:30:00Z", type: "investigating", actor: "Alex Chen", message: "Correlated with Azure AD regional incident, not Agent Studio runtime" },
      { at: "2026-06-21T08:00:00Z", type: "investigating", actor: "Alex Chen", message: "Failover to backup IdP metadata endpoint being tested" },
    ],
  },
];

class IncidentStore {
  getIncidents(tenantId?: string): Incident[] {
    const list = tenantId
      ? SEED_INCIDENTS.filter((i) => i.tenantId === tenantId)
      : SEED_INCIDENTS;
    return [...list].sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );
  }

  getIncident(id: string): Incident | undefined {
    return SEED_INCIDENTS.find((i) => i.id === id);
  }
}

const globalIncidents = globalThis as unknown as { __incidentStore?: IncidentStore };

export const incidents =
  globalIncidents.__incidentStore ?? (globalIncidents.__incidentStore = new IncidentStore());
