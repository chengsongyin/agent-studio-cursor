import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { COMPANY_TOOLS } from "@/lib/tools/catalog";

export default function ToolsPage() {
  const categories = [...new Set(COMPANY_TOOLS.map((t) => t.category))];

  return (
    <StudioShell>
      <PageHeader
        title="Tool Catalog"
        description="Governed company actions available for agent configuration"
      />

      <div className="space-y-8 p-8">
        {categories.map((category) => (
          <div key={category}>
            <h2 className="mb-4 text-lg font-semibold">{category}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {COMPANY_TOOLS.filter((t) => t.category === category).map((tool) => (
                <Card key={tool.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{tool.name}</CardTitle>
                      <StatusBadge status={tool.riskLevel} />
                    </div>
                    <CardDescription>{tool.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {tool.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[10px]">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="rounded-md bg-muted/50 p-2 font-mono text-xs">
                      {Object.entries(tool.inputSchema).map(([k, v]) => (
                        <div key={k}>
                          <span className="text-muted-foreground">{k}:</span> {v}
                        </div>
                      ))}
                    </div>
                    {tool.requiresApproval && (
                      <p className="text-xs text-amber-600">Requires human approval before execution</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </StudioShell>
  );
}
