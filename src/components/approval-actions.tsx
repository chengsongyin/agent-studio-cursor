"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/layout";
import { resolveApproval } from "@/app/actions";
import type { ApprovalRequest } from "@/lib/types";
import { format } from "date-fns";

export function ApprovalActions({ approval }: { approval: ApprovalRequest }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (approval.status !== "pending") return <StatusBadge status={approval.status} />;

  const handleResolve = async (approved: boolean) => {
    setLoading(true);
    try {
      await resolveApproval(approval.id, approved);
      toast.success(approved ? "Approved" : "Rejected");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Button size="sm" onClick={() => handleResolve(true)} disabled={loading}>Approve</Button>
      <Button size="sm" variant="outline" onClick={() => handleResolve(false)} disabled={loading}>Reject</Button>
    </div>
  );
}

export function ApprovalCard({ approval }: { approval: ApprovalRequest }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base capitalize">{approval.type.replace(/_/g, " ")}</CardTitle>
            <CardDescription>Requested by {approval.requestedBy}</CardDescription>
          </div>
          <StatusBadge status={approval.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm">{approval.reason}</p>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {approval.agentId && <span>Agent: {approval.agentId}</span>}
          {approval.toolId && <span>Tool: {approval.toolId}</span>}
          <span>Assigned: {approval.assignedTo}</span>
          <span>{format(new Date(approval.createdAt), "MMM d, yyyy HH:mm")}</span>
        </div>
        <ApprovalActions approval={approval} />
      </CardContent>
    </Card>
  );
}
