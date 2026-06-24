import Link from "next/link";
import { notFound } from "next/navigation";
import { StudioShell } from "@/components/studio-shell";
import { Breadcrumb, PageHeader } from "@/components/layout";
import { EvalPanel } from "@/components/eval-panel";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/store";

export default async function AgentEvaluationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agent = store.getAgent(id);
  if (!agent) notFound();

  const suite = store.getEvalSuite(id);
  const runs = store.getEvalRuns(id);
  if (!suite) notFound();

  return (
    <StudioShell>
      <PageHeader
        title={`Evaluations: ${agent.name}`}
        description="Automated quality gates — 80% pass rate required for production promotion"
        action={
          <Button variant="outline" asChild>
            <Link href={`/agents/${id}`}>Back to Agent</Link>
          </Button>
        }
      />
      <div className="space-y-4 p-8">
        <Breadcrumb items={[{ label: "Agents", href: "/agents" }, { label: agent.name, href: `/agents/${id}` }, { label: "Evaluations" }]} />
        <EvalPanel agent={agent} suite={suite} runs={runs} />
      </div>
    </StudioShell>
  );
}
