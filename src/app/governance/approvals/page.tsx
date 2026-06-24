import { StudioShell } from "@/components/studio-shell";
import { PageHeader } from "@/components/layout";
import { ApprovalCard } from "@/components/approval-actions";
import { store } from "@/lib/store";

export default function ApprovalsPage() {
  const approvals = store.getApprovals();
  const pending = approvals.filter((a) => a.status === "pending");
  const resolved = approvals.filter((a) => a.status !== "pending");

  return (
    <StudioShell>
      <PageHeader
        title="Approval Workflows"
        description="Human-in-the-loop approvals for high-risk tools and production deployments"
      />

      <div className="space-y-8 p-8">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Pending ({pending.length})</h2>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending approvals</p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {pending.map((a) => <ApprovalCard key={a.id} approval={a} />)}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">Resolved</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {resolved.map((a) => <ApprovalCard key={a.id} approval={a} />)}
          </div>
        </section>
      </div>
    </StudioShell>
  );
}
