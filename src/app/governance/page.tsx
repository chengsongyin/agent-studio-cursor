import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { GovernanceMilestoneCard } from "@/components/governance-milestone";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { store } from "@/lib/store";
import { DEFAULT_POLICIES } from "@/lib/governance/policies";
import { ROLE_LABELS, getPermissions } from "@/lib/auth/rbac";
import type { Role } from "@/lib/types";
import { format } from "date-fns";

const ROLES: Role[] = ["platform_admin", "agent_builder", "operator", "security_reviewer", "viewer"];

export default function GovernancePage() {
  const audit = store.getAuditEvents(10);
  const pendingApprovals = store.getPendingApprovals().length;
  const integrity = store.getAuditIntegrity();

  return (
    <StudioShell>
      <PageHeader
        title="Governance"
        description="RBAC, policy enforcement, audit trails, and compliance controls"
        action={
          <div className="flex gap-2">
            {pendingApprovals > 0 && (
              <Button asChild>
                <Link href="/governance/approvals">{pendingApprovals} Pending Approvals</Link>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link href="/governance/compliance">SOC 2 Mapping</Link>
            </Button>
          </div>
        }
      />

      <div className="space-y-8 p-8">
        <GovernanceMilestoneCard />

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Active Policies</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{DEFAULT_POLICIES.filter((p) => p.enabled).length}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Audit Integrity</CardTitle></CardHeader>
            <CardContent>
              <StatusBadge status={integrity.valid ? "completed" : "rejected"} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Pending Approvals</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{pendingApprovals}</p></CardContent>
          </Card>
        </div>

        <section>
          <h2 className="mb-4 text-lg font-semibold">RBAC Matrix</h2>
          <Card>
            <CardContent className="overflow-x-auto pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Permissions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROLES.map((role) => (
                    <TableRow key={role}>
                      <TableCell className="font-medium">{ROLE_LABELS[role]}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {getPermissions(role).map((p) => (
                            <span key={p} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">{p}</span>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Policy Engine</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/governance/audit">Full audit log →</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DEFAULT_POLICIES.map((policy) => (
              <Card key={policy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{policy.name}</CardTitle>
                    <span className={`h-2 w-2 rounded-full ${policy.enabled ? "bg-emerald-500" : "bg-muted-foreground"}`} />
                  </div>
                  <CardDescription>{policy.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-xs text-muted-foreground">{policy.rule}</p>
                  <p className="mt-2 text-xs text-muted-foreground">Owner: {policy.owner}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Recent Audit Events</CardTitle>
            <CardDescription>Tenant-scoped · correlation IDs link to runtime traces</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Correlation</TableHead>
                  <TableHead>Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {audit.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {format(new Date(event.timestamp), "MMM d, HH:mm:ss")}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={event.type.includes("violation") || event.type === "rbac.denied" ? "high" : "low"} />
                      <span className="ml-2 text-xs">{event.type}</span>
                    </TableCell>
                    <TableCell className="text-sm">{event.actor}</TableCell>
                    <TableCell className="font-mono text-[10px]">{event.correlationId ?? "—"}</TableCell>
                    <TableCell className="max-w-md truncate text-sm">{event.message}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </StudioShell>
  );
}
