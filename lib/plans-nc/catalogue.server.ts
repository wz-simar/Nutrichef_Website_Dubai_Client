/**
 * Public programme catalogue for /plans (server components only: reads BACKEND_PROXY_TARGET).
 * Uses the public /menu/list?type=templates (the same list PlanPreviewModal reads without a
 * token), slimmed to id/title/goalType/dietType/kcal. Signed-in visitors still get the
 * authoritative /menu/plans in the browser. Never throws: [] when the API is down.
 */
import { cache } from "react";
import { toCatalogueTemplate } from "./goals";
import type { BackendPlan, CatalogueTemplate } from "./types";

function templatesUrl(): string | null {
  const proxy = process.env.BACKEND_PROXY_TARGET?.replace(/\/$/, "");
  if (proxy) return `${proxy}/api/v1/menu/list?type=templates`;
  const env = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
  if (env?.startsWith("http")) return `${env}/menu/list?type=templates`;
  return null;
}

export const getProgrammeCatalogue = cache(async (): Promise<CatalogueTemplate[]> => {
  const url = templatesUrl();
  if (!url) return [];
  const headers: Record<string, string> = {
    Accept: "application/json",
    "ngrok-skip-browser-warning": "69420",
  };
  const tenant = process.env.NEXT_PUBLIC_TENANT_ID;
  if (tenant) headers["X-Tenant-Id"] = tenant;
  try {
    const res = await fetch(url, { headers, next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { templates?: BackendPlan[] } };
    const list = Array.isArray(json.data?.templates) ? json.data.templates : [];
    return list
      .filter((t): t is BackendPlan => Boolean(t && typeof t._id === "string" && typeof t.title === "string"))
      .map(toCatalogueTemplate);
  } catch {
    return [];
  }
});
