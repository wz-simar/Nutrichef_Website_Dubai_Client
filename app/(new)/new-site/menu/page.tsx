import Link from "next/link";
import { ChefsPicks } from "@/components/menu-nc/ChefsPicks";
import { MenuBrowser } from "@/components/menu-nc/MenuBrowser";
import { MenuHero } from "@/components/menu-nc/MenuHero";
import { MenuJsonLd } from "@/components/menu-nc/MenuJsonLd";
import {
  CATEGORIES,
  CHEF_PICK_TITLES,
  MENU_LEAD_TITLES,
  recommendedOrder,
  toMenuDish,
  type CategoryTab,
} from "@/components/menu-nc/menu-data";
import { PlanCta } from "@/components/menu-nc/PlanCta";
import { findDishByTitle, getDishes } from "@/lib/redesign/menu";
import type { Dish } from "@/lib/redesign/types";

/** Menu data refreshes hourly (ISR); the page never fails if the API is down. */
export const revalidate = 3600;

function resolve(dishes: Dish[], titles: readonly string[]): Dish[] {
  const seen = new Set<string>();
  const out: Dish[] = [];
  for (const t of titles) {
    const d = findDishByTitle(dishes, t);
    if (d && !seen.has(d.id)) {
      seen.add(d.id);
      out.push(d);
    }
  }
  return out;
}

/**
 * /menu (screen 08). Server-rendered: every published dish, with kcal and
 * macros, is in the HTML. MenuBrowser is the only client island (filters,
 * sort, URL sync, load more); the hero, Chef's picks and plan CTA are static.
 */
export default async function MenuPage() {
  const dishes = await getDishes();

  const ordered = recommendedOrder(dishes, resolve(dishes, MENU_LEAD_TITLES));
  const picks = resolve(dishes, CHEF_PICK_TITLES);
  const orbit = resolve(dishes, ["Southwest Mexican Tuna Bowl", "Spicy Chili Salmon"]).filter((d) => d.cutout);
  const ctaDish = findDishByTitle(dishes, "Grilled Chimichurri Chicken") ?? ordered.find((d) => d.cutout);

  const tabs: CategoryTab[] = CATEGORIES.map((c) => {
    const inCat = dishes.filter((d) => d.category === c.key);
    const named = findDishByTitle(inCat, c.heroDish);
    const thumb = named ?? inCat.find((d) => d.cutout) ?? inCat[0] ?? null;
    return { ...c, thumb: thumb ? toMenuDish(thumb) : null, count: inCat.length };
  }).filter((t) => t.count > 0);

  const menuDishes = ordered.map(toMenuDish);

  return (
    <div data-nc-page="" className="nc nc-page">
      <MenuJsonLd dishes={menuDishes} />
      <MenuHero count={dishes.length} categories={tabs} orbit={orbit} />
      <MenuBrowser dishes={menuDishes} tabs={tabs} picks={<ChefsPicks dishes={picks} />} />
      <PlanCta dish={ctaDish} />
      <p className="nc-container" style={{ textAlign: "center", paddingBlock: "32px" }}>
        <Link href="/vegetarian-meal-plan-dubai" className="nc-link">
          Vegetarian meal plan in Dubai
        </Link>
      </p>
    </div>
  );
}
