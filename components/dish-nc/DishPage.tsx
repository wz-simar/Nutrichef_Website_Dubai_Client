import { Button } from "@/components/nc/Button";
import { PlusIcon } from "@/components/nc/icons";
import type { Dish } from "@/lib/redesign/types";
import {
  crumbFor,
  dishTags,
  energySplit,
  goalsForDish,
  pairingFor,
  parseIngredients,
  servingNoun,
  similarDishes,
  wedgeFor,
  whyCopy,
  whyStats,
} from "./dish-data";
import { DishFaq } from "./DishFaq";
import { DishHero } from "./DishHero";
import { DishImg } from "./DishImg";
import { DishInside } from "./DishInside";
import { DishJsonLd } from "./DishJsonLd";
import { DishMobileBar } from "./DishMobileBar";
import { DishPlans } from "./DishPlans";
import { DishSimilar } from "./DishSimilar";
import { DishWhy } from "./DishWhy";
import styles from "./DishPage.module.css";
import { NS } from "@/lib/redesign/routes";

/** Screen 06 · dish detail page. Server-rendered; two small client islands (stage view switcher, mobile bar). */
export function DishPage({ dish, dishes }: { dish: Dish; dishes: Dish[] }) {
  const wedge = wedgeFor(dish);
  const split = energySplit(dish);
  const noun = servingNoun(dish);
  const goals = goalsForDish(dishes, dish);
  const crumb = crumbFor(dish);
  const ingredients = parseIngredients(dish.description);
  const why = whyCopy(dish);

  return (
    <div data-nc-page="" className="nc nc-page">
      <DishJsonLd dish={dish} noun={noun} crumb={crumb} ingredients={ingredients} />
      <DishHero dish={dish} wedge={wedge} tags={dishTags(dish, goals)} split={split} noun={noun} crumb={crumb} />
      <DishInside dish={dish} split={split} noun={noun} ingredients={ingredients} pairing={pairingFor(dishes, dish)} />
      <DishWhy dish={dish} title={why.title} tip={why.tip} stats={whyStats(dish, split, noun)} />
      <DishPlans dish={dish} dishes={dishes} goals={goals} />
      <DishSimilar similar={similarDishes(dishes, dish)} total={dishes.length} />
      <DishFaq dish={dish} goals={goals} noun={noun} />
      <DishMobileBar label={`Add ${dish.title} to your plan`}>
        <div className={styles.mbarDish}>
          <span className={`${styles.mbarThumb} nc-w-${wedge}`} aria-hidden="true">
            <DishImg dish={dish} sizes="56px" photoClassName={styles.mbarPhoto} />
          </span>
          <span className={styles.mbarTxt}>
            <b>{dish.title}</b>
            <span>{dish.macrosKnown ? `${dish.kcal} kcal · ${dish.protein} g protein` : `${dish.kcal} kcal`}</span>
          </span>
        </div>
        <Button href={NS.plans}>
          <PlusIcon />
          Add to plan
        </Button>
      </DishMobileBar>
    </div>
  );
}
