import { z } from "zod";

const crmLookupSchema = z.object({ query: z.string(), field: z.string().optional() });
const ticketCreateSchema = z.object({
  title: z.string(),
  priority: z.enum(["low", "medium", "high"]),
  description: z.string(),
});
const docSearchSchema = z.object({ query: z.string(), limit: z.number().optional() });
const approvalRequestSchema = z.object({
  approver: z.string(),
  reason: z.string(),
  amount: z.number().optional(),
});
const invoiceQuerySchema = z.object({ invoiceId: z.string(), accountId: z.string().optional() });
const complianceCheckSchema = z.object({
  entityType: z.string(),
  entityId: z.string(),
  policySet: z.string(),
});
const sendNotificationSchema = z.object({
  channel: z.enum(["email", "slack"]),
  recipient: z.string(),
  message: z.string(),
});
const dataExportSchema = z.object({
  source: z.string(),
  format: z.enum(["csv", "json"]),
  filters: z.record(z.string(), z.unknown()).optional(),
});

type Executor = (input: unknown) => Promise<Record<string, unknown>>;

const executors: Record<string, Executor> = {
  "crm-lookup": async (input) => {
    const { query } = crmLookupSchema.parse(input);
    return {
      results: [
        { accountId: "ACC-1042", name: "Acme Corp", email: "ops@acme.com", tier: "Enterprise" },
        { accountId: "ACC-2087", name: "Globex Inc", email: "contact@globex.com", tier: "Business" },
      ].filter((r) => r.name.toLowerCase().includes(query.toLowerCase()) || r.email.includes(query)),
      query,
    };
  },
  "ticket-create": async (input) => {
    const data = ticketCreateSchema.parse(input);
    return { ticketId: `TKT-${Date.now()}`, status: "open", ...data };
  },
  "doc-search": async (input) => {
    const { query, limit = 3 } = docSearchSchema.parse(input);
    return {
      documents: [
        { id: "DOC-001", title: "Enterprise Security Policy", relevance: 0.94 },
        { id: "DOC-042", title: "Agent Deployment Guidelines", relevance: 0.87 },
        { id: "DOC-118", title: "Data Handling Standards", relevance: 0.81 },
      ].slice(0, limit),
      query,
    };
  },
  "approval-request": async (input) => {
    const data = approvalRequestSchema.parse(input);
    return { approvalId: `APR-${Date.now()}`, status: "pending", ...data };
  },
  "invoice-query": async (input) => {
    const { invoiceId } = invoiceQuerySchema.parse(input);
    return {
      invoiceId,
      amount: 12450.0,
      currency: "USD",
      status: "paid",
      dueDate: "2026-05-15",
    };
  },
  "compliance-check": async (input) => {
    const data = complianceCheckSchema.parse(input);
    return { ...data, passed: true, violations: [], checkedAt: new Date().toISOString() };
  },
  "send-notification": async (input) => {
    const data = sendNotificationSchema.parse(input);
    return { messageId: `MSG-${Date.now()}`, delivered: true, ...data };
  },
  "data-export": async (input) => {
    const data = dataExportSchema.parse(input);
    return {
      exportId: `EXP-${Date.now()}`,
      rowCount: 1247,
      downloadUrl: "/api/exports/mock-export.csv",
      ...data,
    };
  },
};

export async function executeTool(
  toolId: string,
  input: unknown
): Promise<Record<string, unknown>> {
  const executor = executors[toolId];
  if (!executor) {
    throw new Error(`Unknown tool: ${toolId}`);
  }
  return executor(input);
}
