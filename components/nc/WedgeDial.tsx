import type { CSSProperties, ReactNode } from "react";
import type { Wedge } from "@/lib/redesign/types";
import { cx } from "./cx";

const DEFAULT_WEDGES: Wedge[] = ["saffron", "herb", "tomato", "beet", "lagoon"];

const wedgeVar = (w: Wedge) => (w === "forest" ? "var(--nc-forest-600)" : `var(--nc-${w})`);

/**
 * Conic colour dial (kit `.nc-dial`): N equal wedges with hairline gaps.
 * Pure CSS, server-renderable, decorative (aria-hidden).
 *   <WedgeDial size="min(64vw, 820px)" rotate={-72 * active} />
 * Rotation animates via CSS transition on `transform`; pass `spin` for the slow idle spin.
 */
export function WedgeDial({
  wedges = DEFAULT_WEDGES,
  size,
  rotate = 0,
  from = -36,
  gapDeg = 1.2,
  gapColor,
  spin,
  className,
  style,
  children,
}: {
  wedges?: Wedge[];
  /** Any CSS length (width; height follows via aspect-ratio). */
  size?: string;
  /** Extra rotation in degrees. */
  rotate?: number;
  /** Start angle of the first wedge (kit: -36deg, so wedge 1 is centred at 0). */
  from?: number;
  gapDeg?: number;
  /** Colour of the hairline gaps (default cream-50). */
  gapColor?: string;
  spin?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const step = 360 / wedges.length;
  const gap = gapColor ?? "var(--nc-cream-50)";
  const stops = wedges
    .map((w, i) => {
      const end = step * (i + 1);
      return `${wedgeVar(w)} 0 ${end - gapDeg}deg, ${gap} 0 ${end}deg`;
    })
    .join(", ");
  const st: CSSProperties = {
    background: `conic-gradient(from ${from}deg, ${stops})`,
    width: size,
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
    transition: "transform var(--nc-dur-3) var(--nc-ease-out)",
    ...style,
  };
  return (
    <div className={cx("nc-dial", spin && "nc-dial--spin", className)} style={st} aria-hidden="true">
      {children}
    </div>
  );
}
