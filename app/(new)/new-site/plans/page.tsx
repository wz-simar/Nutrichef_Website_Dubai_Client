import { PlanBuilder } from "@/components/plans-nc/PlanBuilder";
import { getProgrammeCatalogue } from "@/lib/plans-nc/catalogue.server";
import { buildPlanDishData } from "@/lib/plans-nc/day";
import { getDishes } from "@/lib/redesign/menu";
import { nsUrl } from "@/lib/redesign/routes";

/** Dishes and the public programme list refresh hourly (ISR); the page never fails if the API is down. */
export const revalidate = 3600;

/** Escapes "<" so text can never close the script tag. */
function json(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * /plans (screen 07). Server wrapper: real dishes for the day preview and "Swap any dish"
 * (server-rendered for SEO) + the public programme list. The builder itself is the client
 * component; it needs no login until checkout.
 */
export default async function PlansPage() {
  const [dishes, catalogue] = await Promise.all([getDishes(), getProgrammeCatalogue()]);
  const dishData = buildPlanDishData(dishes);
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: nsUrl("/") },
      { "@type": "ListItem", position: 2, name: "Plans", item: nsUrl("/plans") },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(crumbs) }} />
      <PlanBuilder catalogue={catalogue} dishData={dishData} />
    </>
  );
}
