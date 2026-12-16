import Image from "next/image";
import type { ReactNode } from "react";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { cx } from "./cx";

/**
 * Frosted label floating over imagery:
 *   <GlassChip dish={dish} wedge="tomato" meta="542 kcal · 50 g protein" />
 * or free-form: <GlassChip title="Fri 19 paused" meta="Added to the end of your plan" thumb={<PauseIcon/>} />
 */
export function GlassChip({
  dish,
  title,
  meta,
  thumb,
  wedge,
  dark,
  square,
  className,
}: {
  dish?: Pick<Dish, "title" | "cutout" | "photoUrl">;
  title?: ReactNode;
  meta?: ReactNode;
  /** Custom thumbnail content (icon); overrides the dish image. */
  thumb?: ReactNode;
  wedge?: Wedge;
  dark?: boolean;
  square?: boolean;
  className?: string;
}) {
  const img = dish?.cutout ?? (dish?.photoUrl ? { src: dish.photoUrl, w: 200, h: 200 } : null);
  const showThumb = thumb !== undefined || img;
  return (
    <div className={cx("nc-glass", wedge && `nc-w-${wedge}`, dark && "nc-glass--dark", square && "nc-glass--square", className)}>
      {showThumb ? (
        <span className="nc-glass__thumb">
          {thumb ?? (img ? <Image src={img.src} width={img.w} height={img.h} alt="" sizes="52px" /> : null)}
        </span>
      ) : null}
      <span className="nc-glass__text">
        <b>{title ?? dish?.title}</b>
        {meta ? <span>{meta}</span> : null}
      </span>
    </div>
  );
}
