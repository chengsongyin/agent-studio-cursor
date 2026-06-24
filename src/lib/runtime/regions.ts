import type { RegionHealth } from "@/lib/types";

export const RUNTIME_REGIONS = [
  { id: "us-east-1", label: "US East (N. Virginia)", isPrimary: true },
  { id: "eu-west-1", label: "EU West (Ireland)", isPrimary: true },
] as const;

export const FAILOVER_MAP: Record<string, string> = {
  "us-east-1": "eu-west-1",
  "eu-west-1": "us-east-1",
  "us-west-2": "us-east-1",
};

export function getFailoverRegion(primary: string): string {
  return FAILOVER_MAP[primary] ?? "us-east-1";
}

/** POC: us-east-1 simulated degraded to demo failover routing */
let usEastDegraded = false;

export function setRegionDegraded(region: string, degraded: boolean): void {
  if (region === "us-east-1") usEastDegraded = degraded;
}

export function isRegionDegraded(region: string): boolean {
  return region === "us-east-1" && usEastDegraded;
}

export function resolveExecutionRegion(tenantPrimaryRegion: string): {
  region: string;
  failoverFrom?: string;
} {
  if (isRegionDegraded(tenantPrimaryRegion)) {
    return {
      region: getFailoverRegion(tenantPrimaryRegion),
      failoverFrom: tenantPrimaryRegion,
    };
  }
  return { region: tenantPrimaryRegion };
}

export function buildRegionHealthSummary(
  regionStats: Map<string, { active: number; queued: number; latencies: number[]; completed: number; failed: number }>
): RegionHealth[] {
  return RUNTIME_REGIONS.map((r) => {
    const stats = regionStats.get(r.id) ?? { active: 0, queued: 0, latencies: [], completed: 0, failed: 0 };
    const sorted = [...stats.latencies].sort((a, b) => a - b);
    const p95 = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.95)] : 180;
    const total = stats.completed + stats.failed;
    const availability = total > 0 ? (stats.completed / total) * 100 : 99.95;

    let status: RegionHealth["status"] = "healthy";
    if (r.id === "us-east-1" && usEastDegraded) status = "degraded";
    if (stats.queued > 10) status = status === "healthy" ? "degraded" : status;

    return {
      region: r.id,
      label: r.label,
      status,
      activeInvocations: stats.active,
      queueDepth: stats.queued,
      maxConcurrency: 25,
      latencyP95Ms: p95,
      availabilityPercent: Math.round(availability * 100) / 100,
      isPrimary: r.isPrimary,
    };
  });
}
