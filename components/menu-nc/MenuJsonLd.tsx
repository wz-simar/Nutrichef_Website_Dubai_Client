import { dishHref } from "@/lib/redesign/dish-utils";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";
import { CATEGORIES, type MenuDish } from "./menu-data";
import { nsUrl } from "@/lib/redesign/routes";

/** Escapes "<" so dish text can never close the script tag. */
function json(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** schema.org Menu (sections per category, real kcal/macros) + breadcrumbs. */
export function MenuJsonLd({ dishes }: { dishes: MenuDish[] }) {
  const url = nsUrl("/menu");
  const menu = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `${SITE_NAME} menu`,
    url,
    inLanguage: "en-AE",
    hasMenuSection: CATEGORIES.map((c) => ({
      "@type": "MenuSection",
      name: c.label,
      hasMenuItem: dishes
        .filter((d) => d.category === c.key)
        .map((d) => ({
          "@type": "MenuItem",
          name: d.title,
          url: `${SITE_URL}${dishHref(d)}`,
          nutrition: {
            "@type": "NutritionInformation",
            calories: `${d.kcal} calories`,
            ...(d.macrosKnown
              ? {
                  proteinContent: `${d.protein} g`,
                  carbohydrateContent: `${d.carbs} g`,
                  fatContent: `${d.fat} g`,
                }
              : {}),
          },
          ...(d.isVegetarian ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
        })),
    })).filter((sec) => sec.hasMenuItem.length > 0),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: nsUrl("/") },
      { "@type": "ListItem", position: 2, name: "Menu", item: url },
    ],
  };
  return (
    <>
      {dishes.length > 0 ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(menu) }} />
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(crumbs) }} />
    </>
  );
}
