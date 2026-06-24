import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SOC2_CONTROLS, getSoc2Summary } from "@/lib/governance/soc2-mapping";

export default function CompliancePage() {
  const summary = getSoc2Summary();
  const byCategory = SOC2_CONTROLS.reduce<Record<string, typeof SOC2_CONTROLS>>((acc, c) => {
    (acc[c.category] ??= []).push(c);
    return acc;
  }, {});

  return (
    <StudioShell>
      <PageHeader
        title="SOC 2 Control Mapping"
        description="Agent Studio controls mapped to SOC 2 Type II trust service criteria"
      />

      <div className="space-y-8 p-8">
        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Total Controls</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{summary.total}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Implemented</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-emerald-600">{summary.implemented}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Partial</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold text-amber-600">{summary.partial}</p></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm">Coverage</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{summary.coverage}%</p></CardContent>
          </Card>
        </div>

        {Object.entries(byCategory).map(([category, controls]) => (
          <section key={category}>
            <h2 className="mb-4 text-lg font-semibold">
              {category === "CC" && "Common Criteria"}
              {category === "A" && "Availability"}
              {category === "C" && "Confidentiality"}
              {category === "PI" && "Processing Integrity"}
              {category === "P" && "Privacy"}
            </h2>
            <div className="space-y-4">
              {controls.map((control) => (
                <Card key={control.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono">{control.id}</Badge>
                      <StatusBadge status={control.status === "implemented" ? "completed" : "in_progress"} />
                      <span className="text-xs text-muted-foreground">Owner: {control.owner}</span>
                    </div>
                    <CardTitle className="text-base">{control.title}</CardTitle>
                    <CardDescription>{control.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Agent Studio Control</p>
                      <p className="text-sm font-medium">{control.agentStudioControl}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{control.implementation}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Evidence</p>
                      <ul className="space-y-1">
                        {control.evidence.map((e) => (
                          <li key={e} className="text-sm text-muted-foreground">• {e}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card>
          <CardHeader>
            <CardTitle>Auditor Package</CardTitle>
            <CardDescription>Documents prepared for Security & Compliance sign-off</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Link</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { name: "Control matrix (this page)", status: "completed", href: "/governance/compliance" },
                  { name: "Immutable audit log export", status: "completed", href: "/governance/audit" },
                  { name: "RBAC permission matrix", status: "completed", href: "/governance" },
                  { name: "Approval workflow runbook", status: "completed", href: "/governance/approvals" },
                  { name: "Data retention policy", status: "in_progress", href: "/roadmap" },
                ].map((doc) => (
                  <TableRow key={doc.name}>
                    <TableCell className="text-sm">{doc.name}</TableCell>
                    <TableCell><StatusBadge status={doc.status} /></TableCell>
                    <TableCell>
                      <Link href={doc.href} className="text-sm text-blue-600 hover:underline dark:text-blue-400">
                        Open
                      </Link>
                    </TableCell>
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
