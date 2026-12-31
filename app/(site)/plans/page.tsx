import { getProgrammeCatalogue } from "@/lib/plans-nc/catalogue.server";
import PlansClient from "./PlansClient";

/** The public programme list (with calories) refreshes hourly; the page never fails if the API is down. */
export const revalidate = 3600;

/** Anyone can see programmes, calories and prices; sign-in happens only at payment. */
export default async function PlansPage() {
  const catalogue = await getProgrammeCatalogue();
  return <PlansClient catalogue={catalogue} />;
}
