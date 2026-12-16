import { isHighProtein, isLowCarb } from "@/lib/redesign/dish-utils";
import type { Dish } from "@/lib/redesign/types";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";
import type { ParsedIngredients } from "./dish-data";
import { SCHEMA_CATEGORY } from "./dish-data";
import { nsUrl } from "@/lib/redesign/routes";

/** Absolute image URL for schema / Open Graph: cut-out first, then the API photo. */
export function dishImageUrl(dish: Pick<Dish, "cutout" | "photoUrl">): string | undefined {
  if (dish.cutout) return `${SITE_URL}${dish.cutout.src}`;
  return dish.photoUrl ?? undefined;
}

/** Recipe + NutritionInformation + BreadcrumbList (server-rendered JSON-LD, data only). */
export function DishJsonLd({
  dish,
  noun,
  crumb,
  ingredients,
}: {
  dish: Dish;
  noun: string;
  crumb: { name: string; href: string };
  ingredients: ParsedIngredients | null;
}) {
  const url = nsUrl(`/menu/${dish.slug}`);
  const image = dishImageUrl(dish);
  const keywords = [
    isHighProtein(dish) && "high protein",
    isLowCarb(dish) && "low carb",
    dish.isVegetarian && "vegetarian",
    `${dish.title.toLowerCase()} calories`,
    "Dubai meal delivery",
  ].filter(Boolean);

  const nutrition: Record<string, string> = {
    "@type": "NutritionInformation",
    servingSize: `1 ${noun}`,
    calories: `${dish.kcal} kcal`,
  };
  if (dish.macrosKnown) {
    nutrition.proteinContent = `${dish.protein} g`;
    nutrition.carbohydrateContent = `${dish.carbs} g`;
    nutrition.fatContent = `${dish.fat} g`;
  }

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Recipe",
        "@id": `${url}#recipe`,
        name: dish.title,
        url,
        ...(image ? { image: [image] } : {}),
        ...(dish.description ? { description: dish.description } : {}),
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        recipeCategory: SCHEMA_CATEGORY[dish.category],
        recipeYield: `1 ${noun}`,
        keywords: keywords.join(", "),
        ...(ingredients ? { recipeIngredient: ingredients.items } : {}),
        ...(dish.isVegetarian ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
        nutrition,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Menu", item: nsUrl("/menu") },
          { "@type": "ListItem", position: 2, name: crumb.name, item: `${SITE_URL}${crumb.href}` },
          { "@type": "ListItem", position: 3, name: dish.title, item: url },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // JSON only; "<" is escaped so the payload cannot close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
