import { StudioShell } from "@/components/studio-shell";
import { Breadcrumb, PageHeader } from "@/components/layout";
import { AgentForm } from "@/components/agent-form";
import { COMPANY_TOOLS } from "@/lib/tools/catalog";

export default function NewAgentPage() {
  return (
    <StudioShell>
      <PageHeader
        title="Create Agent"
        description="Design a new AI agent with governed tools and policies"
      />
      <div className="space-y-4 p-8">
        <Breadcrumb items={[{ label: "Agents", href: "/agents" }, { label: "New Agent" }]} />
        <AgentForm tools={COMPANY_TOOLS} />
      </div>
    </StudioShell>
  );
}
