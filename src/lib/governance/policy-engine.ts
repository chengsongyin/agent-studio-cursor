import type { Agent, GovernancePolicy } from "@/lib/types";
import { getToolById, getToolsByIds } from "@/lib/tools/catalog";
import { DEFAULT_POLICIES } from "@/lib/governance/policies";

export interface PolicyEvaluation {
  policyId: string;
  policyName: string;
  passed: boolean;
  message: string;
}

export interface ToolAccessEvaluation {
  allowed: boolean;
  violations: string[];
  requiresApproval: boolean;
  policyResults: PolicyEvaluation[];
  approvalRequestId?: string;
}

export function evaluateToolAccess(
  agent: Agent,
  toolId: string,
  approvedToolIds: Set<string> = new Set()
): ToolAccessEvaluation {
  const policyResults: PolicyEvaluation[] = [];
  const violations: string[] = [];

  const allowlistPolicy = DEFAULT_POLICIES.find((p) => p.id === "tool-allowlist");
  const approvalPolicy = DEFAULT_POLICIES.find((p) => p.id === "high-risk-approval");

  const inAllowlist = agent.toolIds.includes(toolId);
  policyResults.push({
    policyId: "tool-allowlist",
    policyName: allowlistPolicy?.name ?? "Tool Allowlist",
    passed: inAllowlist,
    message: inAllowlist
      ? "Tool is in agent allowlist"
      : `Tool "${toolId}" is not in agent allowlist`,
  });
  if (!inAllowlist) violations.push(policyResults.at(-1)!.message);

  const tool = getToolById(toolId);
  const needsApproval = !!tool?.requiresApproval && !approvedToolIds.has(toolId);
  policyResults.push({
    policyId: "high-risk-approval",
    policyName: approvalPolicy?.name ?? "High-Risk Approval",
    passed: !needsApproval,
    message: needsApproval
      ? `Tool "${tool?.name}" requires human approval before execution`
      : "Approval satisfied or not required",
  });
  if (needsApproval) violations.push(policyResults.at(-1)!.message);

  return {
    allowed: violations.length === 0,
    violations,
    requiresApproval: needsApproval,
    policyResults,
  };
}

export function getAgentGovernanceSummary(agent: Agent) {
  const tools = getToolsByIds(agent.toolIds);
  const highRisk = tools.filter((t) => t.riskLevel === "high" || t.requiresApproval);
  return {
    toolCount: tools.length,
    highRiskCount: highRisk.length,
    piiRedaction: agent.piiRedaction,
    policiesActive: DEFAULT_POLICIES.filter((p) => p.enabled).length,
  };
}
