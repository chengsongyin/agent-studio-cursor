import { randomBytes } from "crypto";

/** OpenTelemetry trace URL helpers (mock collector for POC demos) */

const OTEL_UI_BASE =
  process.env.NEXT_PUBLIC_OTEL_UI_URL ?? "https://ui.honeycomb.io/agent-studio/environments/production";

export function generateTraceId(): string {
  return randomBytes(16).toString("hex");
}

export function generateSpanId(): string {
  return randomBytes(8).toString("hex");
}

/** W3C traceparent-style display: version-trace_id-span_id-flags */
export function formatTraceparent(traceId: string, spanId?: string): string {
  const span = spanId ?? generateSpanId();
  return `00-${traceId}-${span}-01`;
}

export function getTraceExplorerUrl(traceId: string): string {
  return `${OTEL_UI_BASE}/trace/${traceId}`;
}

export function getJaegerStyleUrl(traceId: string): string {
  return `https://jaeger.agent-studio.internal/trace/${traceId}`;
}
