"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  LayoutDashboard,
  Wrench,
  Shield,
  Play,
  ChevronRight,
  Server,
  Map,
  Rocket,
  ClipboardCheck,
  AlertTriangle,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABELS, DEMO_USERS } from "@/lib/auth/rbac";
import type { SessionUser } from "@/lib/types";
import { switchUser } from "@/app/actions";
import { ssoLogout } from "@/app/auth-actions";
import { getTenantById } from "@/lib/tenancy/tenants";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/roadmap", label: "Roadmap", icon: Map },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/tools", label: "Tool Catalog", icon: Wrench },
  { href: "/runtime", label: "Runtime", icon: Server },
  { href: "/runtime/runbooks", label: "Runbooks", icon: AlertTriangle },
  { href: "/incidents", label: "Incidents", icon: AlertTriangle },
  { href: "/releases", label: "Releases", icon: Rocket },
  { href: "/governance", label: "Governance", icon: Shield },
  { href: "/governance/audit", label: "Audit Log", icon: ClipboardCheck },
  { href: "/governance/compliance", label: "SOC 2", icon: Shield },
  { href: "/governance/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/playground", label: "Playground", icon: Play },
];

export function Sidebar({
  user,
  sloHealth,
  tenantId,
}: {
  user: SessionUser;
  sloHealth: number;
  tenantId: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const tenant = getTenantById(tenantId);

  const handleUserSwitch = async (email: string) => {
    await switchUser(email);
    router.refresh();
  };

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Bot className="h-4 w-4 text-primary-foreground" />
        </div>
        <div>
          <p className="text-sm font-semibold text-sidebar-foreground">Agent Studio</p>
          <p className="text-[10px] text-muted-foreground truncate max-w-[140px]">
            {tenant?.name ?? "Enterprise"}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-sidebar-border p-4">
        <div className="rounded-lg bg-sidebar-accent/50 p-3">
          <p className="text-xs font-medium text-sidebar-foreground">Runtime SLOs</p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", sloHealth >= 75 ? "bg-emerald-500" : "bg-amber-500")} />
            <span className="text-xs text-muted-foreground">{sloHealth}% healthy</span>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Session (POC)</p>
          <Select value={user.email} onValueChange={handleUserSwitch}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEMO_USERS.map((u) => (
                <SelectItem key={u.email} value={u.email} className="text-xs">
                  {u.name} — {ROLE_LABELS[u.role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button
          type="button"
          onClick={() => ssoLogout()}
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between border-b border-border px-8 py-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    in_review: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    staging: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    production: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    deprecated: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400",
    pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    rejected: "bg-red-500/15 text-red-700 dark:text-red-400",
    pending_review: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    deployed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    rolled_back: "bg-red-500/15 text-red-700 dark:text-red-400",
    completed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    in_progress: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    planned: "bg-muted text-muted-foreground",
    at_risk: "bg-red-500/15 text-red-700 dark:text-red-400",
    healthy: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    warning: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    breach: "bg-red-500/15 text-red-700 dark:text-red-400",
    low: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    medium: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    high: "bg-red-500/15 text-red-700 dark:text-red-400",
    queued: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    running: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    rate_limited: "bg-red-500/15 text-red-700 dark:text-red-400",
    failed: "bg-red-500/15 text-red-700 dark:text-red-400",
    sev1: "bg-red-600/20 text-red-700 dark:text-red-400",
    sev2: "bg-orange-500/15 text-orange-700 dark:text-orange-400",
    sev3: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    sev4: "bg-muted text-muted-foreground",
    investigating: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
    mitigated: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    monitoring: "bg-purple-500/15 text-purple-700 dark:text-purple-400",
    resolved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  };

  const label = status.replace(/_/g, " ");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        styles[status] ?? "bg-muted text-muted-foreground"
      )}
    >
      {label}
    </span>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground">
      {items.map((item, i) => (
        <span key={item.label} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-foreground transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
