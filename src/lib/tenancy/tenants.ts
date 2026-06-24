export type SsoProvider = "okta" | "azure-ad" | "google";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  region: string;
  dataResidency: string;
  plan: "enterprise" | "business";
}

export const DEMO_TENANTS: Tenant[] = [
  {
    id: "tenant-acme",
    name: "Acme Corporation",
    slug: "acme",
    region: "us-east-1",
    dataResidency: "United States",
    plan: "enterprise",
  },
  {
    id: "tenant-globex",
    name: "Globex Inc",
    slug: "globex",
    region: "eu-west-1",
    dataResidency: "European Union",
    plan: "enterprise",
  },
  {
    id: "tenant-initech",
    name: "Initech",
    slug: "initech",
    region: "us-west-2",
    dataResidency: "United States",
    plan: "business",
  },
];

export function getTenantById(id: string): Tenant | undefined {
  return DEMO_TENANTS.find((t) => t.id === id);
}
