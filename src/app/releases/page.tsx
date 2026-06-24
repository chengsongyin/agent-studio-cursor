import Link from "next/link";
import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ApprovalCard } from "@/components/approval-actions";
import { ReleaseApproveButton } from "@/components/release-actions";
import { store } from "@/lib/store";
import { format } from "date-fns";

export default function ReleasesPage() {
  const releases = store.getReleases();

  return (
    <StudioShell>
      <PageHeader
        title="Release Management"
        description="Change control for production deployments — CAB review, risk assessment, and rollback"
      />

      <div className="space-y-4 p-8">
        {releases.map((release) => {
          const agent = store.getAgent(release.agentId);
          return (
            <Card key={release.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={release.status} />
                  <span className="text-xs text-muted-foreground">v{release.agentVersion}</span>
                </div>
                <CardTitle className="text-base">{release.title}</CardTitle>
                <CardDescription>
                  {agent?.name ?? release.agentId} · Created by {release.createdBy}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">Change Summary</p>
                  <p className="text-sm">{release.changeSummary}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">Risk Assessment</p>
                  <p className="text-sm text-muted-foreground">{release.riskAssessment}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span>{format(new Date(release.createdAt), "MMM d, yyyy")}</span>
                  {release.approvedBy && <span>Approved by {release.approvedBy}</span>}
                  {release.deployedAt && <span>Deployed {format(new Date(release.deployedAt), "MMM d, yyyy")}</span>}
                </div>
                <div className="flex gap-2">
                  <ReleaseApproveButton release={release} />
                  {agent && (
                    <Button size="sm" variant="ghost" asChild>
                      <Link href={`/agents/${agent.id}`}>View Agent</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </StudioShell>
  );
}
