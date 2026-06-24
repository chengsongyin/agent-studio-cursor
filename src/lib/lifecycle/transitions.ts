import type { AgentLifecycle } from "@/lib/types";
import type { Permission } from "@/lib/types";

/** Valid lifecycle transitions with required permissions */
export const LIFECYCLE_TRANSITIONS: Record<
  AgentLifecycle,
  { target: AgentLifecycle; permission: Permission; requiresEval?: boolean; requiresRelease?: boolean }[]
> = {
  draft: [
    { target: "in_review", permission: "agent:submit_review" },
    { target: "staging", permission: "agent:deploy:staging" },
  ],
  in_review: [
    { target: "draft", permission: "agent:edit" },
    { target: "staging", permission: "agent:deploy:staging", requiresEval: true },
  ],
  staging: [
    { target: "draft", permission: "agent:edit" },
    { target: "production", permission: "agent:deploy:production", requiresEval: true, requiresRelease: true },
    { target: "deprecated", permission: "agent:deprecate" },
  ],
  production: [
    { target: "deprecated", permission: "agent:deprecate" },
    { target: "staging", permission: "agent:deploy:staging" },
  ],
  deprecated: [],
};

export const LIFECYCLE_LABELS: Record<AgentLifecycle, string> = {
  draft: "Draft",
  in_review: "In Review",
  staging: "Staging",
  production: "Production",
  deprecated: "Deprecated",
};

export const MIN_EVAL_PASS_RATE = 0.8;

export function canTransition(
  from: AgentLifecycle,
  to: AgentLifecycle,
  opts: { evalPassRate?: number; hasApprovedRelease?: boolean }
): { allowed: boolean; reason?: string } {
  const transition = LIFECYCLE_TRANSITIONS[from].find((t) => t.target === to);
  if (!transition) {
    return { allowed: false, reason: `Cannot transition from ${from} to ${to}` };
  }
  if (transition.requiresEval && (opts.evalPassRate ?? 0) < MIN_EVAL_PASS_RATE) {
    return {
      allowed: false,
      reason: `Eval pass rate must be ≥${MIN_EVAL_PASS_RATE * 100}% (current: ${((opts.evalPassRate ?? 0) * 100).toFixed(0)}%)`,
    };
  }
  if (transition.requiresRelease && !opts.hasApprovedRelease) {
    return { allowed: false, reason: "Approved release record required for production deployment" };
  }
  return { allowed: true };
}
