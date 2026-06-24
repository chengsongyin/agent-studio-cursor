import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { incidents } from "@/lib/operations/incidents";
import { getTenantById } from "@/lib/tenancy/tenants";
import { getTenantId } from "@/lib/auth/rbac";
import { format } from "date-fns";
import Link from "next/link";

const EVENT_LABELS: Record<string, string> = {
  detected: "Detected",
  acknowledged: "Acknowledged",
  investigating: "Investigating",
  mitigated: "Mitigated",
  monitoring: "Monitoring",
  resolved: "Resolved",
  postmortem: "Postmortem",
};

export default function IncidentsPage() {
  const tenantId = getTenantId();
  const list = incidents.getIncidents(tenantId);

  return (
    <StudioShell>
      <PageHeader
        title="Incidents"
        description="On-call response, SEV timelines, and postmortem discipline"
      />

      <div className="space-y-6 p-8">
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">No incidents for this tenant.</p>
        ) : (
          list.map((inc) => {
            const tenant = getTenantById(inc.tenantId);
            return (
              <Card key={inc.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{inc.id}</span>
                    <StatusBadge status={inc.severity.toLowerCase()} />
                    <StatusBadge status={inc.status} />
                  </div>
                  <CardTitle className="text-base">{inc.title}</CardTitle>
                  <CardDescription>
                    Commander: {inc.commander} · {tenant?.name} · Started{" "}
                    {format(new Date(inc.startedAt), "MMM d, yyyy HH:mm")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-muted/40 p-3 text-sm">
                    <span className="font-medium">SLO impact: </span>
                    {inc.sloImpact}
                  </div>

                  <div>
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Timeline
                    </p>
                    <div className="relative space-y-0 border-l border-border pl-6">
                      {inc.timeline.map((ev, i) => (
                        <div key={i} className="relative pb-6 last:pb-0">
                          <span className="absolute -left-[1.4rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-background bg-primary" />
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(ev.at), "MMM d HH:mm")} · {EVENT_LABELS[ev.type] ?? ev.type} · {ev.actor}
                          </p>
                          <p className="mt-0.5 text-sm">{ev.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {inc.runbookId && (
                    <Link
                      href={`/runtime/runbooks/${inc.runbookId}`}
                      className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Open runbook →
                    </Link>
                  )}
                  {inc.postmortemUrl && (
                    <Link
                      href={inc.postmortemUrl}
                      className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View blameless postmortem →
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </StudioShell>
  );
}
