import { Accordion, type AccordionItemData } from "@/components/nc/Accordion";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import { PhoneIcon, WhatsAppIcon } from "@/components/nc/icons";
import { SectionHead } from "@/components/nc/SectionHead";
import { SampleOnly, Tbc } from "@/components/nc/Tbc";
import { SAMPLE_DELIVERY } from "@/lib/redesign/samples";
import type { Dish } from "@/lib/redesign/types";
import { CONTACT, whatsappLink } from "@/lib/site-config";
import type { DishGoal } from "./dish-data";
import { GOALS } from "./dish-data";
import styles from "./DishPage.module.css";

function goalAnswer(dish: Dish, goals: DishGoal[]): string {
  const loss = goals.includes("fat-loss");
  const gain = goals.includes("muscle-gain");
  const macros = dish.macrosKnown ? `${dish.protein} g protein and ${dish.carbs} g carbs` : `${dish.kcal} kcal`;
  if (loss && gain)
    return `Both. With ${macros}, it fits a Fat Loss week as a filling lunch and a Muscle Gain week, paired with a carb side on training days.`;
  if (gain) return `It suits muscle gain best: ${macros} in one ${dish.kcal} kcal serving. On a Fat Loss plan, keep it for your main meal.`;
  if (loss) return `It suits weight loss well: ${dish.kcal} kcal with ${macros}, so it keeps you full without a heavy calorie cost.`;
  if (goals.length)
    return `It fits our ${goals.map((g) => GOALS[g].label).join(" and ")} plan${goals.length > 1 ? "s" : ""}. With ${macros}, it works as a balanced meal on most weeks.`;
  return `It can sit in any plan. At ${dish.kcal} kcal, the rest of your day's meals are portioned around it.`;
}

export function DishFaq({ dish, goals, noun }: { dish: Dish; goals: DishGoal[]; noun: string }) {
  const m = dish.macrosKnown;
  const items: AccordionItemData[] = [
    {
      id: "faq-calories",
      question: `How many calories are in the ${dish.title}?`,
      answer: m
        ? `One ${noun} has ${dish.kcal} kcal, with ${dish.protein} g protein, ${dish.carbs} g carbohydrate and ${dish.fat} g fat.`
        : `One ${noun} has ${dish.kcal} kcal.`,
    },
    {
      id: "faq-goals",
      question: "Is it a good choice for weight loss or muscle gain?",
      answer: goalAnswer(dish, goals),
    },
    ...(dish.isVegetarian
      ? [{ id: "faq-veg", question: "Is it vegetarian?", answer: "Yes. It is made without meat or fish, and it is on our vegetarian menu." }]
      : []),
    {
      id: "faq-add",
      question: "Can I add this dish to my plan?",
      answer: 'Yes. Tap "Add to my plan" to build your plan and choose your dishes, or message our team on WhatsApp to add it to your week.',
    },
    {
      id: "faq-delivery",
      question: "When will it arrive, and where do you deliver?",
      answer: (
        <>
          Every morning before 10 AM across Dubai, Abu Dhabi, Sharjah and Ajman.
          <SampleOnly>
            {" "}
            Order by <Tbc>{SAMPLE_DELIVERY.orderCutoff}</Tbc> for the next day.
          </SampleOnly>
        </>
      ),
    },
  ];

  return (
    <section className="nc-section nc-section--white" aria-labelledby="dp-faq-h">
      <div className={cx("nc-container", styles.faqGrid)}>
        <SectionHead
          className={styles.faqHead}
          id="dp-faq-h"
          eyebrow="Questions about this dish"
          title={
            <>
              {dish.title}, <em>answered.</em>
            </>
          }
        />
        <Accordion className={styles.faqList} items={items} defaultOpen={0} name="dp-faq" />
        <aside className={styles.concierge} aria-labelledby="dp-concierge-h">
          <div className={styles.avatars} aria-hidden="true">
            <span className="nc-w-saffron" />
            <span className="nc-w-lagoon" />
            <span className="nc-w-herb" />
          </div>
          <h3 id="dp-concierge-h">Got more questions?</h3>
          <p>Ask our concierge team on WhatsApp about swaps, allergens or portions.</p>
          <div className={styles.conciergeRow}>
            <Button href={whatsappLink(`Hi NutriChef, I have a question about the ${dish.title}.`)} variant="whatsapp">
              <WhatsAppIcon />
              Chat on WhatsApp
            </Button>
            <a className={styles.phone} href={`tel:${CONTACT.phoneTel}`}>
              <PhoneIcon />
              {CONTACT.phone}
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
