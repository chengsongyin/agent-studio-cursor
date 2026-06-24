"use server";

import { redirect } from "next/navigation";
import { writeSessionPayload, clearSessionPayload } from "@/lib/auth/session";
import { setSession, setTenant } from "@/lib/auth/rbac";
import type { SsoProvider } from "@/lib/tenancy/tenants";

export async function ssoLogin(data: {
  email: string;
  tenantId: string;
  provider: SsoProvider;
}) {
  setSession(data.email);
  setTenant(data.tenantId);

  await writeSessionPayload({
    email: data.email,
    tenantId: data.tenantId,
    provider: data.provider,
    authenticatedAt: new Date().toISOString(),
  });
}

export async function ssoLogout() {
  await clearSessionPayload();
  redirect("/login");
}

export async function switchTenant(tenantId: string) {
  const { readSessionPayload, writeSessionPayload } = await import("@/lib/auth/session");
  const payload = await readSessionPayload();
  if (!payload) return;

  setTenant(tenantId);
  await writeSessionPayload({ ...payload, tenantId });
}
