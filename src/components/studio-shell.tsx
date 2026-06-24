import { Sidebar } from "@/components/layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { hydrateSessionFromCookies } from "@/lib/auth/hydrate";
import { getSession, getTenantId } from "@/lib/auth/rbac";
import { store } from "@/lib/store";

export async function StudioShell({ children }: { children: React.ReactNode }) {
  await hydrateSessionFromCookies();
  const user = getSession();
  const sloHealth = store.getStats().sloHealth;

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar user={user} sloHealth={sloHealth} tenantId={getTenantId()} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <Toaster />
    </TooltipProvider>
  );
}
