import type { ReactNode } from "react";
import { cx } from "./cx";

export type BadgeVariant = "default" | "gold" | "leaf" | "dark" | "veg";

/** Small uppercase label ("Chef's pick", "Veg"). */
export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "nc-badge",
        variant === "gold" && "nc-badge--gold",
        variant === "leaf" && "nc-badge--leaf",
        variant === "dark" && "nc-badge--dark",
        variant === "veg" && "nc-badge--leaf nc-badge--veg",
        className,
      )}
    >
      {children}
    </span>
  );
}
