import type { Dish } from "@/lib/redesign/types";

/** Every homepage section receives the full published menu (fetched once in app/page.tsx). */
export interface HomeSectionProps {
  dishes: Dish[];
}
