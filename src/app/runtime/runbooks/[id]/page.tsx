import Link from "next/link";
import { notFound } from "next/navigation";
import { StudioShell } from "@/components/studio-shell";
import { Breadcrumb, PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getRunbookById } from "@/lib/runtime/runbooks";
import { format } from "date-fns";

export default async function RunbookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const runbook = getRunbookById(id);
  if (!runbook) notFound();

  return (
    <StudioShell>
      <PageHeader
        title={runbook.title}
        description={`Trigger: ${runbook.trigger}`}
        action={
          runbook.linkedIncidentId ? (
            <Button variant="outline" asChild>
              <Link href="/incidents">View incident</Link>
            </Button>
          ) : undefined
        }
      />
      <div className="space-y-6 p-8">
        <Breadcrumb
          items={[
            { label: "Runtime", href: "/runtime" },
            { label: "Runbooks", href: "/runtime/runbooks" },
            { label: runbook.title },
          ]}
        />

        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          <StatusBadge status={runbook.severity.toLowerCase()} />
          {runbook.lastExecutedAt && (
            <span>Last executed {format(new Date(runbook.lastExecutedAt), "MMM d, yyyy HH:mm")}</span>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Response Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative space-y-0 border-l border-border pl-6">
              {runbook.steps.map((step) => (
                <li key={step.order} className="relative pb-8 last:pb-0">
                  <span className="absolute -left-[1.4rem] flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary text-[10px] font-bold text-primary-foreground">
                    {step.order}
                  </span>
                  <p className="font-medium">{step.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{step.action}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Owner: {step.owner}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </StudioShell>
  );
}
