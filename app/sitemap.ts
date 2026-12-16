import type { MetadataRoute } from "next";
import { getAllBlogPosts } from "@/lib/blog/registry";
import { latestBlogDate } from "@/lib/blogIndex";
import { fetchMealPlanTemplateIds } from "@/lib/fetchMealPlanTemplateIds";
import { SITE_URL } from "@/lib/site-config";

export const revalidate = 3600;

const staticRoutes = [
  { path: "", priority: 1, changeFrequency: "weekly" as const },
  { path: "/menu", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/plans", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/subscribe", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/uae", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/saudi-arabia", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/qatar", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/kuwait", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/why-us", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/faq", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/contact-us", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/healthy-meal-delivery-dubai", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/best-healthy-meal-subscription-dubai", priority: 0.9, changeFrequency: "weekly" as const },

  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/terms-and-conditions", priority: 0.3, changeFrequency: "yearly" as const },

  { path: "/healthy-food-delivery-dubai", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/best-alternative-to-kcal-dubai", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/ramadan-meal-delivery-dubai-uae", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/vegetarian-meal-plan-dubai", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/franchise-opportunity-uae", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/franchise-opportunity-saudi-arabia", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/diabetic-meal-plans-dubai", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/kids-meal-plan-dubai", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/school-lunch-delivery-dubai", priority: 0.9, changeFrequency: "weekly" as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticEntries = staticRoutes.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));

  const blogIndexEntry = {
    url: `${SITE_URL}/blogs`,
    lastModified: latestBlogDate(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  };

  const blogEntries = getAllBlogPosts().map((post) => ({
    url: `${SITE_URL}/blogs/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const templateIds = await fetchMealPlanTemplateIds();
  const mealPlanEntries = templateIds.map((id) => ({
    url: `${SITE_URL}/meal-plans/${id}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [...staticEntries, blogIndexEntry, ...blogEntries, ...mealPlanEntries];
}
