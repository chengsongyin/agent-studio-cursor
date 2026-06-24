import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { StudioShell } from "@/components/studio-shell";
import { Breadcrumb, PageHeader } from "@/components/layout";
import { AgentForm } from "@/components/agent-form";
import { RequestToolApprovalButton } from "@/components/request-tool-approval";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/store";
import { COMPANY_TOOLS, getToolsByIds } from "@/lib/tools/catalog";
import { getAgentGovernanceSummary } from "@/lib/governance/policy-engine";

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agent = store.getAgent(id);
  if (!agent) notFound();

  const gov = getAgentGovernanceSummary(agent);
  const highRiskTools = getToolsByIds(agent.toolIds).filter((t) => t.requiresApproval);
  const pendingForAgent = store.getApprovals().filter(
    (a) => a.agentId === id && a.status === "pending"
  );

  return (
    <StudioShell>
      <PageHeader
        title={agent.name}
        description={agent.description}
        action={
          <Button asChild>
            <Link href={`/playground/${agent.id}`}>
              <Play className="mr-1.5 h-4 w-4" />
              Open Playground
            </Link>
          </Button>
        }
      />
      <div className="space-y-4 p-8">
        <Breadcrumb
          items={[
            { label: "Agents", href: "/agents" },
            { label: agent.name },
          ]}
        />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Governance Posture</CardTitle>
            <CardDescription>
              {gov.policiesActive} policies active · PII redaction {gov.piiRedaction ? "on" : "off"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {gov.toolCount} tools in allowlist · {gov.highRiskCount} require approval
            </p>
            {highRiskTools.map((tool) => (
              <RequestToolApprovalButton
                key={tool.id}
                agentId={agent.id}
                toolId={tool.id}
                toolName={tool.name}
              />
            ))}
            {pendingForAgent.length > 0 && (
              <p className="text-xs text-amber-600">
                {pendingForAgent.length} pending approval(s) —{" "}
                <Link href="/governance/approvals" className="underline">review in Governance</Link>
              </p>
            )}
          </CardContent>
        </Card>

        <AgentForm agent={agent} tools={COMPANY_TOOLS} />
      </div>
    </StudioShell>
  );
}
