import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";

/**
 * CSS-only marquee. Children are rendered twice (the copy is aria-hidden and
 * inert) for a seamless loop; pauses on hover; static under reduced motion.
 *   <Marquee duration={30} gap={48}>{items}</Marquee>
 */
export function Marquee({
  duration = 40,
  gap = 48,
  reverse,
  flush,
  label,
  className,
  trackClassName,
  children,
}: {
  /** Seconds per loop. */
  duration?: number;
  /** Gap between items, px. */
  gap?: number;
  reverse?: boolean;
  /** No edge fade. */
  flush?: boolean;
  /** Optional region label. */
  label?: string;
  className?: string;
  trackClassName?: string;
  children: ReactNode;
}) {
  const style = { "--nc-marquee-dur": `${duration}s`, "--nc-marquee-gap": `${gap}px` } as CSSProperties;
  return (
    <div
      className={cx("nc-marquee", reverse && "nc-marquee--reverse", flush && "nc-marquee--flush", className)}
      style={style}
      aria-label={label}
      role={label ? "region" : undefined}
    >
      <div className={cx("nc-marquee__track", trackClassName)}>
        <div className="nc-marquee__set">{children}</div>
        <div className="nc-marquee__set" aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
