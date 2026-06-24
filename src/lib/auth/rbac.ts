import type { Permission, Role, SessionUser } from "@/lib/types";
import { DEMO_TENANTS } from "@/lib/tenancy/tenants";

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  platform_admin: [
    "agent:create", "agent:edit", "agent:submit_review",
    "agent:deploy:staging", "agent:deploy:production", "agent:deprecate",
    "tool:execute", "tool:approve",
    "governance:view", "governance:approve",
    "release:create", "release:approve",
    "eval:run", "eval:view",
    "runtime:view", "runtime:manage",
  ],
  agent_builder: [
    "agent:create", "agent:edit", "agent:submit_review",
    "agent:deploy:staging",
    "tool:execute",
    "governance:view",
    "release:create",
    "eval:run", "eval:view",
    "runtime:view",
  ],
  operator: [
    "agent:edit", "agent:deploy:staging",
    "tool:execute",
    "governance:view",
    "release:create",
    "eval:run", "eval:view",
    "runtime:view", "runtime:manage",
  ],
  security_reviewer: [
    "governance:view", "governance:approve",
    "tool:approve",
    "release:approve",
    "agent:deploy:production",
    "eval:view",
    "runtime:view",
  ],
  viewer: [
    "governance:view",
    "eval:view",
    "runtime:view",
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  platform_admin: "Platform Admin",
  agent_builder: "Agent Builder",
  operator: "Operator",
  security_reviewer: "Security Reviewer",
  viewer: "Viewer",
};

export const DEMO_USERS: SessionUser[] = [
  { email: "admin@company.com", name: "Alex Chen", role: "platform_admin", team: "Platform Engineering" },
  { email: "builder@company.com", name: "Jordan Lee", role: "agent_builder", team: "AI Products" },
  { email: "security@company.com", name: "Sam Rivera", role: "security_reviewer", team: "Security & Compliance" },
  { email: "ops@company.com", name: "Taylor Kim", role: "operator", team: "SRE" },
  { email: "viewer@company.com", name: "Casey Morgan", role: "viewer", team: "Customer Success" },
];

const DEFAULT_TENANT_ID = DEMO_TENANTS[0].id;

let currentUser: SessionUser = DEMO_USERS[0];
let currentTenantId = DEFAULT_TENANT_ID;

export function getSession(): SessionUser {
  return currentUser;
}

export function getTenantId(): string {
  return currentTenantId;
}

export function setSession(email: string): SessionUser | undefined {
  const user = DEMO_USERS.find((u) => u.email === email);
  if (user) currentUser = user;
  return user;
}

export function setTenant(tenantId: string): void {
  currentTenantId = tenantId;
}

export function hasPermission(user: SessionUser, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role].includes(permission);
}

export function requirePermission(user: SessionUser, permission: Permission): void {
  if (!hasPermission(user, permission)) {
    throw new Error(`RBAC denied: ${user.role} lacks ${permission}`);
  }
}

export function getPermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role];
}
