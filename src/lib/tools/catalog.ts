import type { CompanyTool } from "@/lib/types";

export const COMPANY_TOOLS: CompanyTool[] = [
  {
    id: "crm-lookup",
    name: "CRM Lookup",
    description: "Search customer records by name, email, or account ID.",
    category: "Sales",
    riskLevel: "low",
    requiresApproval: false,
    inputSchema: { query: "string", field: "name | email | accountId" },
    tags: ["customer", "sales", "read-only"],
  },
  {
    id: "ticket-create",
    name: "Create Support Ticket",
    description: "Open a new support ticket in the service desk system.",
    category: "Support",
    riskLevel: "medium",
    requiresApproval: false,
    inputSchema: { title: "string", priority: "low | medium | high", description: "string" },
    tags: ["support", "write"],
  },
  {
    id: "doc-search",
    name: "Document Search",
    description: "Semantic search across internal knowledge base and policy documents.",
    category: "Knowledge",
    riskLevel: "low",
    requiresApproval: false,
    inputSchema: { query: "string", limit: "number" },
    tags: ["knowledge", "read-only", "rag"],
  },
  {
    id: "approval-request",
    name: "Request Approval",
    description: "Submit a workflow approval request to a designated approver.",
    category: "Workflow",
    riskLevel: "high",
    requiresApproval: true,
    inputSchema: { approver: "string", reason: "string", amount: "number?" },
    tags: ["workflow", "governance"],
  },
  {
    id: "invoice-query",
    name: "Invoice Query",
    description: "Retrieve invoice details and payment status for an account.",
    category: "Finance",
    riskLevel: "medium",
    requiresApproval: false,
    inputSchema: { invoiceId: "string", accountId: "string?" },
    tags: ["finance", "read-only"],
  },
  {
    id: "compliance-check",
    name: "Compliance Check",
    description: "Run automated compliance validation against regulatory policies.",
    category: "Governance",
    riskLevel: "low",
    requiresApproval: false,
    inputSchema: { entityType: "string", entityId: "string", policySet: "string" },
    tags: ["compliance", "governance", "read-only"],
  },
  {
    id: "send-notification",
    name: "Send Notification",
    description: "Send an email or Slack notification to internal stakeholders.",
    category: "Communications",
    riskLevel: "medium",
    requiresApproval: false,
    inputSchema: { channel: "email | slack", recipient: "string", message: "string" },
    tags: ["communications", "write"],
  },
  {
    id: "data-export",
    name: "Data Export",
    description: "Export structured data from approved data sources.",
    category: "Data",
    riskLevel: "high",
    requiresApproval: true,
    inputSchema: { source: "string", format: "csv | json", filters: "object" },
    tags: ["data", "export", "sensitive"],
  },
];

export function getToolById(id: string): CompanyTool | undefined {
  return COMPANY_TOOLS.find((t) => t.id === id);
}

export function getToolsByIds(ids: string[]): CompanyTool[] {
  return ids.map((id) => getToolById(id)).filter((t): t is CompanyTool => !!t);
}
