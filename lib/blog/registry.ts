import type { BlogPost } from "@/lib/blog/types";
import { calorieAndMacroCalculatorDubai } from "@/content/blogs/calorie-and-macro-calculator-dubai";
import { dietFoodDeliveryDubai } from "@/content/blogs/diet-food-delivery-dubai";
import { healthyMealPlanBuyersGuideDubai } from "@/content/blogs/healthy-meal-plan-buyers-guide-dubai";
import { mealPlanForCouplesDubai } from "@/content/blogs/meal-plan-for-couples-dubai";
import { mealPlanVsMealKitDubai } from "@/content/blogs/meal-plan-vs-meal-kit-dubai";
import { officeMealDeliveryDubai } from "@/content/blogs/office-meal-delivery-dubai";
import { top5HealthyMealDeliveryServicesInDubai } from "@/content/blogs/top-5-healthy-meal-delivery-services-in-dubai";
import { whatToEatOnGlp1MedicationDubai } from "@/content/blogs/what-to-eat-on-glp1-medication-dubai";
import { whyWeightLossStallsInDubai } from "@/content/blogs/why-weight-loss-stalls-in-dubai";

/** Central registry — add every published blog post here. */
export const BLOG_REGISTRY: Record<string, BlogPost> = {
  [top5HealthyMealDeliveryServicesInDubai.slug]: top5HealthyMealDeliveryServicesInDubai,
  [dietFoodDeliveryDubai.slug]: dietFoodDeliveryDubai,
  [officeMealDeliveryDubai.slug]: officeMealDeliveryDubai,
  [healthyMealPlanBuyersGuideDubai.slug]: healthyMealPlanBuyersGuideDubai,
  [whatToEatOnGlp1MedicationDubai.slug]: whatToEatOnGlp1MedicationDubai,
  [calorieAndMacroCalculatorDubai.slug]: calorieAndMacroCalculatorDubai,
  [mealPlanForCouplesDubai.slug]: mealPlanForCouplesDubai,
  [whyWeightLossStallsInDubai.slug]: whyWeightLossStallsInDubai,
  [mealPlanVsMealKitDubai.slug]: mealPlanVsMealKitDubai,
};

export const BLOG_SLUGS = Object.keys(BLOG_REGISTRY);

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_REGISTRY[slug];
}

export function getAllBlogPosts(): BlogPost[] {
  return Object.values(BLOG_REGISTRY);
}
