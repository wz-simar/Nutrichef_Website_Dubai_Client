import Image from "next/image";
import type { Dish } from "@/lib/redesign/types";

/**
 * Small dish image: the transparent cut-out when there is one, otherwise the
 * API photo (with `photoClassName`, usually a circle crop). Decorative by default.
 */
export function DishImg({
  dish,
  sizes,
  alt = "",
  className,
  photoClassName,
}: {
  dish: Pick<Dish, "cutout" | "photoUrl">;
  sizes: string;
  alt?: string;
  className?: string;
  photoClassName?: string;
}) {
  if (dish.cutout) {
    return <Image src={dish.cutout.src} width={dish.cutout.w} height={dish.cutout.h} alt={alt} sizes={sizes} className={className} />;
  }
  if (dish.photoUrl) {
    return <Image src={dish.photoUrl} width={400} height={400} alt={alt} sizes={sizes} className={photoClassName ?? className} />;
  }
  return null;
}
