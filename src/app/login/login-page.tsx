"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bot, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEMO_USERS, ROLE_LABELS } from "@/lib/auth/rbac";
import { DEMO_TENANTS } from "@/lib/tenancy/tenants";
import { ssoLogin } from "@/app/auth-actions";
import type { SsoProvider } from "@/lib/tenancy/tenants";

const SSO_PROVIDERS: { id: SsoProvider; name: string; description: string }[] = [
  { id: "okta", name: "Okta", description: "SAML 2.0 · SCIM provisioning" },
  { id: "azure-ad", name: "Microsoft Entra ID", description: "OIDC · Conditional Access" },
  { id: "google", name: "Google Workspace", description: "OIDC · Domain restricted" },
];

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "/";

  const [provider, setProvider] = useState<SsoProvider>("okta");
  const [email, setEmail] = useState(DEMO_USERS[0].email);
  const [tenantId, setTenantId] = useState(DEMO_TENANTS[0].id);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await ssoLogin({ email, tenantId, provider });
      router.push(from);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <Bot className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-semibold">Agent Studio</h1>
          <p className="text-sm text-muted-foreground">Enterprise sign-in</p>
        </div>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Single Sign-On</CardTitle>
          <CardDescription>
            Mock SAML/OIDC flow — production integrates with your corporate IdP
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Identity Provider</Label>
            <div className="grid gap-2">
              {SSO_PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProvider(p.id)}
                  className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                    provider === p.id ? "border-primary bg-primary/5" : "border-border hover:bg-accent/30"
                  }`}
                >
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Organization (tenant)</Label>
            <Select value={tenantId} onValueChange={setTenantId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEMO_TENANTS.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name} · {t.dataResidency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Demo user (maps from IdP groups → RBAC roles)</Label>
            <Select value={email} onValueChange={setEmail}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEMO_USERS.map((u) => (
                  <SelectItem key={u.email} value={u.email}>
                    {u.name} — {ROLE_LABELS[u.role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button className="w-full" onClick={handleLogin} disabled={loading}>
            {loading ? "Redirecting from IdP…" : `Continue with ${SSO_PROVIDERS.find((p) => p.id === provider)?.name}`}
          </Button>

          <p className="text-center text-[10px] text-muted-foreground">
            By signing in you agree to enterprise terms. Session is tenant-scoped and audited.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
