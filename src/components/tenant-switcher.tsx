"use client";

import { useRouter } from "next/navigation";
import { Building2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEMO_TENANTS } from "@/lib/tenancy/tenants";
import { switchTenant } from "@/app/auth-actions";
import type { Tenant } from "@/lib/tenancy/tenants";

export function TenantSwitcher({ currentTenantId, currentTenant }: { currentTenantId: string; currentTenant: Tenant }) {
  const router = useRouter();

  const handleChange = async (tenantId: string) => {
    await switchTenant(tenantId);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
      <Building2 className="h-4 w-4 text-muted-foreground" />
      <div className="hidden sm:block">
        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Tenant</p>
        <p className="text-sm font-medium leading-tight">{currentTenant.name}</p>
      </div>
      <Select value={currentTenantId} onValueChange={handleChange}>
        <SelectTrigger className="h-8 w-[180px] border-0 bg-transparent shadow-none">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DEMO_TENANTS.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              <span className="font-medium">{t.name}</span>
              <span className="ml-1 text-muted-foreground">· {t.region}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
