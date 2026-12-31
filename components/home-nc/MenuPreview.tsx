import Link from "next/link";
import { Badge } from "@/components/nc/Badge";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { Eyebrow } from "@/components/nc/Eyebrow";
import { PlusIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { Plate } from "@/components/nc/Plate";
import { MenuCardMacros } from "@/components/menu-nc/MenuCardMacros";
import { dishHref } from "@/lib/redesign/dish-utils";
import {
  DEFAULT_COUNT_MOBILE,
  MENU_FILTERS,
  buildMenuPool,
  cardBadge,
  displayTitle,
  type MenuCardData,
} from "./MenuPreview.data";
import styles from "./MenuPreview.module.css";
import { MenuPreviewFilters } from "./MenuPreviewFilters";
import type { HomeSectionProps } from "./types";
import { NS } from "@/lib/redesign/routes";

function MenuCard({ card }: { card: MenuCardData }) {
  const { dish } = card;
  const badge = cardBadge(card);
  const name = displayTitle(dish.title);
  return (
    <li
      className={styles.item}
      data-f={card.filters.join(" ") || undefined}
      data-d={card.defaultIndex === null ? undefined : card.defaultIndex < DEFAULT_COUNT_MOBILE ? "early" : "late"}
    >
      <article className={cx("nc-menu-card", styles.card)}>
        <div className={cx("nc-menu-card__media", styles.media)}>
          <Plate
            dish={dish}
            alt=""
            className={styles.plate}
            fill={dish.cutout ? "98%" : "84%"}
            sizes="(max-width: 767px) 42vw, (max-width: 1023px) 40vw, 260px"
          />
          {badge ? (
            <div className={cx("nc-menu-card__tags", styles.tags)}>
              <Badge variant={badge.variant} className={badge.variant === "veg" ? undefined : styles.badgeSecondary}>
                {badge.label}
              </Badge>
            </div>
          ) : null}
          <span className={styles.open} aria-hidden="true">
            <PlusIcon />
          </span>
        </div>
        <div className="nc-menu-card__body">
          <h3 className={cx("nc-menu-card__title", styles.title)}>
            <Link href={dishHref(dish)} className={styles.link}>
              {name}
            </Link>
          </h3>
          <div className={cx("nc-menu-card__meta", styles.meta)}>
            <KcalPill kcal={dish.kcal} className={styles.kcal} />
            {dish.macrosKnown ? (
              <MenuCardMacros protein={dish.protein} carbs={dish.carbs} fat={dish.fat} className={styles.macros} />
            ) : null}
          </div>
        </div>
      </article>
    </li>
  );
}

/** §5 · This week's menu: real dishes, server-rendered, with a small client filter island. */
export function MenuPreview({ dishes }: HomeSectionProps) {
  const { cards, counts } = buildMenuPool(dishes);
  const total = dishes.length;
  const seeAll = total > 0 ? `See all ${total} dishes` : "See the full menu";

  return (
    <section id="menu" aria-labelledby="menu-title" className={cx("nc-section", styles.menu)}>
      <div className="nc-container">
        <header className={styles.head}>
          <div>
            <Eyebrow>This week&rsquo;s menu</Eyebrow>
            <h2 id="menu-title" className="nc-h2">
              Fresh from the pass, <em>every single morning.</em>
            </h2>
          </div>
          <div className={styles.aside}>
            <p className="nc-lead">
              Every dish shows its calories and macros up front, rounded and readable. Filter by how you eat, then
              open any dish to see what&rsquo;s inside.
            </p>
            <Button href={NS.menu} variant="secondary" arrow className={styles.headCta}>
              {seeAll}
            </Button>
          </div>
        </header>

        {cards.length === 0 ? (
          <p className="nc-lead">The menu is being refreshed. Please check back shortly, or browse the full menu.</p>
        ) : (
          <MenuPreviewFilters
            filters={MENU_FILTERS.map((f) => ({ ...f, count: counts[f.key] }))}
            barClassName={styles.bar}
            legendClassName={styles.legend}
            gridClassName={cx("nc-grid nc-grid-4", styles.grid)}
          >
            {cards.map((card) => (
              <MenuCard key={card.dish.id} card={card} />
            ))}
          </MenuPreviewFilters>
        )}

        <div className={styles.cta}>
          <Button href={NS.menu} size="lg" arrow>
            {seeAll}
          </Button>
          {total > 0 ? (
            <p>
              <span className={styles.num}>{total}</span> dishes on the live menu today · kcal and macros per portion,
              rounded
            </p>
          ) : null}
          <p>
            <Link href="/ramadan-meal-delivery-dubai-uae" className="nc-link">
              Ramadan meal plan in Dubai
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
