import type { Agent, GovernancePolicy } from "@/lib/types";
import { getToolById } from "@/lib/tools/catalog";

export const DEFAULT_POLICIES: GovernancePolicy[] = [
  {
    id: "pii-redaction",
    name: "PII Redaction",
    description: "Automatically redact emails, phone numbers, and SSNs from agent outputs.",
    enabled: true,
    rule: "Redact PII patterns in all agent responses",
    owner: "Security & Compliance",
  },
  {
    id: "high-risk-approval",
    name: "High-Risk Tool Approval",
    description: "Tools marked high-risk require human approval before execution.",
    enabled: true,
    rule: "Block high-risk tools unless approval workflow is satisfied",
    owner: "Security & Compliance",
  },
  {
    id: "max-steps",
    name: "Max Agent Steps",
    description: "Limit the number of tool-calling steps per agent invocation.",
    enabled: true,
    rule: "Terminate agent loop after configured max steps",
    owner: "Platform Engineering",
  },
  {
    id: "tool-allowlist",
    name: "Tool Allowlist",
    description: "Agents may only invoke tools explicitly assigned to them.",
    enabled: true,
    rule: "Reject tool calls not in agent's allowlist",
    owner: "Security & Compliance",
  },
  {
    id: "audit-all",
    name: "Full Audit Trail",
    description: "Log every agent invocation, tool call, and policy decision.",
    enabled: true,
    rule: "Record immutable audit events for all runtime activity",
    owner: "Security & Compliance",
  },
  {
    id: "rbac-enforcement",
    name: "RBAC Enforcement",
    description: "All actions gated by role-based access control with deny logging.",
    enabled: true,
    rule: "Reject unauthorized actions and log rbac.denied events",
    owner: "Platform Engineering",
  },
  {
    id: "eval-gate",
    name: "Evaluation Gate",
    description: "Production deployments require ≥80% eval pass rate.",
    enabled: true,
    rule: "Block production promotion without passing eval suite",
    owner: "AI Products",
  },
];

export interface PolicyCheckResult {
  allowed: boolean;
  violations: string[];
  requiresApproval?: boolean;
}

export function validateToolAccess(
  agent: Agent,
  toolId: string,
  approvedToolIds: Set<string> = new Set()
): PolicyCheckResult {
  const inAllowlist = agent.toolIds.includes(toolId);
  const violations: string[] = [];
  if (!inAllowlist) violations.push(`Tool "${toolId}" is not in agent allowlist`);
  const tool = getToolById(toolId);
  if (tool?.requiresApproval && !approvedToolIds.has(toolId)) {
    return {
      allowed: false,
      violations: [`Tool "${tool.name}" requires human approval before execution`],
      requiresApproval: true,
    };
  }
  return { allowed: violations.length === 0, violations };
}

const PII_PATTERNS = [
  /\b[\w.-]+@[\w.-]+\.\w{2,}\b/g,
  /\b\d{3}-\d{2}-\d{4}\b/g,
  /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g,
];

export function redactPii(text: string): string {
  let result = text;
  for (const pattern of PII_PATTERNS) {
    result = result.replace(pattern, "[REDACTED]");
  }
  return result;
}

export function redactStreamChunk(text: string, enabled: boolean): string {
  return enabled ? redactPii(text) : text;
}
