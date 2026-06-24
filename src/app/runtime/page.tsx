import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { RuntimeMilestoneCard } from "@/components/runtime-milestone";
import { RuntimeDemoActions } from "@/components/runtime-demo-actions";
import { TraceLink } from "@/components/trace-link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { runtime } from "@/lib/runtime/orchestrator";
import { RUNTIME_RUNBOOKS } from "@/lib/runtime/runbooks";
import { store } from "@/lib/store";
import { getTenantId } from "@/lib/auth/rbac";
import { format } from "date-fns";

export default function RuntimePage() {
  const tenantId = getTenantId();
  const slos = runtime.getSLOs(tenantId);
  const invocations = runtime.getInvocations(20, tenantId);
  const queue = runtime.getQueue(tenantId);
  const regions = runtime.getRegionHealth();
  const rateLimits = runtime.getTenantRateLimits();
  const concurrency = runtime.getConcurrencyLimits();
  const stats = store.getStats();
  const tenantRate = rateLimits.find((r) => r.tenantId === tenantId);

  return (
    <StudioShell>
      <PageHeader
        title="Runtime Orchestration"
        description="Multi-region execution — queue, concurrency, per-tenant rate limits, and SLOs"
        action={<RuntimeDemoActions />}
      />

      <div className="space-y-10 p-8">
        <RuntimeMilestoneCard />

        {/* SLOs */}
        <section id="slos">
          <h2 className="mb-4 text-lg font-semibold">SLO Dashboard</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {slos.map((slo) => (
              <Card key={slo.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{slo.name}</CardTitle>
                    <StatusBadge status={slo.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {slo.current}
                    <span className="ml-1 text-sm font-normal text-muted-foreground">{slo.unit}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Target: {slo.target}{slo.unit} · {slo.window}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Queue + Concurrency */}
        <section id="queue">
          <h2 className="mb-4 text-lg font-semibold">Invocation Queue & Concurrency</h2>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Global Concurrency</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {concurrency.global.active}
                  <span className="text-lg font-normal text-muted-foreground"> / {concurrency.global.max}</span>
                </p>
                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: `${(concurrency.global.active / concurrency.global.max) * 100}%` }}
                  />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Per-Region Limit</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{concurrency.perRegion.max}</p>
                <p className="text-xs text-muted-foreground">Max concurrent invocations per region</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Queue Depth</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.queueDepth}</p>
                <p className="text-xs text-muted-foreground">FIFO drain on completion</p>
              </CardContent>
            </Card>
          </div>

          {queue.length > 0 && (
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-base">Queued Invocations</CardTitle>
                <CardDescription>Waiting for concurrency slot — processed in order</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Position</TableHead>
                      <TableHead>ID</TableHead>
                      <TableHead>Agent</TableHead>
                      <TableHead>Region</TableHead>
                      <TableHead>Queued At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {queue.map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell className="font-mono">#{inv.queuePosition}</TableCell>
                        <TableCell className="font-mono text-xs">{inv.id}</TableCell>
                        <TableCell className="text-xs">{inv.agentId}</TableCell>
                        <TableCell className="text-xs">{inv.region}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {format(new Date(inv.queuedAt), "HH:mm:ss")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Per-tenant rate limits */}
        <section id="rate-limits">
          <h2 className="mb-4 text-lg font-semibold">Per-Tenant Rate Limits</h2>
          {tenantRate && (
            <p className="mb-3 text-sm text-muted-foreground">
              Current tenant: <span className="font-medium text-foreground">{tenantRate.tenantName}</span> —{" "}
              {tenantRate.usedLastMinute}/{tenantRate.limitPerMinute} req/min
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            {rateLimits.map((rl) => (
              <Card key={rl.tenantId}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{rl.tenantName}</CardTitle>
                    <StatusBadge status={rl.status} />
                  </div>
                  <CardDescription className="capitalize">{rl.plan} plan</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {rl.remaining}
                    <span className="text-sm font-normal text-muted-foreground"> / {rl.limitPerMinute} remaining</span>
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-muted">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        rl.status === "breach" ? "bg-red-500" : rl.status === "warning" ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${(rl.usedLastMinute / rl.limitPerMinute) * 100}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Multi-region */}
        <section id="regions">
          <h2 className="mb-4 text-lg font-semibold">Multi-Region Failover</h2>
          {runtime.isFailoverDrillActive() && (
            <p className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400">
              Failover drill active — us-east-1 degraded; US traffic routing to eu-west-1
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {regions.map((region) => (
              <Card key={region.region}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{region.label}</CardTitle>
                    <StatusBadge status={region.status} />
                  </div>
                  <CardDescription className="font-mono">{region.region}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Active</p>
                    <p className="font-medium">{region.activeInvocations} / {region.maxConcurrency}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Queued</p>
                    <p className="font-medium">{region.queueDepth}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">P95 Latency</p>
                    <p className="font-medium">{region.latencyP95Ms}ms</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Availability</p>
                    <p className="font-medium">{region.availabilityPercent}%</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Runbooks preview */}
        <section id="runbooks">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Runbook-Driven Response</h2>
            <Link href="/runtime/runbooks" className="text-sm text-blue-600 hover:underline dark:text-blue-400">
              All runbooks →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {RUNTIME_RUNBOOKS.slice(0, 2).map((rb) => (
              <Card key={rb.id}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={rb.severity.toLowerCase()} />
                    {rb.linkedIncidentId && (
                      <Link href="/incidents" className="text-xs text-muted-foreground hover:underline">
                        {rb.linkedIncidentId}
                      </Link>
                    )}
                  </div>
                  <CardTitle className="text-base">{rb.title}</CardTitle>
                  <CardDescription className="font-mono text-xs">{rb.trigger}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{rb.steps.length} steps · Owner: SRE</p>
                  <Link href={`/runtime/runbooks/${rb.id}`} className="mt-2 inline-block text-sm text-blue-600 hover:underline dark:text-blue-400">
                    Open runbook
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Invocations table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Invocations</CardTitle>
            <CardDescription>Tenant-scoped telemetry with OpenTelemetry traces</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Trace</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead>Failover</TableHead>
                  <TableHead>Latency</TableHead>
                  <TableHead>Queued</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invocations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No invocations — use Playground or Simulate burst load
                    </TableCell>
                  </TableRow>
                ) : (
                  invocations.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-mono text-xs">{inv.id}</TableCell>
                      <TableCell><TraceLink traceId={inv.traceId} /></TableCell>
                      <TableCell className="text-xs">{inv.agentId}</TableCell>
                      <TableCell>
                        <StatusBadge status={inv.status} />
                        {inv.queuePosition != null && (
                          <span className="ml-1 text-[10px] text-muted-foreground">#{inv.queuePosition}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">{inv.region}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{inv.failoverFrom ?? "—"}</TableCell>
                      <TableCell className="text-xs">{inv.latencyMs != null ? `${inv.latencyMs}ms` : "—"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(new Date(inv.queuedAt), "HH:mm:ss")}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </StudioShell>
  );
}
