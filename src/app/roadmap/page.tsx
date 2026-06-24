import { StudioShell } from "@/components/studio-shell";
import { PageHeader, StatusBadge } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ENTERPRISE_ROADMAP, ENGINEERING_STANDARDS } from "@/lib/roadmap/milestones";

export default function RoadmapPage() {
  const byYear = ENTERPRISE_ROADMAP.reduce<Record<number, typeof ENTERPRISE_ROADMAP>>((acc, m) => {
    (acc[m.year] ??= []).push(m);
    return acc;
  }, {});

  return (
    <StudioShell>
      <PageHeader
        title="Enterprise Roadmap"
        description="Multi-quarter delivery plan with milestones, dependencies, and risk mitigation"
      />

      <div className="space-y-10 p-8">
        <section>
          <h2 className="mb-4 text-lg font-semibold">Engineering Operating Standards</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ENGINEERING_STANDARDS.map((std) => (
              <Card key={std.area}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{std.area}</CardTitle>
                    <StatusBadge status="completed" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">{std.standard}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {Object.entries(byYear).map(([year, milestones]) => (
          <section key={year}>
            <h2 className="mb-4 text-lg font-semibold">{year}</h2>
            <div className="space-y-4">
              {milestones.map((m) => (
                <Card key={m.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-muted px-2 py-0.5 text-xs font-mono">{m.quarter} {m.year}</span>
                      <StatusBadge status={m.status} />
                      <span className="text-xs text-muted-foreground">Owner: {m.owner}</span>
                    </div>
                    <CardTitle className="text-base">{m.title}</CardTitle>
                    <CardDescription>{m.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-4 lg:grid-cols-3">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Deliverables</p>
                      <ul className="space-y-1 text-sm">
                        {m.deliverables.map((d) => (
                          <li key={d} className="text-muted-foreground">• {d}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Dependencies</p>
                      {m.dependencies.length === 0 ? (
                        <p className="text-sm text-muted-foreground">None</p>
                      ) : (
                        <ul className="space-y-1 text-sm">
                          {m.dependencies.map((d) => (
                            <li key={d} className="font-mono text-xs text-muted-foreground">{d}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Risks</p>
                      <ul className="space-y-1 text-sm">
                        {m.risks.map((r) => (
                          <li key={r} className="text-amber-600 dark:text-amber-400">⚠ {r}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </StudioShell>
  );
}
