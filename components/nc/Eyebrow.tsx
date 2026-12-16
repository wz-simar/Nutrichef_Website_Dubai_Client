import type { ReactNode } from "react";
import { cx } from "./cx";

/** Small caps label with the leaf tick. */
export function Eyebrow({
  plain,
  as: Tag = "span",
  className,
  children,
}: {
  plain?: boolean;
  as?: "span" | "p" | "div";
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cx("nc-eyebrow", plain && "nc-eyebrow--plain", className)}>{children}</Tag>;
}
