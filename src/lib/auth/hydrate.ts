import { readSessionPayload } from "@/lib/auth/session";
import { DEMO_USERS, setSession, setTenant } from "@/lib/auth/rbac";

/** Hydrate in-memory session from SSO cookie — server-only, call per request. */
export async function hydrateSessionFromCookies(): Promise<void> {
  const payload = await readSessionPayload();
  if (payload) {
    const user = DEMO_USERS.find((u) => u.email === payload.email);
    if (user) setSession(payload.email);
    setTenant(payload.tenantId);
  }
}
