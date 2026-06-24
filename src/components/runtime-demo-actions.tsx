"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { simulateBurstLoad, toggleFailoverDrill } from "@/app/runtime-actions";

export function RuntimeDemoActions({ agentId }: { agentId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const handleBurst = async () => {
    setLoading("burst");
    try {
      const result = await simulateBurstLoad(15, agentId ?? "agent-support-copilot");
      toast.success(`Burst: ${result.enqueued} enqueued, ${result.queued} queued`);
      router.refresh();
    } finally {
      setLoading(null);
    }
  };

  const handleFailover = async (enabled: boolean) => {
    setLoading("failover");
    try {
      await toggleFailoverDrill(enabled);
      toast.success(enabled ? "Failover drill: us-east-1 degraded" : "Failover drill ended");
      router.refresh();
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={handleBurst} disabled={!!loading}>
        {loading === "burst" ? "Simulating…" : "Simulate burst load"}
      </Button>
      <Button size="sm" variant="outline" onClick={() => handleFailover(true)} disabled={!!loading}>
        Start failover drill
      </Button>
      <Button size="sm" variant="ghost" onClick={() => handleFailover(false)} disabled={!!loading}>
        End drill
      </Button>
    </div>
  );
}
