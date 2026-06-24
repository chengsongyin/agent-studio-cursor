import { cookies } from "next/headers";
import type { SsoProvider } from "@/lib/tenancy/tenants";
import { AUTH_COOKIE } from "@/lib/auth/constants";

export interface SessionPayload {
  email: string;
  tenantId: string;
  provider: SsoProvider;
  authenticatedAt: string;
}

export async function readSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(AUTH_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionPayload;
  } catch {
    return null;
  }
}

export async function writeSessionPayload(payload: SessionPayload): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, JSON.stringify(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearSessionPayload(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
}
