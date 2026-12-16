import type { CSSProperties, ReactNode } from "react";
import type { Wedge } from "@/lib/redesign/types";
import { cx } from "./cx";

export type PhRatio = "4x5" | "16x9" | "9x16" | "1x1" | "3x2" | "4x3" | "fill";

/**
 * Art-direction frame (kit `.nc-ph`) for media still to be shot/filmed.
 * Prefer real (dummy) media from lib/redesign/media.ts; use this only where
 * no asset exists. Always labelled with the concept asset code.
 *   <Placeholder ratio="4x5" variant="gradient" wedge="lagoon" code="I6" label="Head Nutritionist · portrait to shoot" />
 */
export function Placeholder({
  ratio = "4x5",
  variant = "gradient",
  img,
  wedge,
  code,
  label,
  video,
  light,
  labelTop,
  className,
  style,
  children,
}: {
  ratio?: PhRatio;
  variant?: "duotone" | "gradient" | "plain";
  /** Background image URL for the duotone variant. */
  img?: string;
  wedge?: Wedge;
  code?: string;
  label?: ReactNode;
  /** Adds the play glyph. */
  video?: boolean;
  light?: boolean;
  labelTop?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const st = { ...(img ? { "--nc-ph-img": `url(${img})` } : null), ...style } as CSSProperties;
  return (
    <figure
      className={cx(
        "nc-ph",
        `nc-ph--${ratio}`,
        variant === "duotone" && "nc-ph--duotone",
        variant === "gradient" && "nc-ph--gradient",
        wedge && `nc-w-${wedge}`,
        light && "nc-ph--light",
        className,
      )}
      style={st}
    >
      {children}
      {video ? <span className="nc-ph__play" aria-hidden="true" /> : null}
      {label || code ? (
        <figcaption className={cx("nc-ph__label", labelTop && "nc-ph__label--top")}>
          {code ? <b>{code}</b> : null}
          {label ? <span>{label}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
