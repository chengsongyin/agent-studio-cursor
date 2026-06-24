import type { GovernancePolicy } from "@/lib/types";

export type Soc2Category = "CC" | "A" | "C" | "PI" | "P";

export interface Soc2Control {
  id: string;
  category: Soc2Category;
  title: string;
  description: string;
  agentStudioControl: string;
  implementation: string;
  evidence: string[];
  status: "implemented" | "partial" | "planned";
  owner: string;
}

export const SOC2_CONTROLS: Soc2Control[] = [
  {
    id: "CC6.1",
    category: "CC",
    title: "Logical Access — RBAC",
    description: "The entity implements logical access security software and rules to restrict access.",
    agentStudioControl: "RBAC with 5 enterprise roles and permission matrix",
    implementation: "All agent, governance, and release actions gated by role permissions; denials logged.",
    evidence: ["Governance → RBAC Matrix", "rbac.denied audit events", "SSO session with tenant scope"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "CC6.2",
    category: "CC",
    title: "Logical Access — Registration",
    description: "Prior to issuing credentials, the entity registers and authorizes users.",
    agentStudioControl: "SSO/SAML + SCIM provisioning (roadmap)",
    implementation: "Mock SSO login maps IdP groups to RBAC roles; production integrates Okta/Azure AD.",
    evidence: ["/login SSO flow", "Session cookie (httpOnly)", "Role switcher audit trail"],
    status: "partial",
    owner: "Security & Compliance",
  },
  {
    id: "CC6.3",
    category: "CC",
    title: "Logical Access — Removal",
    description: "The entity removes access when no longer required.",
    agentStudioControl: "Session expiry + SCIM deprovisioning",
    implementation: "8-hour session TTL; SCIM planned Q3 for automated removal.",
    evidence: ["Session maxAge cookie", "Sign out flow"],
    status: "partial",
    owner: "Security & Compliance",
  },
  {
    id: "CC6.6",
    category: "CC",
    title: "Boundary Protection",
    description: "The entity implements controls to prevent unauthorized access outside boundaries.",
    agentStudioControl: "Tool allowlist per agent",
    implementation: "Agents may only invoke explicitly assigned tools; violations blocked and logged.",
    evidence: ["Agent Builder → Tool Allowlist", "policy.violation audit events"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "CC6.7",
    category: "CC",
    title: "Transmission Security",
    description: "The entity restricts transmission of data to authorized parties.",
    agentStudioControl: "PII redaction + tenant isolation",
    implementation: "Runtime redacts emails, SSNs, phone numbers; data scoped per tenant.",
    evidence: ["PII redaction policy", "Tenant-scoped agents and audit", "Data residency badges"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "CC7.2",
    category: "CC",
    title: "Security Event Monitoring",
    description: "The entity monitors system components for anomalies indicative of malicious acts.",
    agentStudioControl: "Immutable audit trail with correlation IDs",
    implementation: "Append-only hash-chained audit log; exportable for SIEM ingestion.",
    evidence: ["Governance → Audit Log", "Integrity verification", "Correlation IDs on invocations"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "CC7.3",
    category: "CC",
    title: "Security Event Evaluation",
    description: "The entity evaluates security events to determine impact.",
    agentStudioControl: "Approval workflows for high-risk actions",
    implementation: "High-risk tools require Security Reviewer approval; production deploy gates.",
    evidence: ["/governance/approvals", "tool.approval_requested events", "Release CAB review"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "CC8.1",
    category: "CC",
    title: "Change Management",
    description: "The entity authorizes, designs, and implements changes.",
    agentStudioControl: "Release management + lifecycle gates",
    implementation: "No direct-to-prod; eval ≥80%; approved release record required.",
    evidence: ["/releases", "Lifecycle transitions", "Eval gate policy"],
    status: "implemented",
    owner: "Platform Engineering",
  },
  {
    id: "CC9.2",
    category: "CC",
    title: "Vendor Risk Management",
    description: "The entity assesses and manages risks from vendors.",
    agentStudioControl: "LLM provider governance",
    implementation: "Model selection audited; API keys in secure env; no training on customer data.",
    evidence: ["Agent model config", "OPENAI_API_KEY server-side only"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "A1.2",
    category: "A",
    title: "Availability — Recovery",
    description: "The entity authorizes, designs, implements recovery procedures.",
    agentStudioControl: "Runtime SLOs + incident management",
    implementation: "99.9% availability SLO; SEV timelines; postmortem discipline.",
    evidence: ["/runtime SLO dashboard", "/incidents", "Blue-green deploy (roadmap)"],
    status: "partial",
    owner: "SRE",
  },
  {
    id: "C1.1",
    category: "C",
    title: "Confidentiality — Identification",
    description: "The entity identifies and maintains confidential information.",
    agentStudioControl: "Data classification on tools",
    implementation: "Tools tagged with risk levels; high-risk requires approval; PII redaction.",
    evidence: ["Tool Catalog risk badges", "high-risk-approval policy"],
    status: "implemented",
    owner: "Security & Compliance",
  },
  {
    id: "PI1.4",
    category: "PI",
    title: "Processing Integrity — Accuracy",
    description: "The entity implements policies over system inputs and outputs.",
    agentStudioControl: "Evaluation framework",
    implementation: "Automated eval suites with 80% pass-rate gate before production.",
    evidence: ["/agents/[id]/evaluations", "eval-gate policy"],
    status: "implemented",
    owner: "AI Products",
  },
];

export const GOVERNANCE_DELIVERABLES = [
  {
    id: "tool-allowlist",
    title: "Tool allowlist + high-risk approval workflows",
    status: "completed" as const,
    href: "/governance/approvals",
  },
  {
    id: "pii-blocking",
    title: "PII redaction and policy violation blocking",
    status: "completed" as const,
    href: "/governance",
  },
  {
    id: "audit-trail",
    title: "Immutable audit trail with correlation IDs",
    status: "completed" as const,
    href: "/governance/audit",
  },
  {
    id: "soc2",
    title: "SOC 2 control mapping documentation",
    status: "completed" as const,
    href: "/governance/compliance",
  },
];

export function getSoc2Summary() {
  const total = SOC2_CONTROLS.length;
  const implemented = SOC2_CONTROLS.filter((c) => c.status === "implemented").length;
  const partial = SOC2_CONTROLS.filter((c) => c.status === "partial").length;
  return { total, implemented, partial, coverage: Math.round((implemented / total) * 100) };
}
