/**
 * Every published NutriChef article, for the blog index pages and the sitemap.
 *
 * Two kinds of article exist, both written as `BlogPost` content in content/blogs:
 *  - posts in lib/blog/registry.ts, served by app/(site)/blogs/[slug] at /blogs/<slug>;
 *  - long-form guides that have their own root route (app/(site)/<slug>/page.tsx renders
 *    the same BlogPostHero / BlogPostLayout), e.g. /diabetic-meal-plans-dubai.
 *
 * Used by app/(site)/blogs (live index), app/(new)/new-site/blogs (redesign hub) and
 * app/sitemap.ts, so the three always list the same articles. Pure data: no React.
 *
 * Adding a post: add it to lib/blog/registry.ts (it is picked up here automatically) and
 * give it a topic in POST_TOPICS below. A guide with its own root route goes in
 * STANDALONE_ARTICLES.
 */
import type { BlogPost } from "@/lib/blog/types";
import { getAllBlogPosts } from "@/lib/blog/registry";
import { bestAlternativeToKcalDubai } from "@/content/blogs/best-alternative-to-kcal-dubai";
import { diabeticMealPlansDubai } from "@/content/blogs/diabetic-meal-plans-dubai";
import { franchiseOpportunitySaudiArabia } from "@/content/blogs/franchise-opportunity-saudi-arabia";
import { franchiseOpportunityUae } from "@/content/blogs/franchise-opportunity-uae";
import { kidsMealPlanDubai } from "@/content/blogs/kids-meal-plan-dubai";
import { ramadanMealDeliveryDubaiUae } from "@/content/blogs/ramadan-meal-delivery-dubai-uae";
import { schoolLunchDeliveryDubai } from "@/content/blogs/school-lunch-delivery-dubai";

/** Guides served at their own root URL (`/${post.slug}`) instead of /blogs/<slug>. */
const STANDALONE_ARTICLES: readonly BlogPost[] = [
  bestAlternativeToKcalDubai,
  ramadanMealDeliveryDubaiUae,
  franchiseOpportunityUae,
  franchiseOpportunitySaudiArabia,
  diabeticMealPlansDubai,
  kidsMealPlanDubai,
  schoolLunchDeliveryDubai,
];

/** Reader-facing topics (the `category` field is "Guides" for almost every post). */
export const BLOG_TOPICS = [
  "Compare & choose",
  "Nutrition & weight loss",
  "Health conditions",
  "Family & kids",
  "Lifestyle",
  "Franchise",
] as const;
export type BlogTopic = (typeof BLOG_TOPICS)[number];

const POST_TOPICS: Record<string, BlogTopic> = {
  "Top-5-Healthy-Meal-Delivery-Services-in-Dubai": "Compare & choose",
  "best-alternative-to-kcal-dubai": "Compare & choose",
  "Meal-Plan-vs-Meal-Kit-Dubai": "Compare & choose",
  "Healthy-Meal-Plan-Buyers-Guide-Dubai": "Compare & choose",
  "Calorie-and-Macro-Calculator-Dubai": "Nutrition & weight loss",
  "Why-Weight-Loss-Stalls-in-Dubai": "Nutrition & weight loss",
  "Diet-Food-Delivery-Dubai": "Nutrition & weight loss",
  "What-to-Eat-on-GLP1-Medication-Dubai": "Health conditions",
  "diabetic-meal-plans-dubai": "Health conditions",
  "kids-meal-plan-dubai": "Family & kids",
  "school-lunch-delivery-dubai": "Family & kids",
  "Meal-Plan-for-Couples-Dubai": "Lifestyle",
  "Office-Meal-Delivery-Dubai": "Lifestyle",
  "ramadan-meal-delivery-dubai-uae": "Lifestyle",
  "franchise-opportunity-uae": "Franchise",
  "franchise-opportunity-saudi-arabia": "Franchise",
};

function topicFor(post: BlogPost): BlogTopic {
  const mapped = POST_TOPICS[post.slug];
  if (mapped) return mapped;
  if (post.category === "Franchise") return "Franchise";
  if (post.category === "Corporate") return "Lifestyle";
  return "Compare & choose";
}

/** The shared site photo several posts use as a placeholder cover. */
const GENERIC_COVER = "/HeroSection.jpeg";

/** One article as listed on an index page (no body blocks, safe to pass to client components). */
export interface BlogIndexEntry {
  slug: string;
  /** Root-relative URL of the article. */
  href: string;
  /** True for /blogs/<slug> posts (listed in the sitemap's blog section). */
  isBlogRoute: boolean;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  readTimeMinutes: number;
  category: string;
  topic: BlogTopic;
  authorName: string;
  /** The post's cover image (may be the shared generic photo). */
  coverImage?: { src: string; alt: string };
  /** False when the cover is the shared generic photo, so index cards can show an artwork instead. */
  hasOwnCover: boolean;
}

function toEntry(post: BlogPost, isBlogRoute: boolean): BlogIndexEntry {
  return {
    slug: post.slug,
    href: isBlogRoute ? `/blogs/${post.slug}` : `/${post.slug}`,
    isBlogRoute,
    title: post.title,
    // Cards keep the line shown under the H1.
    description: post.intro ?? post.description,
    publishedAt: post.publishedAt,
    ...(post.updatedAt ? { updatedAt: post.updatedAt } : {}),
    readTimeMinutes: post.readTimeMinutes,
    category: post.category,
    topic: topicFor(post),
    authorName: post.author.name,
    ...(post.coverImage ? { coverImage: { src: post.coverImage.src, alt: post.coverImage.alt } } : {}),
    hasOwnCover: Boolean(post.coverImage && post.coverImage.src !== GENERIC_COVER),
  };
}

/** Newest first; ties keep a stable order by title. */
function byNewest(a: BlogIndexEntry, b: BlogIndexEntry): number {
  if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1;
  return a.title.localeCompare(b.title);
}

/** Every published article, newest first. */
export const BLOG_INDEX: readonly BlogIndexEntry[] = [
  ...getAllBlogPosts().map((p) => toEntry(p, true)),
  ...STANDALONE_ARTICLES.map((p) => toEntry(p, false)),
].sort(byNewest);

/** Topics that have at least one article, in BLOG_TOPICS order, with counts. */
export function blogTopicCounts(entries: readonly BlogIndexEntry[] = BLOG_INDEX): { topic: BlogTopic; count: number }[] {
  return BLOG_TOPICS.map((topic) => ({ topic, count: entries.filter((e) => e.topic === topic).length })).filter(
    (t) => t.count > 0,
  );
}

/** Most recent publish/update date across all articles (sitemap lastmod for /blogs). */
export function latestBlogDate(entries: readonly BlogIndexEntry[] = BLOG_INDEX): Date {
  const latest = entries.reduce((max, e) => {
    const d = e.updatedAt ?? e.publishedAt;
    return d > max ? d : max;
  }, "");
  return latest ? new Date(latest) : new Date();
}

/** URL-safe id for a topic ("Compare & choose" → "compare-choose"). */
export function topicId(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
