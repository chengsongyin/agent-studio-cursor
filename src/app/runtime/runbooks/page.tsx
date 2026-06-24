import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RUNTIME_RUNBOOKS } from "@/lib/runtime/runbooks";
import { format } from "date-fns";

export default function RunbooksPage() {
  return (
    <StudioShell>
      <PageHeader
        title="Incident Runbooks"
        description="Runbook-driven response for runtime SLO breaches and regional failures"
      />

      <div className="space-y-4 p-8">
        {RUNTIME_RUNBOOKS.map((rb) => (
          <Link key={rb.id} href={`/runtime/runbooks/${rb.id}`}>
            <Card className="transition-colors hover:bg-accent/30">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={rb.severity.toLowerCase()} />
                  {rb.linkedIncidentId && (
                    <span className="text-xs text-muted-foreground">Linked: {rb.linkedIncidentId}</span>
                  )}
                  {rb.lastExecutedAt && (
                    <span className="text-xs text-muted-foreground">
                      Last run {format(new Date(rb.lastExecutedAt), "MMM d, yyyy")}
                    </span>
                  )}
                </div>
                <CardTitle className="text-base">{rb.title}</CardTitle>
                <CardDescription className="font-mono text-xs">{rb.trigger}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{rb.steps.length} response steps</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </StudioShell>
  );
}
