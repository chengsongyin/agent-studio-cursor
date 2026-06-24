import Link from "next/link";
import { CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GOVERNANCE_DELIVERABLES, getSoc2Summary } from "@/lib/governance/soc2-mapping";
import { StatusBadge } from "@/components/layout";

export function GovernanceMilestoneCard() {
  const soc2 = getSoc2Summary();

  return (
    <Card className="border-emerald-500/30 bg-emerald-500/5">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="completed" />
          <span className="text-xs text-muted-foreground">Q2 2026 · Owner: Security & Compliance</span>
        </div>
        <CardTitle className="text-lg">Governance & Compliance Controls</CardTitle>
        <CardDescription>
          Policy engine, approval workflows, and immutable audit trail — Security/Compliance sign-off ready
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-2">
          {GOVERNANCE_DELIVERABLES.map((d) => (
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/40 p-3">
          <div className="text-sm">
            <span className="font-medium">SOC 2 mapping: </span>
            {soc2.implemented}/{soc2.total} controls implemented ({soc2.coverage}%)
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/governance/compliance">
              View compliance docs
              <ExternalLink className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function DeliverableList({ items }: { items: { title: string; done: boolean }[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.title} className="flex items-center gap-2 text-sm">
          {item.done ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <Circle className="h-4 w-4 text-muted-foreground" />
          )}
          {item.title}
        </li>
      ))}
    </ul>
  );
}
