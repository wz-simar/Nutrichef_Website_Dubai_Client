import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/metadata";
import { getDishes } from "@/lib/redesign/menu";
import { ns } from "@/lib/redesign/routes";

/** Title and description quote the live dish count (cached with the page, hourly). */
export async function generateMetadata(): Promise<Metadata> {
  const count = (await getDishes()).length;
  const dishes = count > 0 ? `${count} healthy dishes` : "Healthy dishes";
  return buildPageMetadata({
    title: `Menu · ${dishes} with calories & macros | NutriChef Dubai`,
    description: `The full NutriChef menu: ${
      count > 0 ? `${count} chef-cooked dishes` : "chef-cooked dishes"
    } with calories and macros per portion. Filter by breakfast, mains, sides, desserts and drinks, by goal or by kcal. Cooked fresh in Dubai and delivered across Dubai, Abu Dhabi, Sharjah & Ajman.`,
    path: ns("/menu"),
    keywords: [
      "healthy menu Dubai",
      "weekly meal menu UAE",
      "high protein meals Dubai",
      "keto meals Dubai menu",
    ],
  });
}

export default function MenuLayout({ children }: { children: React.ReactNode }) {
  return children;
}
