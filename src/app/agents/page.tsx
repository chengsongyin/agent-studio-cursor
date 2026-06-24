import Link from "next/link";
import { Plus } from "lucide-react";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { store } from "@/lib/store";
import { formatDistanceToNow } from "date-fns";

export default function AgentsPage() {
  const agents = store.getAgents();

  return (
    <StudioShell>
      <PageHeader
        title="Agents"
        description="Design and manage custom AI agents for your organization"
        action={
          <Button asChild>
            <Link href="/agents/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New Agent
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 p-8 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <Link key={agent.id} href={`/agents/${agent.id}`}>
            <Card className="h-full transition-colors hover:bg-accent/30">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{agent.name}</CardTitle>
                  <StatusBadge status={agent.status} />
                </div>
                <CardDescription className="line-clamp-2">{agent.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span>{agent.toolIds.length} tools</span>
                  <span>·</span>
                  <span>{agent.model}</span>
                  <span>·</span>
                  <span>v{agent.version}</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Updated {formatDistanceToNow(new Date(agent.updatedAt), { addSuffix: true })}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </StudioShell>
  );
}
