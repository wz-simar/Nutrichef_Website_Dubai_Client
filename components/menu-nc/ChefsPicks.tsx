import Image from "next/image";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { KcalPill } from "@/components/nc/KcalPill";
import { Macros } from "@/components/nc/Macros";
import { Plate } from "@/components/nc/Plate";
import { dishHref } from "@/lib/redesign/dish-utils";
import type { Dish } from "@/lib/redesign/types";
import s from "./ChefsPicks.module.css";
import { CHEF_PICK_CAPTIONS } from "./menu-data";
import { ScrollDots } from "./ScrollDots";

/** Framing for the original slate photos (screen 08). */
const OBJECT_POSITION = ["30% 55%", "66% 60%", "70% 55%"];

/** First sentence-ish of the ingredient line, so the card stays a caption. */
function caption(text: string): string {
  const first = text.split(/(?<=[.!?])\s|\s—\s/)[0]?.trim() ?? "";
  return first.length > 120 ? `${first.slice(0, 117).replace(/[\s,]+\S*$/, "")}…` : first;
}

/**
 * The one editorial-dark moment on /menu: three dishes on their original
 * photos with a warm grade. Server-rendered; on tablet/phone it becomes a
 * swipe row.
 */
export function ChefsPicks({ dishes }: { dishes: Dish[] }) {
  if (dishes.length === 0) return null;
  return (
    <section className={s.picks} aria-labelledby="picks-title">
      <div className={s.inner}>
        <div className={cx("nc-section-head nc-section-head--split", s.head)}>
          <div className="nc-stack">
            <span className="nc-eyebrow">Chef&apos;s picks · this week</span>
            <h2 id="picks-title" className="nc-h2">
              Three plates our kitchen <em>is proudest of.</em>
            </h2>
          </div>
          <p className="nc-lead">
            Picked by the NutriChef kitchen team, plated the same way every morning, with the numbers printed right on
            the label.
          </p>
        </div>

        <div className={s.grid} id="picks-row">
          {dishes.map((d, i) => {
            const desc = CHEF_PICK_CAPTIONS[d.title] ?? (d.description ? caption(d.description) : "");
            return (
              <article key={d.id} className={cx(s.pick, i === 0 && s.feature)}>
                <figure className={s.stage}>
                  {d.photoUrl ? (
                    <Image
                      src={d.photoUrl}
                      alt=""
                      fill
                      sizes={i === 0 ? "(max-width: 1023px) 80vw, 640px" : "(max-width: 1023px) 80vw, 320px"}
                      className={s.img}
                      style={{ objectPosition: OBJECT_POSITION[i] }}
                    />
                  ) : (
                    <Plate dish={d} alt="" backdrop="bare" className={s.plate} sizes="320px" />
                  )}
                  <span className={s.no} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </figure>
                <div className={s.text}>
                  <h3 className={s.title}>{d.title}</h3>
                  {desc ? <p className={s.desc}>{desc}</p> : null}
                </div>
                <div className={s.foot}>
                  <div className={s.meta}>
                    <KcalPill kcal={d.kcal} className={s.kcal} />
                    {d.macrosKnown ? <Macros protein={d.protein} carbs={d.carbs} fat={d.fat} className={s.macros} /> : null}
                  </div>
                  <Button href={dishHref(d)} variant="secondary" size="sm" onDark aria-label={`View ${d.title}`}>
                    View
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
        <ScrollDots targetId="picks-row" count={dishes.length} className={s.dots} activeClassName={s.dotOn} />
      </div>
    </section>
  );
}
