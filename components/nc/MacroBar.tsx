import type { CSSProperties } from "react";
import { cx } from "./cx";

/**
 * Three-segment macro bar. p/c/f are relative weights (use % of kcal for plans).
 * `legend` prints "40% protein · 30% carbs · 30% fat" under the bar
 * (values shown as given, suffixed with `unit`).
 */
export function MacroBar({
  p,
  c,
  f,
  size = "md",
  legend,
  unit = "%",
  label,
  className,
}: {
  p: number;
  c: number;
  f: number;
  size?: "md" | "lg";
  legend?: boolean;
  unit?: string;
  /** Accessible description; defaults to the split. */
  label?: string;
  className?: string;
}) {
  const style = { "--nc-p": p, "--nc-c": c, "--nc-f": f } as CSSProperties;
  const desc = label ?? `Protein ${p}${unit}, carbs ${c}${unit}, fat ${f}${unit}`;
  return (
    <div className={className}>
      <div className={cx("nc-macro-bar", size === "lg" && "nc-macro-bar--lg")} style={style} role="img" aria-label={desc}>
        <span className="nc-p" />
        <span className="nc-c" />
        <span className="nc-f" />
      </div>
      {legend ? (
        <div className="nc-macro-legend" aria-hidden="true">
          <span className="nc-macro nc-macro--p">
            <b>
              {p}
              {unit}
            </b>{" "}
            protein
          </span>
          <span className="nc-macro nc-macro--c">
            <b>
              {c}
              {unit}
            </b>{" "}
            carbs
          </span>
          <span className="nc-macro nc-macro--f">
            <b>
              {f}
              {unit}
            </b>{" "}
            fat
          </span>
        </div>
      ) : null}
    </div>
  );
}
