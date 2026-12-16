import Link from "next/link";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { ArrowIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { Macros } from "@/components/nc/Macros";
import { Plate } from "@/components/nc/Plate";
import { SectionHead } from "@/components/nc/SectionHead";
import { dishHref } from "@/lib/redesign/dish-utils";
import type { Dish } from "@/lib/redesign/types";
import styles from "./DishPage.module.css";
import { NS } from "@/lib/redesign/routes";

/** "You may also like": the closest macro matches, as kit menu cards. */
export function DishSimilar({ similar, total }: { similar: Dish[]; total: number }) {
  if (!similar.length) return null;
  return (
    <section className="nc-section" aria-labelledby="dp-like-h">
      <div className="nc-container">
        <SectionHead
          layout="split"
          id="dp-like-h"
          eyebrow="You may also like"
          title={<>Similar macros, <em>new flavours.</em></>}
          action={
            <Button href={NS.menu} variant="secondary">
              See all {total > 0 ? `${total} ` : ""}dishes
            </Button>
          }
        />
        <ul className={cx("nc-grid nc-grid-4", styles.likeGrid)}>
          {similar.map((d) => (
            <li key={d.id} className="nc-menu-card">
              <div className="nc-menu-card__media">
                <Plate dish={d} alt="" backdrop="bare" sizes="(max-width: 767px) 70vw, 300px" />
                <div className="nc-menu-card__tags">
                  <span className={styles.match}>{d.macrosKnown ? `${d.protein}g protein` : `${d.kcal} kcal`}</span>
                </div>
                <div className="nc-menu-card__add" aria-hidden="true">
                  <span className={styles.likeGo}>
                    <ArrowIcon />
                  </span>
                </div>
              </div>
              <div className="nc-menu-card__body">
                <h3 className="nc-menu-card__title">
                  <Link href={dishHref(d)}>{d.title}</Link>
                </h3>
                <div className="nc-menu-card__meta">
                  <KcalPill kcal={d.kcal} />
                  {d.macrosKnown ? <Macros protein={d.protein} carbs={d.carbs} fat={d.fat} /> : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
