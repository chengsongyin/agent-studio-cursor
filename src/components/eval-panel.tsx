"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Play, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/layout";
import { runEvaluation } from "@/app/actions";
import type { Agent, EvalRun, EvalSuite } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

export function EvalPanel({
  agent,
  suite,
  runs,
}: {
  agent: Agent;
  suite: EvalSuite;
  runs: EvalRun[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [lastRun, setLastRun] = useState<EvalRun | undefined>(runs[0]);

  const handleRun = async () => {
    setLoading(true);
    try {
      const run = await runEvaluation(agent.id);
      setLastRun(run);
      toast.success(`Eval complete: ${(run.passRate * 100).toFixed(0)}% pass rate`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Eval failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{suite.name}</CardTitle>
          <CardDescription>
            {suite.testCases.length} test cases · 80% pass rate required for production
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {suite.testCases.map((tc) => (
            <div key={tc.id} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium">{tc.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{tc.input}</p>
              {tc.expectedTool && (
                <p className="mt-1 text-xs text-muted-foreground">Expected tool: {tc.expectedTool}</p>
              )}
            </div>
          ))}
          <Button onClick={handleRun} disabled={loading} className="w-full">
            <Play className="mr-1.5 h-4 w-4" />
            {loading ? "Running..." : "Run Evaluation Suite"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {lastRun && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Latest Run</CardTitle>
                <StatusBadge status={lastRun.passRate >= 0.8 ? "completed" : "rejected"} />
              </div>
              <CardDescription>
                {(lastRun.passRate * 100).toFixed(0)}% pass rate · {lastRun.runBy}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {lastRun.results.map((r) => {
                const tc = suite.testCases.find((t) => t.id === r.testCaseId);
                return (
                  <div key={r.testCaseId} className="flex items-start gap-2 text-sm">
                    {r.passed ? (
                      <CheckCircle className="mt-0.5 h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 text-red-500" />
                    )}
                    <div>
                      <p className="font-medium">{tc?.name}</p>
                      <p className="text-xs text-muted-foreground">{r.details}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base">Run History</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {runs.length === 0 ? (
              <p className="text-sm text-muted-foreground">No eval runs yet</p>
            ) : (
              runs.map((run) => (
                <div key={run.id} className="flex justify-between text-sm">
                  <span>{(run.passRate * 100).toFixed(0)}% pass</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(run.startedAt), { addSuffix: true })}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
