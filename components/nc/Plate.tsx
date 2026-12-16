import Image from "next/image";
import type { CSSProperties } from "react";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { cx } from "./cx";

export type PlateBackdrop = "stone" | "wedge" | "pale" | "white" | "bare";

/**
 * A dish on a round stage with a soft contact shadow (kit `.nc-plate`).
 * Uses the transparent cut-out when the media pipeline made one; otherwise the
 * original API photo, cropped to a circle, on the stone backdrop.
 *
 *   <Plate dish={dish} wedge="tomato" backdrop="wedge" sizes="(max-width:767px) 70vw, 420px" />
 *
 * `alt`: defaults to the dish title; pass alt="" when the title is printed next to it.
 */
export function Plate({
  dish,
  alt,
  wedge,
  backdrop = "stone",
  ring,
  fill,
  sizes = "(max-width: 767px) 70vw, 420px",
  preload,
  loading,
  className,
  style,
}: {
  dish: Pick<Dish, "title" | "cutout" | "photoUrl">;
  alt?: string;
  wedge?: Wedge;
  backdrop?: PlateBackdrop;
  /** Halo ring around the backdrop. */
  ring?: boolean;
  /** Image width inside the stage, e.g. "92%" (default 86%). */
  fill?: string;
  sizes?: string;
  /** Only for the hero LCP plate (emits <link rel=preload>, fetchpriority high). */
  preload?: boolean;
  /** Pass "eager" for decorative plates above the fold that should not pop in (no preload, not the LCP). */
  loading?: "eager" | "lazy";
  className?: string;
  style?: CSSProperties;
}) {
  const altText = alt ?? dish.title;
  const cls = cx(
    "nc-plate",
    wedge && `nc-w-${wedge}`,
    backdrop === "wedge" && "nc-plate--wedge",
    backdrop === "pale" && "nc-plate--pale",
    backdrop === "white" && "nc-plate--white",
    backdrop === "bare" && "nc-plate--bare",
    ring && "nc-plate--ring",
    className,
  );
  const st = { ...(fill ? { "--nc-plate-fill": fill } : null), ...style } as CSSProperties;

  if (dish.cutout) {
    return (
      <div className={cls} style={st}>
        <Image
          src={dish.cutout.src}
          width={dish.cutout.w}
          height={dish.cutout.h}
          alt={altText}
          sizes={sizes}
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          loading={preload ? undefined : loading}
        />
      </div>
    );
  }
  if (dish.photoUrl) {
    return (
      <div className={cx(cls, "nc-plate--photo")} style={st}>
        <Image
          src={dish.photoUrl}
          width={800}
          height={800}
          alt={altText}
          sizes={sizes}
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          loading={preload ? undefined : loading}
          className="nc-plate__photo"
        />
      </div>
    );
  }
  return <div className={cls} style={st} role={altText ? "img" : undefined} aria-label={altText || undefined} />;
}
