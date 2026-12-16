import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { servingNoun } from "@/components/dish-nc/dish-data";
import { dishImageUrl } from "@/components/dish-nc/DishJsonLd";
import { DishPage } from "@/components/dish-nc/DishPage";
import { buildPageMetadata } from "@/lib/metadata";
import { isHighProtein, isLowCarb } from "@/lib/redesign/dish-utils";
import { getDishBySlug, getDishes } from "@/lib/redesign/menu";
import { ns } from "@/lib/redesign/routes";

/** Menu data refreshes hourly (ISR). New dishes render on first request. */
export const revalidate = 3600;
export const dynamicParams = true;

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const dishes = await getDishes();
  return dishes.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const dish = await getDishBySlug(slug);
  if (!dish) return { title: "Dish not found", robots: { index: false } };

  const noun = servingNoun(dish);
  const m = dish.macrosKnown;
  const title = m
    ? `${dish.title} — ${dish.kcal} kcal, ${dish.protein} g protein | NutriChef Dubai`
    : `${dish.title} — ${dish.kcal} kcal | NutriChef Dubai`;
  const description = m
    ? `${dish.title} by NutriChef: ${dish.kcal} kcal, ${dish.protein} g protein, ${dish.carbs} g carbs, ${dish.fat} g fat per ${noun}. Cooked fresh in Dubai and delivered before 10 AM.`
    : `${dish.title} by NutriChef: ${dish.kcal} kcal per ${noun}. Cooked fresh in Dubai and delivered before 10 AM.`;

  const keywords = [
    `${dish.title} calories`,
    `${dish.title} Dubai`,
    isHighProtein(dish) ? "high protein meals Dubai" : null,
    isLowCarb(dish) ? "low carb meals Dubai" : null,
    dish.isVegetarian ? "vegetarian meal delivery Dubai" : null,
    "healthy meal delivery Dubai",
  ].filter((k): k is string => Boolean(k));

  return buildPageMetadata({
    title,
    description,
    path: ns(`/menu/${dish.slug}`),
    keywords,
    ogImage: dishImageUrl(dish),
    absoluteTitle: true,
  });
}

export default async function DishRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const dishes = await getDishes();
  const dish = dishes.find((d) => d.slug === slug);
  if (!dish) notFound();
  return <DishPage dish={dish} dishes={dishes} />;
}
