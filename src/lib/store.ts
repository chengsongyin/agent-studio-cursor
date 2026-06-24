import type {
  Agent,
  AgentLifecycle,
  AgentVersion,
  ApprovalRequest,
  AuditEvent,
  DashboardStats,
  EvalRun,
  EvalSuite,
  ReleaseRecord,
} from "@/lib/types";
import { COMPANY_TOOLS } from "@/lib/tools/catalog";
import { createDefaultSuite, runEvalSuite } from "@/lib/evaluation/runner";
import { canTransition } from "@/lib/lifecycle/transitions";
import { getSession, requirePermission, getTenantId } from "@/lib/auth/rbac";
import { runtime } from "@/lib/runtime/orchestrator";
import { auditLog } from "@/lib/governance/audit-log";

const SEED_AGENTS: Agent[] = [
  {
    id: "agent-support-copilot",
    name: "Support Copilot",
    description: "Assists support reps with ticket triage, customer lookup, and knowledge search.",
    systemPrompt:
      "You are an enterprise support copilot. Help agents resolve customer issues efficiently. Always look up customer context before suggesting actions. Cite knowledge base documents when applicable.",
    model: "gpt-4o",
    toolIds: ["crm-lookup", "ticket-create", "doc-search", "send-notification"],
    status: "production",
    maxSteps: 8,
    piiRedaction: true,
    createdAt: "2026-05-01T10:00:00Z",
    updatedAt: "2026-06-15T14:30:00Z",
    createdBy: "admin@company.com",
    version: 3,
    ownerTeam: "Customer Support",
    tenantId: "tenant-acme",
    evalPassRate: 0.92,
    lastEvalAt: "2026-06-14T10:00:00Z",
  },
  {
    id: "agent-finance-analyst",
    name: "Finance Analyst",
    description: "Answers invoice questions and runs compliance checks for finance teams.",
    systemPrompt:
      "You are a finance operations assistant. Provide accurate invoice and compliance information. Never share data outside the requesting user's scope.",
    model: "gpt-4o",
    toolIds: ["invoice-query", "compliance-check", "doc-search", "approval-request"],
    status: "in_review",
    maxSteps: 6,
    piiRedaction: true,
    createdAt: "2026-05-20T09:00:00Z",
    updatedAt: "2026-06-10T11:00:00Z",
    createdBy: "finance-admin@company.com",
    version: 2,
    ownerTeam: "Finance",
    tenantId: "tenant-acme",
    evalPassRate: 0.85,
    lastEvalAt: "2026-06-09T14:00:00Z",
  },
  {
    id: "agent-onboarding",
    name: "Employee Onboarding",
    description: "Guides new hires through onboarding tasks and policy acknowledgments.",
    systemPrompt:
      "You are an onboarding assistant for new employees. Be welcoming and thorough. Search internal docs for policy questions.",
    model: "gpt-4o-mini",
    toolIds: ["doc-search", "send-notification", "compliance-check"],
    status: "draft",
    maxSteps: 5,
    piiRedaction: false,
    createdAt: "2026-06-01T08:00:00Z",
    updatedAt: "2026-06-18T16:00:00Z",
    createdBy: "hr@company.com",
    version: 1,
    ownerTeam: "Human Resources",
    tenantId: "tenant-globex",
  },
  {
    id: "agent-initech-helpdesk",
    name: "IT Helpdesk Bot",
    description: "Internal IT support for Initech employees.",
    systemPrompt: "You are an IT helpdesk assistant for Initech employees.",
    model: "gpt-4o-mini",
    toolIds: ["ticket-create", "doc-search"],
    status: "production",
    maxSteps: 5,
    piiRedaction: true,
    createdAt: "2026-06-10T08:00:00Z",
    updatedAt: "2026-06-12T10:00:00Z",
    createdBy: "admin@company.com",
    version: 1,
    ownerTeam: "IT",
    tenantId: "tenant-initech",
  },
];

const SEED_APPROVALS: ApprovalRequest[] = [
  {
    id: "apr-1",
    type: "tool_execution",
    status: "pending",
    agentId: "agent-finance-analyst",
    toolId: "data-export",
    requestedBy: "finance-admin@company.com",
    assignedTo: "security@company.com",
    reason: "Monthly regulatory export for Q2 audit",
    createdAt: "2026-06-20T16:00:00Z",
  },
  {
    id: "apr-2",
    type: "production_deploy",
    status: "pending",
    agentId: "agent-finance-analyst",
    requestedBy: "finance-admin@company.com",
    assignedTo: "security@company.com",
    reason: "Promote Finance Analyst to production after successful staging soak",
    createdAt: "2026-06-21T09:00:00Z",
  },
];

const SEED_RELEASES: ReleaseRecord[] = [
  {
    id: "rel-1",
    agentId: "agent-support-copilot",
    agentVersion: 3,
    title: "Support Copilot v3 — Enhanced doc search",
    changeSummary: "Improved knowledge base retrieval and added notification tool.",
    riskAssessment: "Low — read-heavy tools only, eval pass rate 92%",
    status: "deployed",
    createdBy: "admin@company.com",
    approvedBy: "security@company.com",
    deployedAt: "2026-06-15T14:30:00Z",
    createdAt: "2026-06-14T10:00:00Z",
  },
  {
    id: "rel-2",
    agentId: "agent-finance-analyst",
    agentVersion: 2,
    title: "Finance Analyst v2 — Compliance integration",
    changeSummary: "Added compliance-check tool and approval-request workflow.",
    riskAssessment: "Medium — finance data access, requires security review",
    status: "pending_review",
    createdBy: "finance-admin@company.com",
    createdAt: "2026-06-21T08:00:00Z",
  },
];

class AgentStudioStore {
  private agents: Agent[] = [...SEED_AGENTS];
  private approvals: ApprovalRequest[] = [...SEED_APPROVALS];
  private releases: ReleaseRecord[] = [...SEED_RELEASES];
  private versions: AgentVersion[] = [];
  private evalSuites: EvalSuite[] = SEED_AGENTS.map((a) => createDefaultSuite(a.id, a.name));
  private evalRuns: EvalRun[] = [];
  private approvedToolGrants = new Set<string>();
  private invocationCount = 847;

  constructor() {
    this.seedAudit();
  }

  private seedAudit() {
    auditLog.seed([
      {
        id: "audit-1",
        type: "agent.invoked",
        agentId: "agent-support-copilot",
        actor: "rep@company.com",
        message: "Support Copilot invoked for ticket triage",
        timestamp: "2026-06-21T08:15:00Z",
        correlationId: "corr-abc123",
        tenantId: "tenant-acme",
      },
      {
        id: "audit-2",
        type: "tool.executed",
        agentId: "agent-support-copilot",
        toolId: "crm-lookup",
        actor: "system",
        message: "CRM Lookup executed successfully",
        timestamp: "2026-06-21T08:15:02Z",
        correlationId: "corr-abc123",
        tenantId: "tenant-acme",
      },
      {
        id: "audit-3",
        type: "policy.violation",
        agentId: "agent-finance-analyst",
        toolId: "data-export",
        actor: "system",
        message: "Blocked: data-export requires approval (high-risk-approval policy)",
        timestamp: "2026-06-20T17:42:00Z",
        tenantId: "tenant-acme",
        metadata: { policyId: "high-risk-approval" },
      },
      {
        id: "audit-4",
        type: "agent.deployed",
        agentId: "agent-support-copilot",
        actor: "admin@company.com",
        message: "Deployed Support Copilot to production (v3)",
        timestamp: "2026-06-15T14:30:00Z",
        tenantId: "tenant-acme",
      },
      {
        id: "audit-5",
        type: "release.approved",
        agentId: "agent-support-copilot",
        actor: "security@company.com",
        message: "Release rel-1 approved for production deployment",
        timestamp: "2026-06-15T12:00:00Z",
        tenantId: "tenant-acme",
      },
      {
        id: "audit-6",
        type: "tool.approval_requested",
        agentId: "agent-finance-analyst",
        toolId: "data-export",
        actor: "finance-admin@company.com",
        message: "Approval requested for data-export — Q2 regulatory audit",
        timestamp: "2026-06-20T16:00:00Z",
        tenantId: "tenant-acme",
      },
    ]);
  }

  getAgents(): Agent[] {
    const tenantId = getTenantId();
    return [...this.agents]
      .filter((a) => a.tenantId === tenantId)
      .sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  }

  getAgent(id: string): Agent | undefined {
    const agent = this.agents.find((a) => a.id === id);
    if (agent && agent.tenantId !== getTenantId()) return undefined;
    return agent;
  }

  createAgent(data: Omit<Agent, "id" | "createdAt" | "updatedAt" | "version" | "evalPassRate" | "lastEvalAt" | "tenantId">): Agent {
    const user = getSession();
    requirePermission(user, "agent:create");

    const now = new Date().toISOString();
    const agent: Agent = {
      ...data,
      id: `agent-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
      version: 1,
      ownerTeam: data.ownerTeam ?? user.team,
      tenantId: getTenantId(),
    };
    this.agents.push(agent);
    this.evalSuites.push(createDefaultSuite(agent.id, agent.name));
    this.snapshotVersion(agent, "Initial creation", user.email);
    this.addAudit({
      type: "agent.created",
      agentId: agent.id,
      actor: user.email,
      message: `Created agent "${agent.name}"`,
    });
    return agent;
  }

  updateAgent(id: string, data: Partial<Agent>): Agent | undefined {
    const user = getSession();
    requirePermission(user, "agent:edit");

    const index = this.agents.findIndex((a) => a.id === id);
    if (index === -1) return undefined;

    const updated: Agent = {
      ...this.agents[index],
      ...data,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.agents[index] = updated;
    this.addAudit({
      type: "agent.updated",
      agentId: id,
      actor: user.email,
      message: `Updated agent "${updated.name}"`,
    });
    return updated;
  }

  transitionAgent(id: string, targetStatus: Agent["status"]): { agent?: Agent; error?: string } {
    const user = getSession();
    const agent = this.getAgent(id);
    if (!agent) return { error: "Agent not found" };

    const hasApprovedRelease = this.releases.some(
      (r) => r.agentId === id && r.status === "approved" && r.agentVersion === agent.version
    );

    const check = canTransition(agent.status, targetStatus, {
      evalPassRate: agent.evalPassRate,
      hasApprovedRelease,
    });
    if (!check.allowed) return { error: check.reason };

    const permMap: Record<AgentLifecycle, "agent:edit" | "agent:submit_review" | "agent:deploy:staging" | "agent:deploy:production" | "agent:deprecate"> = {
      in_review: "agent:submit_review",
      staging: "agent:deploy:staging",
      production: "agent:deploy:production",
      deprecated: "agent:deprecate",
      draft: "agent:edit",
    };
    try {
      requirePermission(user, permMap[targetStatus] ?? "agent:edit");
    } catch (e) {
      this.addAudit({ type: "rbac.denied", agentId: id, actor: user.email, message: String(e) });
      return { error: String(e) };
    }

    const versionBump = targetStatus === "production" ? agent.version + 1 : agent.version;
    const updated: Agent = {
      ...agent,
      status: targetStatus,
      version: versionBump,
      updatedAt: new Date().toISOString(),
    };
    const idx = this.agents.findIndex((a) => a.id === id);
    this.agents[idx] = updated;

    if (targetStatus === "in_review") {
      this.addAudit({ type: "agent.submitted_review", agentId: id, actor: user.email, message: `Submitted "${agent.name}" for review` });
    } else if (targetStatus === "deprecated") {
      this.addAudit({ type: "agent.deprecated", agentId: id, actor: user.email, message: `Deprecated "${agent.name}"` });
    } else {
      this.snapshotVersion(updated, `Transition to ${targetStatus}`, user.email);
      this.addAudit({ type: "agent.deployed", agentId: id, actor: user.email, message: `Deployed "${agent.name}" to ${targetStatus} (v${updated.version})` });
    }

    return { agent: updated };
  }

  private snapshotVersion(agent: Agent, changeSummary: string, createdBy: string) {
    const { id, version, createdAt, updatedAt, evalPassRate, lastEvalAt, ...snapshot } = agent;
    this.versions.push({
      id: `ver-${agent.id}-${agent.version}`,
      agentId: agent.id,
      version: agent.version,
      snapshot,
      createdAt: new Date().toISOString(),
      createdBy,
      changeSummary,
    });
  }

  getVersions(agentId: string): AgentVersion[] {
    return this.versions.filter((v) => v.agentId === agentId).sort((a, b) => b.version - a.version);
  }

  getEvalSuite(agentId: string): EvalSuite | undefined {
    return this.evalSuites.find((s) => s.agentId === agentId);
  }

  runEvaluation(agentId: string): EvalRun {
    const user = getSession();
    requirePermission(user, "eval:run");

    const suite = this.getEvalSuite(agentId);
    if (!suite) throw new Error("No eval suite found");

    this.addAudit({ type: "eval.started", agentId, actor: user.email, message: `Started eval for agent ${agentId}` });

    const run = runEvalSuite(suite, user.email);
    this.evalRuns.unshift(run);

    const agent = this.getAgent(agentId);
    if (agent) {
      const idx = this.agents.findIndex((a) => a.id === agentId);
      this.agents[idx] = { ...agent, evalPassRate: run.passRate, lastEvalAt: run.completedAt };
    }

    this.addAudit({
      type: "eval.completed",
      agentId,
      actor: user.email,
      message: `Eval completed: ${(run.passRate * 100).toFixed(0)}% pass rate`,
      metadata: { passRate: run.passRate },
    });

    return run;
  }

  getEvalRuns(agentId: string): EvalRun[] {
    return this.evalRuns.filter((r) => r.agentId === agentId);
  }

  getApprovals(): ApprovalRequest[] {
    return [...this.approvals].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getPendingApprovals(): ApprovalRequest[] {
    return this.getApprovals().filter((a) => a.status === "pending");
  }

  resolveApproval(id: string, approved: boolean): ApprovalRequest | undefined {
    const user = getSession();
    requirePermission(user, "governance:approve");

    const idx = this.approvals.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;

    const approval = this.approvals[idx];
    approval.status = approved ? "approved" : "rejected";
    approval.resolvedAt = new Date().toISOString();
    approval.resolvedBy = user.email;

    if (approved && approval.toolId && approval.agentId) {
      this.approvedToolGrants.add(`${approval.agentId}:${approval.toolId}`);
    }

    this.addAudit({
      type: approved ? "tool.approval_granted" : "policy.violation",
      agentId: approval.agentId,
      toolId: approval.toolId,
      actor: user.email,
      message: `Approval ${id} ${approved ? "granted" : "rejected"}`,
    });

    return approval;
  }

  getApprovedToolIds(agentId: string): Set<string> {
    const ids = new Set<string>();
    for (const key of this.approvedToolGrants) {
      const [aid, tid] = key.split(":");
      if (aid === agentId) ids.add(tid);
    }
    return ids;
  }

  getReleases(): ReleaseRecord[] {
    return [...this.releases].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  createRelease(data: Omit<ReleaseRecord, "id" | "createdAt" | "status" | "createdBy">): ReleaseRecord {
    const user = getSession();
    requirePermission(user, "release:create");

    const release: ReleaseRecord = {
      ...data,
      id: `rel-${Date.now()}`,
      status: "pending_review",
      createdAt: new Date().toISOString(),
      createdBy: user.email,
    };
    this.releases.unshift(release);
    this.addAudit({ type: "release.created", agentId: data.agentId, actor: user.email, message: `Release "${data.title}" created` });
    return release;
  }

  approveRelease(id: string): ReleaseRecord | undefined {
    const user = getSession();
    requirePermission(user, "release:approve");

    const idx = this.releases.findIndex((r) => r.id === id);
    if (idx === -1) return undefined;

    this.releases[idx].status = "approved";
    this.releases[idx].approvedBy = user.email;
    this.addAudit({ type: "release.approved", agentId: this.releases[idx].agentId, actor: user.email, message: `Release ${id} approved` });
    return this.releases[idx];
  }

  requestToolApproval(agentId: string, toolId: string, reason: string): ApprovalRequest {
    const user = getSession();
    const existing = this.approvals.find(
      (a) => a.agentId === agentId && a.toolId === toolId && a.status === "pending"
    );
    if (existing) return existing;

    const approval: ApprovalRequest = {
      id: `apr-${Date.now()}`,
      type: "tool_execution",
      status: "pending",
      agentId,
      toolId,
      requestedBy: user.email,
      assignedTo: "security@company.com",
      reason,
      createdAt: new Date().toISOString(),
    };
    this.approvals.unshift(approval);
    this.addAudit({
      type: "tool.approval_requested",
      agentId,
      toolId,
      actor: user.email,
      message: `Approval requested for ${toolId}: ${reason}`,
    });
    return approval;
  }

  getAuditEvents(limit = 50, type?: AuditEvent["type"]): AuditEvent[] {
    return auditLog.query({ limit, type, tenantId: getTenantId() });
  }

  getAuditIntegrity() {
    return auditLog.verifyIntegrity();
  }

  exportAuditLog(): string {
    return auditLog.exportJson();
  }

  addAudit(event: Omit<AuditEvent, "id" | "timestamp" | "integrityHash">): AuditEvent {
    const entry: AuditEvent = {
      ...event,
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      correlationId: event.correlationId ?? `corr-${Math.random().toString(36).slice(2, 10)}`,
      tenantId: event.tenantId ?? getTenantId(),
    };
    return auditLog.append(entry);
  }

  recordInvocation(agentId: string, actor: string) {
    const tenantId = getTenantId();
    const inv = runtime.enqueue(agentId, actor, undefined, tenantId);
    if (inv.status !== "rate_limited") {
      this.invocationCount++;
      runtime.complete(inv.id, true);
    }
    this.addAudit({
      type: inv.status === "rate_limited" ? "policy.violation" : "agent.invoked",
      agentId,
      actor,
      message: inv.status === "rate_limited" ? "Rate limit exceeded" : "Agent invoked via playground",
      metadata: { invocationId: inv.id, latencyMs: inv.latencyMs },
      correlationId: inv.id,
    });
    return inv;
  }

  getStats(): DashboardStats {
    const agents = this.getAgents();
    const withEval = agents.filter((a) => a.evalPassRate != null);
    const avgEval = withEval.length > 0
      ? withEval.reduce((s, a) => s + (a.evalPassRate ?? 0), 0) / withEval.length
      : 0;
    const slos = runtime.getSLOs();
    const healthySlos = slos.filter((s) => s.status === "healthy").length;

    return {
      totalAgents: agents.length,
      productionAgents: agents.filter((a) => a.status === "production").length,
      totalInvocations: this.invocationCount,
      policyViolations: auditLog.query({ tenantId: getTenantId() }).filter((e) => e.type === "policy.violation").length,
      availableTools: COMPANY_TOOLS.length,
      pendingApprovals: this.getPendingApprovals().length,
      avgEvalPassRate: Math.round(avgEval * 100),
      sloHealth: Math.round((healthySlos / slos.length) * 100),
      queueDepth: runtime.getQueueDepth(getTenantId()),
    };
  }
}

const STORE_VERSION = 4;

function createStore(): AgentStudioStore {
  const s = new AgentStudioStore();
  return s;
}

function getStore(): AgentStudioStore {
  const global = globalThis as unknown as {
    __agentStudioStore?: AgentStudioStore;
    __agentStudioStoreVersion?: number;
  };

  if (
    global.__agentStudioStore &&
    global.__agentStudioStoreVersion === STORE_VERSION &&
    typeof global.__agentStudioStore.getAuditIntegrity === "function"
  ) {
    return global.__agentStudioStore;
  }

  global.__agentStudioStore = createStore();
  global.__agentStudioStoreVersion = STORE_VERSION;
  return global.__agentStudioStore;
}

export const store = getStore();
