/**
 * Home metadata for the redesigned site. Same title as the live site; the description
 * quotes the redesign's "from" price (lib/redesign/pricing.ts) and the live dish count
 * ("100+ chef-cooked dishes"). Kept apart from lib/site-config.ts HOME_META so the live
 * site's metadata is untouched while the redesign is staged under /new-site.
 */
import { HOME_META } from "@/lib/site-config";
import { NC_STARTING_PRICE_PER_MEAL_AED } from "./pricing";

export const NC_HOME_META = {
  title: HOME_META.title,
  description: `Chef-crafted, nutritionist-signed meal plans delivered to your villa, penthouse, or office across Dubai, Abu Dhabi & Sharjah before 10 AM. 100+ chef-cooked dishes, macros engineered to your goals, pause up to 10 days. From AED ${NC_STARTING_PRICE_PER_MEAL_AED}/meal. Expanding to KSA, Qatar & Kuwait.`,
} as const;
