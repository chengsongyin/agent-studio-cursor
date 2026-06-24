import { createHash } from "crypto";
import type { AuditEvent, AuditEventType } from "@/lib/types";

export interface AuditQuery {
  limit?: number;
  type?: AuditEventType;
  correlationId?: string;
  tenantId?: string;
}

/** Append-only audit log with hash-chain integrity (SOC 2 CC7.2) */
class ImmutableAuditLog {
  private events: AuditEvent[] = [];
  private lastHash = "genesis";

  seed(events: AuditEvent[]): void {
    this.events = [];
    this.lastHash = "genesis";
    for (const e of [...events].sort((a, b) => a.timestamp.localeCompare(b.timestamp))) {
      this.append(e);
    }
  }

  append(event: AuditEvent): AuditEvent {
    const withIntegrity: AuditEvent = {
      ...event,
      integrityHash: this.computeHash(event),
    };
    this.events.push(withIntegrity);
    this.lastHash = withIntegrity.integrityHash!;
    return withIntegrity;
  }

  private computeHash(event: AuditEvent): string {
    const payload = JSON.stringify({
      prev: this.lastHash,
      id: event.id,
      type: event.type,
      actor: event.actor,
      message: event.message,
      timestamp: event.timestamp,
      correlationId: event.correlationId,
      tenantId: event.tenantId,
    });
    return createHash("sha256").update(payload).digest("hex").slice(0, 16);
  }

  query(opts: AuditQuery = {}): AuditEvent[] {
    let list = [...this.events];
    if (opts.type) list = list.filter((e) => e.type === opts.type);
    if (opts.correlationId) list = list.filter((e) => e.correlationId === opts.correlationId);
    if (opts.tenantId) list = list.filter((e) => e.tenantId === opts.tenantId);
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return list.slice(0, opts.limit ?? 100);
  }

  verifyIntegrity(): { valid: boolean; checked: number } {
    let prev = "genesis";
    for (const event of this.events) {
      const payload = JSON.stringify({
        prev,
        id: event.id,
        type: event.type,
        actor: event.actor,
        message: event.message,
        timestamp: event.timestamp,
        correlationId: event.correlationId,
        tenantId: event.tenantId,
      });
      const expected = createHash("sha256").update(payload).digest("hex").slice(0, 16);
      if (event.integrityHash !== expected) return { valid: false, checked: this.events.indexOf(event) + 1 };
      prev = expected;
    }
    return { valid: true, checked: this.events.length };
  }

  exportJson(): string {
    return JSON.stringify({ exportedAt: new Date().toISOString(), events: this.events }, null, 2);
  }

  getChainHead(): string {
    return this.lastHash;
  }
}

const globalAudit = globalThis as unknown as { __auditLog?: ImmutableAuditLog };

export const auditLog =
  globalAudit.__auditLog ?? (globalAudit.__auditLog = new ImmutableAuditLog());
