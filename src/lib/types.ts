export type RiskLevel = "low" | "medium" | "high";

/** Full agent lifecycle per enterprise change-control standards */
export type AgentLifecycle =
  | "draft"
  | "in_review"
  | "staging"
  | "production"
  | "deprecated";

/** @deprecated Use AgentLifecycle */
export type AgentStatus = AgentLifecycle;

export type Role =
  | "platform_admin"
  | "agent_builder"
  | "operator"
  | "security_reviewer"
  | "viewer";

export type Permission =
  | "agent:create"
  | "agent:edit"
  | "agent:submit_review"
  | "agent:deploy:staging"
  | "agent:deploy:production"
  | "agent:deprecate"
  | "tool:execute"
  | "tool:approve"
  | "governance:view"
  | "governance:approve"
  | "release:create"
  | "release:approve"
  | "eval:run"
  | "eval:view"
  | "runtime:view"
  | "runtime:manage";

export type AuditEventType =
  | "agent.created"
  | "agent.updated"
  | "agent.submitted_review"
  | "agent.deployed"
  | "agent.deprecated"
  | "agent.invoked"
  | "tool.executed"
  | "tool.approval_requested"
  | "tool.approval_granted"
  | "policy.violation"
  | "eval.started"
  | "eval.completed"
  | "release.created"
  | "release.approved"
  | "release.deployed"
  | "release.rolled_back"
  | "rbac.denied";

export type ApprovalType = "tool_execution" | "production_deploy" | "policy_exception";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired";

export type ReleaseStatus =
  | "pending_review"
  | "approved"
  | "deployed"
  | "rolled_back"
  | "rejected";

export type InvocationStatus = "queued" | "running" | "completed" | "failed" | "rate_limited";

export type MilestoneStatus = "completed" | "in_progress" | "planned" | "at_risk";
export type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

export interface CompanyTool {
  id: string;
  name: string;
  description: string;
  category: string;
  riskLevel: RiskLevel;
  requiresApproval: boolean;
  inputSchema: Record<string, string>;
  tags: string[];
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  toolIds: string[];
  status: AgentLifecycle;
  maxSteps: number;
  piiRedaction: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  version: number;
  ownerTeam: string;
  tenantId: string;
  evalPassRate?: number;
  lastEvalAt?: string;
}

export interface AgentVersion {
  id: string;
  agentId: string;
  version: number;
  snapshot: Omit<Agent, "id" | "version" | "createdAt" | "updatedAt">;
  createdAt: string;
  createdBy: string;
  changeSummary: string;
}

export interface EvalTestCase {
  id: string;
  name: string;
  input: string;
  expectedContains?: string[];
  expectedTool?: string;
  weight: number;
}

export interface EvalSuite {
  id: string;
  agentId: string;
  name: string;
  testCases: EvalTestCase[];
  createdAt: string;
}

export interface EvalResult {
  testCaseId: string;
  passed: boolean;
  score: number;
  details: string;
}

export interface EvalRun {
  id: string;
  suiteId: string;
  agentId: string;
  status: "running" | "completed" | "failed";
  results: EvalResult[];
  passRate: number;
  startedAt: string;
  completedAt?: string;
  runBy: string;
}

export interface ApprovalRequest {
  id: string;
  type: ApprovalType;
  status: ApprovalStatus;
  agentId?: string;
  toolId?: string;
  requestedBy: string;
  assignedTo: string;
  reason: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface ReleaseRecord {
  id: string;
  agentId: string;
  agentVersion: number;
  title: string;
  changeSummary: string;
  riskAssessment: string;
  status: ReleaseStatus;
  createdBy: string;
  approvedBy?: string;
  deployedAt?: string;
  rollbackVersion?: number;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  type: AuditEventType;
  agentId?: string;
  toolId?: string;
  actor: string;
  message: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
  correlationId?: string;
  tenantId?: string;
  integrityHash?: string;
}

export interface GovernancePolicy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rule: string;
  owner: string;
}

export interface InvocationRecord {
  id: string;
  agentId: string;
  actor: string;
  status: InvocationStatus;
  queuedAt: string;
  startedAt?: string;
  completedAt?: string;
  latencyMs?: number;
  error?: string;
  region: string;
  traceId: string;
  spanId: string;
  tenantId: string;
  queuePosition?: number;
  failoverFrom?: string;
}

export type RegionHealthStatus = "healthy" | "degraded" | "failover";

export interface RegionHealth {
  region: string;
  label: string;
  status: RegionHealthStatus;
  activeInvocations: number;
  queueDepth: number;
  maxConcurrency: number;
  latencyP95Ms: number;
  availabilityPercent: number;
  isPrimary: boolean;
}

export interface TenantRateLimitStatus {
  tenantId: string;
  tenantName: string;
  plan: string;
  limitPerMinute: number;
  usedLastMinute: number;
  remaining: number;
  status: "healthy" | "warning" | "breach";
}

export interface RunbookStep {
  order: number;
  title: string;
  action: string;
  owner: string;
}

export interface Runbook {
  id: string;
  title: string;
  trigger: string;
  severity: IncidentSeverity;
  linkedIncidentId?: string;
  steps: RunbookStep[];
  lastExecutedAt?: string;
}

export type IncidentSeverity = "SEV1" | "SEV2" | "SEV3" | "SEV4";
export type IncidentStatus = "investigating" | "mitigated" | "monitoring" | "resolved";
export type IncidentEventType =
  | "detected"
  | "acknowledged"
  | "investigating"
  | "mitigated"
  | "resolved"
  | "monitoring"
  | "postmortem";

export interface IncidentTimelineEvent {
  at: string;
  type: IncidentEventType;
  actor: string;
  message: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  commander: string;
  tenantId: string;
  sloImpact: string;
  startedAt: string;
  resolvedAt?: string;
  postmortemUrl?: string;
  runbookId?: string;
  timeline: IncidentTimelineEvent[];
}

export interface SloDefinition {
  id: string;
  name: string;
  target: number;
  unit: "%" | "ms" | "req/s";
  current: number;
  window: string;
  status: "healthy" | "warning" | "breach";
}

export interface RoadmapMilestone {
  id: string;
  quarter: string;
  year: number;
  title: string;
  description: string;
  status: MilestoneStatus;
  dependencies: string[];
  risks: string[];
  owner: string;
  deliverables: string[];
}

export interface DashboardStats {
  totalAgents: number;
  productionAgents: number;
  totalInvocations: number;
  policyViolations: number;
  availableTools: number;
  pendingApprovals: number;
  avgEvalPassRate: number;
  sloHealth: number;
  queueDepth: number;
}

export interface SessionUser {
  email: string;
  name: string;
  role: Role;
  team: string;
}
