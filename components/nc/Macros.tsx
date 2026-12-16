import { cx } from "./cx";

const NAMES = { p: "protein", c: "carbs", f: "fat" } as const;

function Label({ k, short }: { k: keyof typeof NAMES; short: boolean }) {
  if (!short) return <>{NAMES[k]}</>;
  return (
    <>
      <span aria-hidden="true">{k.toUpperCase()}</span>
      <span className="nc-sr-only">{NAMES[k]}</span>
    </>
  );
}

/**
 * Macro dots: protein = gold, carbs = leaf, fat = stone.
 * labels="short" → "42g P" (screen readers hear "protein"); "long" → "42g protein".
 */
export function Macros({
  protein,
  carbs,
  fat,
  labels = "short",
  className,
}: {
  protein: number;
  carbs: number;
  fat: number;
  labels?: "short" | "long";
  className?: string;
}) {
  const short = labels === "short";
  return (
    <ul className={cx("nc-macros", className)}>
      <li className="nc-macro nc-macro--p">
        <b>{Math.round(protein)}g</b> <Label k="p" short={short} />
      </li>
      <li className="nc-macro nc-macro--c">
        <b>{Math.round(carbs)}g</b> <Label k="c" short={short} />
      </li>
      <li className="nc-macro nc-macro--f">
        <b>{Math.round(fat)}g</b> <Label k="f" short={short} />
      </li>
    </ul>
  );
}
