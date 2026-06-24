import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { ExportAuditButton } from "@/components/export-audit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { store } from "@/lib/store";
import { auditLog } from "@/lib/governance/audit-log";
import { format } from "date-fns";

export default function AuditLogPage() {
  const events = store.getAuditEvents(100);
  const integrity = store.getAuditIntegrity();
  const chainHead = auditLog.getChainHead();

  return (
    <StudioShell>
      <PageHeader
        title="Immutable Audit Log"
        description="Append-only, hash-chained event log for compliance and incident investigation"
        action={<ExportAuditButton />}
      />

      <div className="space-y-6 p-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Integrity Status</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusBadge status={integrity.valid ? "completed" : "rejected"} />
              <p className="mt-1 text-xs text-muted-foreground">
                {integrity.checked} events verified
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Chain Head</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-xs break-all">{chainHead}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Retention</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">7 years (SOC 2)</p>
              <p className="text-xs text-muted-foreground">WORM storage in production</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Event Log</CardTitle>
            <CardDescription>
              Each event includes a SHA-256 chain hash.{" "}
              <Link href="/governance/compliance" className="text-blue-600 hover:underline dark:text-blue-400">
                SOC 2 CC7.2
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Correlation</TableHead>
                  <TableHead>Hash</TableHead>
                  <TableHead>Message</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {format(new Date(event.timestamp), "MMM d, HH:mm:ss")}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={
                          event.type.includes("violation") || event.type === "rbac.denied"
                            ? "high"
                            : "low"
                        }
                      />
                      <span className="ml-2 text-xs">{event.type}</span>
                    </TableCell>
                    <TableCell className="text-sm">{event.actor}</TableCell>
                    <TableCell className="font-mono text-[10px]">{event.correlationId ?? "—"}</TableCell>
                    <TableCell className="font-mono text-[10px]">{event.integrityHash ?? "—"}</TableCell>
                    <TableCell className="max-w-xs truncate text-sm">{event.message}</TableCell>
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
