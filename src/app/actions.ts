"use server";

import { revalidatePath } from "next/cache";
import type { Agent, AgentLifecycle } from "@/lib/types";
import { store } from "@/lib/store";
import { setSession, getSession } from "@/lib/auth/rbac";
import { readSessionPayload, writeSessionPayload } from "@/lib/auth/session";

export async function createAgent(data: {
  name: string;
  description: string;
  systemPrompt: string;
  model: string;
  toolIds: string[];
  maxSteps: number;
  piiRedaction: boolean;
}) {
  const agent = store.createAgent({
    ...data,
    status: "draft",
    createdBy: getSession().email,
    ownerTeam: getSession().team,
  });
  revalidateAll();
  return agent;
}

export async function updateAgent(id: string, data: Partial<Agent>) {
  const agent = store.updateAgent(id, data);
  revalidateAll();
  return agent;
}

export async function transitionAgent(id: string, targetStatus: AgentLifecycle) {
  const result = store.transitionAgent(id, targetStatus);
  revalidateAll();
  return result;
}

/** @deprecated Use transitionAgent */
export async function deployAgent(id: string, status: AgentLifecycle) {
  return transitionAgent(id, status);
}

export async function runEvaluation(agentId: string) {
  const run = store.runEvaluation(agentId);
  revalidateAll();
  return run;
}

export async function resolveApproval(id: string, approved: boolean) {
  const approval = store.resolveApproval(id, approved);
  revalidateAll();
  return approval;
}

export async function approveRelease(id: string) {
  const release = store.approveRelease(id);
  revalidateAll();
  return release;
}

export async function createRelease(data: {
  agentId: string;
  agentVersion: number;
  title: string;
  changeSummary: string;
  riskAssessment: string;
}) {
  const release = store.createRelease(data);
  revalidateAll();
  return release;
}

export async function requestToolApproval(agentId: string, toolId: string, reason: string) {
  const approval = store.requestToolApproval(agentId, toolId, reason);
  revalidateAll();
  return approval;
}

export async function exportAuditLog() {
  return store.exportAuditLog();
}

export async function switchUser(email: string) {
  const user = setSession(email);
  const payload = await readSessionPayload();
  if (payload) {
    await writeSessionPayload({ ...payload, email });
  }
  revalidateAll();
  return user;
}

function revalidateAll() {
  const paths = ["/", "/agents", "/governance", "/governance/approvals", "/governance/audit", "/governance/compliance", "/runtime", "/runtime/runbooks", "/releases", "/roadmap", "/playground", "/incidents", "/login"];
  for (const p of paths) revalidatePath(p);
}
