import type { InvocationRecord, SloDefinition, RegionHealth, TenantRateLimitStatus } from "@/lib/types";
import { generateSpanId, generateTraceId } from "@/lib/observability/traces";
import { getTenantById } from "@/lib/tenancy/tenants";
import {
  resolveExecutionRegion,
  buildRegionHealthSummary,
  setRegionDegraded,
  isRegionDegraded,
} from "@/lib/runtime/regions";

const MAX_CONCURRENT_GLOBAL = 50;
const MAX_CONCURRENT_PER_REGION = 25;
const TENANT_LIMITS: Record<string, number> = {
  enterprise: 200,
  business: 60,
};

interface RateLimitBucket {
  timestamps: number[];
}

function seedInvocations(): InvocationRecord[] {
  const trace1 = "4bf92f3577b34da6a3ce929d0e0e4736";
  const trace2 = "00f067aa0ba902b7c8e4f5f5bc4c4f3";
  return [
    {
      id: "inv-seed-001",
      agentId: "agent-support-copilot",
      actor: "rep@company.com",
      status: "completed",
      queuedAt: "2026-06-21T08:15:00.000Z",
      startedAt: "2026-06-21T08:15:00.050Z",
      completedAt: "2026-06-21T08:15:02.310Z",
      latencyMs: 2260,
      region: "us-east-1",
      traceId: trace1,
      spanId: generateSpanId(),
      tenantId: "tenant-acme",
    },
    {
      id: "inv-seed-002",
      agentId: "agent-support-copilot",
      actor: "rep@company.com",
      status: "completed",
      queuedAt: "2026-06-21T09:42:00.000Z",
      startedAt: "2026-06-21T09:42:00.030Z",
      completedAt: "2026-06-21T09:42:01.180Z",
      latencyMs: 1150,
      region: "us-east-1",
      traceId: trace2,
      spanId: generateSpanId(),
      tenantId: "tenant-acme",
    },
    {
      id: "inv-seed-003",
      agentId: "agent-finance-analyst",
      actor: "finance-admin@company.com",
      status: "queued",
      queuedAt: new Date(Date.now() - 5000).toISOString(),
      region: "us-east-1",
      traceId: generateTraceId(),
      spanId: generateSpanId(),
      tenantId: "tenant-acme",
      queuePosition: 1,
    },
    {
      id: "inv-seed-004",
      agentId: "agent-onboarding",
      actor: "hr@globex.com",
      status: "completed",
      queuedAt: "2026-06-21T07:00:00.000Z",
      startedAt: "2026-06-21T07:00:00.020Z",
      completedAt: "2026-06-21T07:00:01.500Z",
      latencyMs: 1480,
      region: "eu-west-1",
      traceId: generateTraceId(),
      spanId: generateSpanId(),
      tenantId: "tenant-globex",
    },
  ];
}

class RuntimeOrchestrator {
  private invocations: InvocationRecord[] = seedInvocations();
  private actorBuckets = new Map<string, RateLimitBucket>();
  private tenantBuckets = new Map<string, RateLimitBucket>();
  private regionActive = new Map<string, number>();
  private globalActive = 0;

  constructor() {
    this.recomputeQueuePositions();
    const running = this.invocations.filter((i) => i.status === "running");
    this.globalActive = running.length;
    for (const inv of running) {
      this.regionActive.set(inv.region, (this.regionActive.get(inv.region) ?? 0) + 1);
    }
  }

  enqueue(agentId: string, actor: string, _region?: string, tenantId = "tenant-acme"): InvocationRecord {
    const tenant = getTenantById(tenantId);
    const primaryRegion = tenant?.region ?? "us-east-1";
    const { region, failoverFrom } = resolveExecutionRegion(primaryRegion);
    const now = Date.now();

    const tenantLimit = TENANT_LIMITS[tenant?.plan ?? "business"] ?? 60;
    const tenantBucket = this.getTenantBucket(tenantId);
    tenantBucket.timestamps = tenantBucket.timestamps.filter((t) => now - t < 60_000);

    const traceId = generateTraceId();
    const spanId = generateSpanId();

    const record: InvocationRecord = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      agentId,
      actor,
      status: "queued",
      queuedAt: new Date().toISOString(),
      region,
      failoverFrom,
      traceId,
      spanId,
      tenantId,
    };

    if (tenantBucket.timestamps.length >= tenantLimit) {
      record.status = "rate_limited";
      record.error = `Tenant rate limit exceeded (${tenantLimit}/min)`;
      this.invocations.unshift(record);
      return record;
    }

    const actorBucket = this.getActorBucket(actor);
    actorBucket.timestamps = actorBucket.timestamps.filter((t) => now - t < 60_000);
    if (actorBucket.timestamps.length >= 30) {
      record.status = "rate_limited";
      record.error = "Actor rate limit exceeded (30/min)";
      this.invocations.unshift(record);
      return record;
    }

    tenantBucket.timestamps.push(now);
    actorBucket.timestamps.push(now);

    const regionActive = this.regionActive.get(region) ?? 0;
    if (this.globalActive >= MAX_CONCURRENT_GLOBAL || regionActive >= MAX_CONCURRENT_PER_REGION) {
      record.status = "queued";
      this.invocations.unshift(record);
      this.recomputeQueuePositions();
      return record;
    }

    this.startInvocation(record);
    this.invocations.unshift(record);
    return record;
  }

  private startInvocation(record: InvocationRecord): void {
    record.status = "running";
    record.startedAt = new Date().toISOString();
    record.queuePosition = undefined;
    this.globalActive++;
    this.regionActive.set(record.region, (this.regionActive.get(record.region) ?? 0) + 1);
  }

  private drainQueue(): void {
    const queued = this.invocations
      .filter((i) => i.status === "queued")
      .sort((a, b) => new Date(a.queuedAt).getTime() - new Date(b.queuedAt).getTime());

    for (const record of queued) {
      const regionActive = this.regionActive.get(record.region) ?? 0;
      if (this.globalActive >= MAX_CONCURRENT_GLOBAL || regionActive >= MAX_CONCURRENT_PER_REGION) break;
      this.startInvocation(record);
    }
    this.recomputeQueuePositions();
  }

  private recomputeQueuePositions(): void {
    const queued = this.invocations
      .filter((i) => i.status === "queued")
      .sort((a, b) => new Date(a.queuedAt).getTime() - new Date(b.queuedAt).getTime());
    queued.forEach((inv, idx) => {
      inv.queuePosition = idx + 1;
    });
  }

  complete(invocationId: string, success: boolean, error?: string): InvocationRecord | undefined {
    const record = this.invocations.find((i) => i.id === invocationId);
    if (!record || record.status !== "running") return undefined;

    const now = new Date().toISOString();
    record.completedAt = now;
    record.status = success ? "completed" : "failed";
    record.error = error;

    if (record.startedAt) {
      record.latencyMs = new Date(now).getTime() - new Date(record.startedAt).getTime();
    }

    this.globalActive = Math.max(0, this.globalActive - 1);
    this.regionActive.set(
      record.region,
      Math.max(0, (this.regionActive.get(record.region) ?? 1) - 1)
    );

    this.drainQueue();
    return record;
  }

  simulateBurst(count: number, tenantId: string, agentId: string): InvocationRecord[] {
    const results: InvocationRecord[] = [];
    for (let i = 0; i < count; i++) {
      results.push(this.enqueue(agentId, "burst-sim@company.com", undefined, tenantId));
    }
    return results;
  }

  toggleFailoverDrill(enabled: boolean): void {
    setRegionDegraded("us-east-1", enabled);
  }

  isFailoverDrillActive(): boolean {
    return isRegionDegraded("us-east-1");
  }

  getInvocations(limit = 50, tenantId?: string): InvocationRecord[] {
    const list = tenantId
      ? this.invocations.filter((i) => i.tenantId === tenantId)
      : this.invocations;
    return list.slice(0, limit);
  }

  getQueue(tenantId?: string): InvocationRecord[] {
    let list = this.invocations.filter((i) => i.status === "queued");
    if (tenantId) list = list.filter((i) => i.tenantId === tenantId);
    return list.sort((a, b) => (a.queuePosition ?? 99) - (b.queuePosition ?? 99));
  }

  getQueueDepth(tenantId?: string): number {
    return this.getQueue(tenantId).length;
  }

  getActiveCount(): number {
    return this.globalActive;
  }

  getConcurrencyLimits() {
    return {
      global: { max: MAX_CONCURRENT_GLOBAL, active: this.globalActive },
      perRegion: { max: MAX_CONCURRENT_PER_REGION },
    };
  }

  getTenantRateLimits(): TenantRateLimitStatus[] {
    const now = Date.now();
    return ["tenant-acme", "tenant-globex", "tenant-initech"].map((tenantId) => {
      const tenant = getTenantById(tenantId)!;
      const limit = TENANT_LIMITS[tenant.plan] ?? 60;
      const bucket = this.getTenantBucket(tenantId);
      const used = bucket.timestamps.filter((t) => now - t < 60_000).length;
      const remaining = Math.max(0, limit - used);
      let status: TenantRateLimitStatus["status"] = "healthy";
      if (remaining === 0) status = "breach";
      else if (remaining < limit * 0.2) status = "warning";

      return {
        tenantId,
        tenantName: tenant.name,
        plan: tenant.plan,
        limitPerMinute: limit,
        usedLastMinute: used,
        remaining,
        status,
      };
    });
  }

  getRegionHealth(): RegionHealth[] {
    const stats = new Map<string, { active: number; queued: number; latencies: number[]; completed: number; failed: number }>();

    for (const inv of this.invocations) {
      if (!stats.has(inv.region)) {
        stats.set(inv.region, { active: 0, queued: 0, latencies: [], completed: 0, failed: 0 });
      }
      const s = stats.get(inv.region)!;
      if (inv.status === "running") s.active++;
      if (inv.status === "queued") s.queued++;
      if (inv.status === "completed") {
        s.completed++;
        if (inv.latencyMs) s.latencies.push(inv.latencyMs);
      }
      if (inv.status === "failed") s.failed++;
    }

    return buildRegionHealthSummary(stats);
  }

  getSLOs(tenantId?: string): SloDefinition[] {
    let relevant = this.invocations;
    if (tenantId) relevant = relevant.filter((i) => i.tenantId === tenantId);

    const latencies = relevant
      .filter((i) => i.latencyMs != null)
      .map((i) => i.latencyMs!) as number[];
    const p95 = latencies.length > 0
      ? [...latencies].sort((a, b) => a - b)[Math.floor(latencies.length * 0.95)] ?? 0
      : 245;
    const completed = relevant.filter((i) => i.status === "completed").length;
    const failed = relevant.filter((i) => i.status === "failed").length;
    const rateLimited = relevant.filter((i) => i.status === "rate_limited").length;
    const total = completed + failed;
    const availability = total > 0 ? (completed / total) * 100 : 99.95;
    const errorRate = total > 0 ? (failed / total) * 100 : 0.02;

    return [
      {
        id: "slo-availability",
        name: "Runtime Availability",
        target: 99.9,
        unit: "%",
        current: Math.round(availability * 100) / 100,
        window: "30d rolling",
        status: availability >= 99.9 ? "healthy" : availability >= 99.5 ? "warning" : "breach",
      },
      {
        id: "slo-latency",
        name: "P95 Invocation Latency",
        target: 3000,
        unit: "ms",
        current: p95 || 245,
        window: "30d rolling",
        status: (p95 || 245) <= 3000 ? "healthy" : (p95 || 245) <= 5000 ? "warning" : "breach",
      },
      {
        id: "slo-error-rate",
        name: "Error Rate",
        target: 0.1,
        unit: "%",
        current: Math.round(errorRate * 100) / 100,
        window: "30d rolling",
        status: errorRate <= 0.1 ? "healthy" : errorRate <= 0.5 ? "warning" : "breach",
      },
      {
        id: "slo-rate-limit",
        name: "Rate Limit Rejections",
        target: 0.5,
        unit: "%",
        current: relevant.length > 0 ? Math.round((rateLimited / relevant.length) * 10000) / 100 : 0,
        window: "30d rolling",
        status: rateLimited === 0 ? "healthy" : "warning",
      },
    ];
  }

  private getActorBucket(actor: string): RateLimitBucket {
    if (!this.actorBuckets.has(actor)) this.actorBuckets.set(actor, { timestamps: [] });
    return this.actorBuckets.get(actor)!;
  }

  private getTenantBucket(tenantId: string): RateLimitBucket {
    if (!this.tenantBuckets.has(tenantId)) this.tenantBuckets.set(tenantId, { timestamps: [] });
    return this.tenantBuckets.get(tenantId)!;
  }
}

const RUNTIME_VERSION = 3;

function getRuntime(): RuntimeOrchestrator {
  const global = globalThis as unknown as {
    __runtimeOrchestrator?: RuntimeOrchestrator;
    __runtimeOrchestratorVersion?: number;
  };

  if (
    global.__runtimeOrchestrator &&
    global.__runtimeOrchestratorVersion === RUNTIME_VERSION &&
    typeof global.__runtimeOrchestrator.getRegionHealth === "function"
  ) {
    return global.__runtimeOrchestrator;
  }

  global.__runtimeOrchestrator = new RuntimeOrchestrator();
  global.__runtimeOrchestratorVersion = RUNTIME_VERSION;
  return global.__runtimeOrchestrator;
}

export const runtime = getRuntime();
