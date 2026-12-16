import { cx } from "./cx";

/** "<b>542</b> kcal" pill. kcal is rounded here as a safety net. */
export function KcalPill({
  kcal,
  dark,
  size = "md",
  className,
}: {
  kcal: number;
  dark?: boolean;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <span className={cx("nc-kcal", dark && "nc-kcal--dark", size === "lg" && "nc-kcal--lg", className)}>
      <b>{Math.round(kcal)}</b> kcal
    </span>
  );
}
