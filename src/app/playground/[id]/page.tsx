import { notFound } from "next/navigation";
import { StudioShell } from "@/components/studio-shell";
import { Breadcrumb, PageHeader, StatusBadge } from "@/components/layout";
import { PlaygroundChat } from "@/components/playground-chat";
import { store } from "@/lib/store";

export default async function PlaygroundAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agent = store.getAgent(id);
  if (!agent) notFound();

  return (
    <StudioShell>
      <PageHeader
        title={`Playground: ${agent.name}`}
        description={`Secure runtime · ${agent.toolIds.length} tools · ${agent.model}`}
        action={<StatusBadge status={agent.status} />}
      />
      <div className="px-8 pt-4">
        <Breadcrumb
          items={[
            { label: "Playground", href: "/playground" },
            { label: agent.name },
          ]}
        />
      </div>
      <PlaygroundChat agent={agent} />
    </StudioShell>
  );
}
