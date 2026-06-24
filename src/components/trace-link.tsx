import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getTraceExplorerUrl } from "@/lib/observability/traces";

export function TraceLink({ traceId }: { traceId: string }) {
  const href = getTraceExplorerUrl(traceId);
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-mono text-[10px] text-blue-600 hover:underline dark:text-blue-400"
      title="Open in OpenTelemetry trace explorer"
    >
      {traceId.slice(0, 8)}…
      <ExternalLink className="h-3 w-3" />
    </Link>
  );
}
