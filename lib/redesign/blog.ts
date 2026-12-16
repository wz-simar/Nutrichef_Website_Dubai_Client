/**
 * Redesign-only presentation for the blog hub (/new-site/blogs): topic colours and the
 * stand-in photo for articles whose cover is the shared site photo. The article list
 * itself comes from lib/blogIndex.ts (shared with the live /blogs page and the sitemap).
 */
import type { BlogIndexEntry, BlogTopic } from "@/lib/blogIndex";
import { MEDIA, type ImgName, type VideoName } from "./media";
import type { Wedge } from "./types";

export const TOPIC_WEDGE: Record<BlogTopic, Wedge> = {
  "Compare & choose": "saffron",
  "Nutrition & weight loss": "herb",
  "Health conditions": "glp",
  "Family & kids": "tomato",
  Lifestyle: "lagoon",
  Franchise: "beet",
};

/** Redesign photo (or video poster) per article, only used when the post has no cover of its own. */
type PhotoRef = { img: ImgName } | { poster: VideoName };
const POST_PHOTO: Record<string, PhotoRef> = {
  "Meal-Plan-vs-Meal-Kit-Dubai": { img: "packaging" },
  "Healthy-Meal-Plan-Buyers-Guide-Dubai": { img: "delivery" },
  "Calorie-and-Macro-Calculator-Dubai": { poster: "week-macros-16x10" },
  "Why-Weight-Loss-Stalls-in-Dubai": { img: "gym-lunch" },
  "What-to-Eat-on-GLP1-Medication-Dubai": { img: "nutritionist" },
  "diabetic-meal-plans-dubai": { poster: "how-goal" },
  "kids-meal-plan-dubai": { img: "family-dinner" },
  "school-lunch-delivery-dubai": { poster: "reel-family" },
  "Meal-Plan-for-Couples-Dubai": { poster: "week-swap-16x10" },
  "Office-Meal-Delivery-Dubai": { img: "desk-lunch" },
  "ramadan-meal-delivery-dubai-uae": { poster: "chef-plating" },
  "franchise-opportunity-uae": { img: "kitchen" },
  "franchise-opportunity-saudi-arabia": { img: "chef-hands" },
};

const TOPIC_PHOTO: Record<BlogTopic, ImgName> = {
  "Compare & choose": "delivery",
  "Nutrition & weight loss": "gym-lunch",
  "Health conditions": "nutritionist",
  "Family & kids": "family-dinner",
  Lifestyle: "desk-lunch",
  Franchise: "kitchen",
};

export interface HubCardImage {
  src: string;
  alt: string;
}

/** Image for a hub card: the post's own cover, else a redesign photo for its topic. */
export function hubCardImage(post: BlogIndexEntry): HubCardImage {
  if (post.hasOwnCover && post.coverImage) return post.coverImage;
  const ref = POST_PHOTO[post.slug];
  if (ref && "poster" in ref) return { src: MEDIA.video[ref.poster].poster, alt: "" };
  return { src: MEDIA.img[ref?.img ?? TOPIC_PHOTO[post.topic]].src, alt: "" };
}
