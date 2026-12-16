import { cx } from "@/components/nc/cx";
import s from "./MenuCardMacros.module.css";

const MACROS = [
  ["p", "protein"],
  ["c", "carbs"],
  ["f", "fat"],
] as const;

/**
 * Macro dots for the menu cards (home preview and /menu). Same look as the kit
 * `Macros` ("42g P"), but the "g" drops on narrow cards ("42P 9C 11F", as in
 * the /menu phone mockup) so the row never clips or wraps. The card must be a
 * size container named `nc-card` (see MenuCard.module.css / MenuPreview.module.css).
 * Screen readers hear "42 grams protein" in both layouts.
 */
export function MenuCardMacros({
  protein,
  carbs,
  fat,
  className,
}: {
  protein: number;
  carbs: number;
  fat: number;
  className?: string;
}) {
  const grams = { p: protein, c: carbs, f: fat };
  return (
    <ul className={cx("nc-macros", s.macros, className)}>
      {MACROS.map(([k, name]) => (
        <li key={k} className={`nc-macro nc-macro--${k}`}>
          <span className={s.value}>
            <b>
              {Math.round(grams[k])}
              <span className={s.unit} aria-hidden="true">
                g
              </span>
            </b>
            <span className={s.letter} aria-hidden="true">
              {k.toUpperCase()}
            </span>
          </span>
          <span className="nc-sr-only"> grams {name}</span>
        </li>
      ))}
    </ul>
  );
}
