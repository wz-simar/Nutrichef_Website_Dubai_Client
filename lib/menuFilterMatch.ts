import type { MenuItem } from "@/app/(site)/menu/data";
import { derivePlanFilterIdFromMacros } from "@/lib/planFromMacros";

export function menuItemMatchesFilter(item: MenuItem, filterId: string): boolean {
  if (filterId === "all") return true;
  if (filterId === "vegetarian") return item.tags?.includes("vegetarian") ?? false;
  const plan =
    item.planFilterId ??
    derivePlanFilterIdFromMacros({
      calories: item.calories,
      protein: item.macros.protein,
      carbs: item.macros.carbs,
      fat: item.macros.fat,
    });
  return plan === filterId;
}
