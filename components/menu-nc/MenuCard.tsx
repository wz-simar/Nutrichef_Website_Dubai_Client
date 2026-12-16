import Link from "next/link";
import { Badge } from "@/components/nc/Badge";
import { cx } from "@/components/nc/cx";
import { ArrowIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { Plate } from "@/components/nc/Plate";
import { dishHref } from "@/lib/redesign/dish-utils";
import { CATEGORY_LABEL, cardBadge, type MenuDish } from "./menu-data";
import s from "./MenuCard.module.css";
import { MenuCardMacros } from "./MenuCardMacros";

/**
 * Uniform stone menu card (kit `.nc-menu-card`). The dish title is the one
 * link; it stretches over the whole card. Server-safe; also rendered by the
 * client filter island.
 */
export function MenuCard({ dish, hidden }: { dish: MenuDish; hidden?: boolean }) {
  const badge = cardBadge(dish);
  return (
    <article className={cx("nc-menu-card", s.card)} data-cat={dish.category} hidden={hidden}>
      <div className={cx("nc-menu-card__media", s.media)}>
        <Plate
          dish={dish}
          alt=""
          backdrop="bare"
          sizes="(max-width: 767px) 44vw, (max-width: 1023px) 40vw, 300px"
        />
        {badge ? (
          <div className="nc-menu-card__tags">
            <Badge variant={badge.variant} className={s.badge}>
              {badge.label}
            </Badge>
          </div>
        ) : null}
        <span className={cx("nc-menu-card__add", s.go)} aria-hidden="true">
          <span className="nc-btn nc-btn-icon">
            <ArrowIcon />
          </span>
        </span>
      </div>
      <div className={cx("nc-menu-card__body", s.body)}>
        <span className={s.cat}>{CATEGORY_LABEL[dish.category]}</span>
        <h3 className={cx("nc-menu-card__title", s.title)}>
          <Link href={dishHref(dish)} className={s.link}>
            {dish.title}
          </Link>
        </h3>
        <div className={cx("nc-menu-card__meta", s.meta)}>
          <KcalPill kcal={dish.kcal} />
          {dish.macrosKnown ? (
            <MenuCardMacros protein={dish.protein} carbs={dish.carbs} fat={dish.fat} className={s.macros} />
          ) : null}
        </div>
      </div>
    </article>
  );
}
