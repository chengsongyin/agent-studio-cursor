import Link from "next/link";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RUNTIME_DELIVERABLES } from "@/lib/runtime/runbooks";
import { StatusBadge } from "@/components/layout";
import { runtime } from "@/lib/runtime/orchestrator";

export function RuntimeMilestoneCard() {
  const regions = runtime.getRegionHealth();
  const healthyRegions = regions.filter((r) => r.status === "healthy").length;

  return (
    <Card className="border-blue-500/30 bg-blue-500/5">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="completed" />
          <span className="text-xs text-muted-foreground">Q3 2026 · Owner: SRE</span>
        </div>
        <CardTitle className="text-lg">Runtime Orchestration at Scale</CardTitle>
        <CardDescription>
          Multi-region runtime with queuing, rate limiting, SLOs, and runbook-driven incident response
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RUNTIME_DELIVERABLES.map((d) => (
            <Link
              key={d.id}
              href={d.href}
              className="flex items-center gap-2 rounded-lg border border-border bg-background p-3 text-sm transition-colors hover:bg-accent/30"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>{d.title}</span>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/40 p-3 text-sm">
          <span>
            <span className="font-medium">Regions: </span>
            {healthyRegions}/{regions.length} healthy
            {runtime.isFailoverDrillActive() && (
              <span className="ml-2 text-amber-600">· Failover drill active</span>
            )}
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href="/runtime/runbooks">
              View runbooks
              <ExternalLink className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
