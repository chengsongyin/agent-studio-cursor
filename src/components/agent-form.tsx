"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/layout";
import { createAgent, updateAgent, transitionAgent } from "@/app/actions";
import { LIFECYCLE_TRANSITIONS, LIFECYCLE_LABELS } from "@/lib/lifecycle/transitions";
import type { Agent, AgentLifecycle, CompanyTool } from "@/lib/types";

interface AgentFormProps {
  agent?: Agent;
  tools: CompanyTool[];
}

export function AgentForm({ agent, tools }: AgentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(agent?.name ?? "");
  const [description, setDescription] = useState(agent?.description ?? "");
  const [systemPrompt, setSystemPrompt] = useState(agent?.systemPrompt ?? "");
  const [model, setModel] = useState(agent?.model ?? "gpt-4o");
  const [toolIds, setToolIds] = useState<string[]>(agent?.toolIds ?? []);
  const [maxSteps, setMaxSteps] = useState(agent?.maxSteps ?? 8);
  const [piiRedaction, setPiiRedaction] = useState(agent?.piiRedaction ?? true);

  const transitions = agent ? LIFECYCLE_TRANSITIONS[agent.status] : [];

  const toggleTool = (id: string) => {
    setToolIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!name.trim() || !systemPrompt.trim()) {
      toast.error("Name and system prompt are required");
      return;
    }
    setLoading(true);
    try {
      if (agent) {
        await updateAgent(agent.id, { name, description, systemPrompt, model, toolIds, maxSteps, piiRedaction });
        toast.success("Agent updated");
        router.refresh();
      } else {
        const created = await createAgent({ name, description, systemPrompt, model, toolIds, maxSteps, piiRedaction });
        toast.success("Agent created");
        router.push(`/agents/${created.id}`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save agent");
    } finally {
      setLoading(false);
    }
  };

  const handleTransition = async (target: AgentLifecycle) => {
    if (!agent) return;
    setLoading(true);
    try {
      const result = await transitionAgent(agent.id, target);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`Moved to ${LIFECYCLE_LABELS[target]}`);
        router.refresh();
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Transition failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Agent Configuration</CardTitle>
            <CardDescription>Define the agent&apos;s identity and behavior</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Support Copilot" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this agent do?" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prompt">System Prompt</Label>
              <Textarea id="prompt" value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} placeholder="You are an enterprise assistant..." rows={6} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Model</Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                    <SelectItem value="gpt-4.1">GPT-4.1</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxSteps">Max Tool Steps</Label>
                <Input id="maxSteps" type="number" min={1} max={20} value={maxSteps} onChange={(e) => setMaxSteps(Number(e.target.value))} />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label>PII Redaction</Label>
                <p className="text-xs text-muted-foreground">Redact sensitive data in responses</p>
              </div>
              <Switch checked={piiRedaction} onCheckedChange={setPiiRedaction} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tool Allowlist</CardTitle>
            <CardDescription>Select which company tools this agent can invoke</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tools.map((tool) => (
              <label key={tool.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent/30">
                <Checkbox checked={toolIds.includes(tool.id)} onCheckedChange={() => toggleTool(tool.id)} className="mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{tool.name}</span>
                    <StatusBadge status={tool.riskLevel} />
                    {tool.requiresApproval && <span className="text-[10px] text-amber-600">requires approval</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{tool.description}</p>
                </div>
              </label>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Actions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full" onClick={handleSave} disabled={loading}>
              {agent ? "Save Changes" : "Create Agent"}
            </Button>
            {agent && (
              <>
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/agents/${agent.id}/evaluations`}>Run Evaluations</Link>
                </Button>
                {transitions.map((t) => (
                  <Button key={t.target} variant="outline" className="w-full" onClick={() => handleTransition(t.target)} disabled={loading}>
                    → {LIFECYCLE_LABELS[t.target]}
                    {t.requiresEval && " (eval required)"}
                    {t.requiresRelease && " (release required)"}
                  </Button>
                ))}
              </>
            )}
          </CardContent>
        </Card>

        {agent && (
          <Card>
            <CardHeader><CardTitle className="text-base">Lifecycle</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={agent.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version</span>
                <span>v{agent.version}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Team</span>
                <span>{agent.ownerTeam}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Eval Pass Rate</span>
                <span>{agent.evalPassRate != null ? `${(agent.evalPassRate * 100).toFixed(0)}%` : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tools</span>
                <span>{toolIds.length}</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
