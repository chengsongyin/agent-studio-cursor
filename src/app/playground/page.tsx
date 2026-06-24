import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { store } from "@/lib/store";

export default function PlaygroundIndexPage() {
  const agents = store.getAgents().filter((a) => a.status === "staging" || a.status === "production");

  return (
    <StudioShell>
      <PageHeader
        title="Playground"
        description="Test deployed agents in the secure runtime environment"
      />

      <div className="grid gap-4 p-8 sm:grid-cols-2 lg:grid-cols-3">
        {agents.length === 0 ? (
          <p className="text-sm text-muted-foreground col-span-full">
            No deployed agents yet. Deploy an agent to staging or production to test it here.
          </p>
        ) : (
          agents.map((agent) => (
            <Link key={agent.id} href={`/playground/${agent.id}`}>
              <Card className="h-full transition-colors hover:bg-accent/30">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{agent.name}</CardTitle>
                    <StatusBadge status={agent.status} />
                  </div>
                  <CardDescription className="line-clamp-2">{agent.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {agent.toolIds.length} tools · {agent.model}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </StudioShell>
  );
}
