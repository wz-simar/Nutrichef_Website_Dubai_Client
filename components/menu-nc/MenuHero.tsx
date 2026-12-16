import Link from "next/link";
import type { CSSProperties } from "react";
import { cx } from "@/components/nc/cx";
import { CheckIcon } from "@/components/nc/icons";
import { Plate } from "@/components/nc/Plate";
import { WedgeDial } from "@/components/nc/WedgeDial";
import type { Dish } from "@/lib/redesign/types";
import type { CategoryTab } from "./menu-data";
import s from "./MenuHero.module.css";
import { NS } from "@/lib/redesign/routes";

/** Cut-outs taller than wide (drinks) are sized by height so a glass reads like a bowl. */
function isTall(d: CategoryTab["thumb"]): boolean {
  return Boolean(d?.cutout && d.cutout.w / d.cutout.h < 0.85);
}

function plateStyle(c: CategoryTab): CSSProperties {
  const d = c.thumb;
  if (d?.cutout && isTall(d)) return { "--ar": (d.cutout.w / d.cutout.h).toFixed(3) } as CSSProperties;
  return { "--hero-fill": c.heroFill } as CSSProperties;
}

/**
 * Screen 08 · editorial hero: breadcrumbs, the page's only H1, the live dish
 * count, and five category plates that double as shortcuts into the filter bar.
 */
export function MenuHero({
  count,
  categories,
  orbit,
}: {
  count: number;
  categories: CategoryTab[];
  /** Two decorative plates riding the corner dial. */
  orbit: Dish[];
}) {
  const [orbA, orbB] = orbit;
  return (
    <section className={s.hero} aria-labelledby="menu-title">
      <div className={s.deco} aria-hidden="true">
        <WedgeDial className={s.dial} />
        <div className={s.ring} />
      </div>
      <div className={s.orbit} aria-hidden="true">
        {orbA ? (
          <div className={cx("nc-float", s.orb, s.orbA)}>
            <Plate dish={orbA} alt="" backdrop="bare" sizes="180px" loading="eager" />
          </div>
        ) : null}
        {orbB ? (
          <div className={cx("nc-float", s.orb, s.orbB)}>
            <Plate dish={orbB} alt="" backdrop="bare" sizes="110px" loading="eager" />
          </div>
        ) : null}
      </div>

      <div className="nc-container">
        <nav className={s.crumbs} aria-label="Breadcrumb">
          <ol>
            <li>
              <Link href={NS.home}>Home</Link>
            </li>
            <li>
              <span aria-current="page">Menu</span>
            </li>
          </ol>
        </nav>

        <div className={s.grid}>
          <div className={s.titleCol}>
            <span className="nc-eyebrow">The NutriChef menu · Dubai</span>
            <h1 id="menu-title" className={cx("nc-display", s.h1)}>
              This week&apos;s <em>menu.</em>
            </h1>
          </div>
          <div className={s.aside}>
            {count > 0 ? (
              <p className={s.count}>
                <span className={s.countN}>{count}</span>
                <span className={s.countL}>
                  dishes<span>on the live menu today</span>
                </span>
              </p>
            ) : null}
            <p className={s.lead}>
              Every dish shows its calories and macros per portion, rounded and up front. Filter by meal, goal or
              kcal, then build your plan around the ones you like.
            </p>
            <ul className={s.facts}>
              <li>
                <CheckIcon />
                Cooked fresh in Al Safa
              </li>
              <li>
                <CheckIcon />
                Delivered before 10 AM
              </li>
            </ul>
          </div>
        </div>

        {categories.length > 0 ? (
          <ul className={s.plates} aria-label="Browse by category">
            {categories.map((c) => (
              <li key={c.key}>
                <Link
                  href={`${NS.menu}?cat=${c.key}#browse`}
                  className={cx(s.plate, `nc-w-${c.wedge}`)}
                >
                  {c.thumb ? (
                    <div className={cx("nc-float", s.float)}>
                      <Plate
                        dish={c.thumb}
                        alt=""
                        backdrop="pale"
                        className={cx(isTall(c.thumb) && s.tall)}
                        style={plateStyle(c)}
                        sizes="(max-width: 767px) 120px, 200px"
                        loading="eager"
                      />
                    </div>
                  ) : null}
                  <span className={s.name}>
                    <i aria-hidden="true" />
                    {c.label}
                  </span>
                  {c.thumb ? (
                    <span className={s.dish}>
                      {c.thumb.title}
                      <b>{c.thumb.kcal} kcal</b>
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
