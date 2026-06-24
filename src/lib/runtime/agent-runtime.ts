import { tool, type ToolSet } from "ai";
import { z } from "zod";
import type { Agent } from "@/lib/types";
import { getToolsByIds } from "@/lib/tools/catalog";
import { executeTool } from "@/lib/tools/executors";
import { evaluateToolAccess } from "@/lib/governance/policy-engine";
import { store } from "@/lib/store";

export function buildAgentTools(agent: Agent, approvedToolIds?: Set<string>): ToolSet {
  const companyTools = getToolsByIds(agent.toolIds);
  const approved = approvedToolIds ?? store.getApprovedToolIds(agent.id);
  const tools: ToolSet = {};

  for (const companyTool of companyTools) {
    tools[companyTool.id] = tool({
      description: companyTool.description,
      inputSchema: z.object({
        input: z.record(z.string(), z.unknown()).describe("Tool input parameters"),
      }),
      execute: async ({ input }) => {
        const policyResult = evaluateToolAccess(agent, companyTool.id, approved);
        if (!policyResult.allowed) {
          if (policyResult.requiresApproval) {
            store.addAudit({
              type: "tool.approval_requested",
              agentId: agent.id,
              toolId: companyTool.id,
              actor: "system",
              message: `Approval required for ${companyTool.name}`,
            });
          } else {
            store.addAudit({
              type: "policy.violation",
              agentId: agent.id,
              toolId: companyTool.id,
              actor: "system",
              message: policyResult.violations.join("; "),
            });
          }
          return {
            error: policyResult.violations.join("; "),
            blocked: true,
            requiresApproval: policyResult.requiresApproval,
            approvalHint: policyResult.requiresApproval
              ? "A Security Reviewer must approve this tool in Governance → Approvals"
              : undefined,
          };
        }

        const result = await executeTool(companyTool.id, input);
        store.addAudit({
          type: "tool.executed",
          agentId: agent.id,
          toolId: companyTool.id,
          actor: "system",
          message: `${companyTool.name} executed successfully`,
          metadata: { input },
        });
        return result;
      },
    });
  }

  return tools;
}

export function buildSystemPrompt(agent: Agent): string {
  const toolNames = getToolsByIds(agent.toolIds).map((t) => t.name).join(", ");
  return `${agent.systemPrompt}

## Runtime Constraints
- You may only use these approved tools: ${toolNames || "none"}.
- Maximum ${agent.maxSteps} tool-calling steps per invocation.
- ${agent.piiRedaction ? "PII redaction is enabled — avoid exposing sensitive personal data." : "Handle data according to company policy."}
- High-risk tools require human approval — if blocked, explain and suggest alternatives.
- Always explain what tools you are using and why.`;
}
