"use server";

import { revalidatePath } from "next/cache";
import { runtime } from "@/lib/runtime/orchestrator";
import { hydrateSessionFromCookies } from "@/lib/auth/hydrate";
import { getTenantId } from "@/lib/auth/rbac";

export async function simulateBurstLoad(count: number, agentId: string) {
  await hydrateSessionFromCookies();
  const tenantId = getTenantId();
  const results = runtime.simulateBurst(count, tenantId, agentId);
  revalidateRuntime();
  return { enqueued: results.length, queued: results.filter((r) => r.status === "queued").length };
}

export async function toggleFailoverDrill(enabled: boolean) {
  runtime.toggleFailoverDrill(enabled);
  revalidateRuntime();
  return { active: runtime.isFailoverDrillActive() };
}

function revalidateRuntime() {
  for (const p of ["/runtime", "/runtime/runbooks", "/incidents", "/"]) {
    revalidatePath(p);
  }
}
