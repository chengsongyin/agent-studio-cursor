# Agent Studio — Enterprise Platform

Enterprise-grade platform for designing, evaluating, deploying, and governing custom AI agents with secure runtime orchestration at scale.

## Capabilities

### Agent Authoring & Lifecycle
- Full lifecycle: **draft → in review → staging → production → deprecated**
- Version snapshots with change summaries
- Tool allowlist configuration per agent
- RBAC-gated lifecycle transitions

### Evaluation Framework
- Standard eval suites per agent (3+ test cases)
- **80% pass-rate gate** blocks production promotion
- Eval history and regression tracking
- `/agents/[id]/evaluations`

### Governance & Compliance
- **5 enterprise roles**: Platform Admin, Agent Builder, Operator, Security Reviewer, Viewer
- Policy engine: PII redaction, tool allowlist, eval gate, RBAC enforcement
- **Approval workflows** for high-risk tools and production deploys
- Immutable audit trail with correlation IDs

### Runtime Orchestration
- Invocation queue with concurrency controls
- Per-actor rate limiting
- **SLO dashboards**: availability, P95 latency, throughput, error rate
- Per-invocation telemetry (region, latency, status)

### Release Management
- Change-control release records with risk assessment
- Security reviewer approval required for production
- Release history and rollback tracking

### Enterprise Roadmap
- Multi-quarter plan at `/roadmap` with milestones, dependencies, and risks
- Engineering operating standards: arch reviews, SLOs, incident management, change control

## Quick Start

```bash
npm install
cp .env.example .env.local
# Add OPENAI_API_KEY for live playground
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Roles (sidebar switcher)

| Role | Capabilities |
|------|-------------|
| Platform Admin | Full access |
| Agent Builder | Create agents, deploy to staging, run evals |
| Security Reviewer | Approve releases, resolve approval requests, deploy to production |
| Operator | Runtime management, staging deploys |
| Viewer | Read-only |

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  UI: Dashboard · Roadmap · Agents · Runtime · Releases       │
│      Governance · Approvals · Playground                       │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│  Governance: RBAC · Policies · Approvals · Audit Trail         │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│  Lifecycle: Transitions · Eval Gates · Release Control         │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│  Runtime: Queue · Rate Limits · SLOs · AI SDK Tool Loop        │
└──────────────────────────┬───────────────────────────────────┘
                           │
┌──────────────────────────▼───────────────────────────────────┐
│  Company Tool Catalog (CRM, Tickets, Docs, Finance, etc.)      │
└──────────────────────────────────────────────────────────────┘
```

## Tech Stack

Next.js 16 · Vercel AI SDK · shadcn/ui · Tailwind CSS v4
