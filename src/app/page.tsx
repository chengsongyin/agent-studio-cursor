import Link from "next/link";
import { Bot, Activity, ShieldAlert, Wrench, Zap, ClipboardCheck, Gauge } from "lucide-react";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { TenantSwitcher } from "@/components/tenant-switcher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/store";
import { getSession, getTenantId } from "@/lib/auth/rbac";
import { getTenantById } from "@/lib/tenancy/tenants";
import { formatDistanceToNow } from "date-fns";

export default function DashboardPage() {
  const stats = store.getStats();
  const agents = store.getAgents().slice(0, 3);
  const audit = store.getAuditEvents(5);
  const user = getSession();
  const tenantId = getTenantId();
  const tenant = getTenantById(tenantId)!;

  const statCards = [
    { label: "Total Agents", value: stats.totalAgents, icon: Bot, href: "/agents" },
    { label: "In Production", value: stats.productionAgents, icon: Zap, href: "/agents" },
    { label: "Invocations", value: stats.totalInvocations.toLocaleString(), icon: Activity, href: "/runtime" },
    { label: "Pending Approvals", value: stats.pendingApprovals, icon: ClipboardCheck, href: "/governance/approvals" },
    { label: "Avg Eval Pass", value: `${stats.avgEvalPassRate}%`, icon: Gauge, href: "/agents" },
    { label: "SLO Health", value: `${stats.sloHealth}%`, icon: ShieldAlert, href: "/runtime" },
    { label: "Policy Violations", value: stats.policyViolations, icon: ShieldAlert, href: "/governance" },
    { label: "Available Tools", value: stats.availableTools, icon: Wrench, href: "/tools" },
  ];

  return (
    <StudioShell>
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${user.name} · ${user.team}`}
        action={
          <div className="flex items-center gap-3">
            <TenantSwitcher currentTenantId={tenantId} currentTenant={tenant} />
            <Button asChild>
              <Link href="/agents/new">Create Agent</Link>
            </Button>
          </div>
        }
      />

      <div className="space-y-8 p-8">
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-muted px-2 py-1">Tenant isolation: {tenant.slug}</span>
          <span className="rounded-full bg-muted px-2 py-1">Region: {tenant.region}</span>
          <span className="rounded-full bg-muted px-2 py-1">Data residency: {tenant.dataResidency}</span>
          <span className="rounded-full bg-muted px-2 py-1">Plan: {tenant.plan}</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Link key={stat.label} href={stat.href}>
              <Card className="transition-colors hover:bg-accent/30">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                  <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Agents</CardTitle>
              <Button variant="ghost" size="sm" asChild><Link href="/agents">View all</Link></Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {agents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No agents in this tenant.</p>
              ) : (
                agents.map((agent) => (
                  <Link key={agent.id} href={`/agents/${agent.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-accent/30">
                    <div>
                      <p className="text-sm font-medium">{agent.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {agent.toolIds.length} tools · v{agent.version}
                        {agent.evalPassRate != null && ` · ${(agent.evalPassRate * 100).toFixed(0)}% eval`}
                      </p>
                    </div>
                    <StatusBadge status={agent.status} />
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Audit Trail</CardTitle>
              <Button variant="ghost" size="sm" asChild><Link href="/governance">View all</Link></Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {audit.map((event) => (
                <div key={event.id} className="flex items-start gap-3 text-sm">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${event.type === "policy.violation" || event.type === "rbac.denied" ? "bg-red-500" : "bg-emerald-500"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{event.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                      {event.correlationId && ` · ${event.correlationId}`}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </StudioShell>
  );
}
