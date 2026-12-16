import Link from "next/link";
import { Eyebrow } from "@/components/nc/Eyebrow";
import { ArrowIcon } from "@/components/nc/icons";
import { weekVideo } from "@/lib/redesign/media";
import { findDishByTitle } from "@/lib/redesign/menu";
import type { Dish } from "@/lib/redesign/types";
import type { HomeSectionProps } from "./types";
import { YourWeekClient, type YourWeekRow } from "./YourWeekClient";
import s from "./YourWeek.module.css";
import { NS } from "@/lib/redesign/routes";

/**
 * Feature rows. Each clip has its own UI baked into the video (macro card,
 * swap screen, paused calendar, delivery lower third), so no HTML card is
 * layered over it. `stagePos` keeps that UI inside the 20:17 desktop crop.
 */
function weekRows(dishes: Dish[]): YourWeekRow[] {
  // Poster alt text names the real dishes shown in the clips when they are on the live menu.
  const salmon =
    findDishByTitle(dishes, "Classic Salmon Risotto with Lemon & Herbs")
      ?.title ?? "a salmon risotto";
  const swapIn =
    findDishByTitle(dishes, "Grilled Chimichurri Chicken")?.title ??
    "another dish";
  return [
    {
      key: "macros",
      wedge: "saffron",
      icon: "clipboard",
      title: "Macros signed off to your goal",
      desc: "A nutritionist checks every plan against your target: kcal, protein, carbs and fat, to the gram.",
      tag: "Macros",
      caption: "Every plan checked to the gram, for your goal.",
      alt: `A nutritionist weighs ${salmon} and signs off its macros`,
      wide: weekVideo("week-macros", "16x10"),
      tall: weekVideo("week-macros", "9x16"),
      stagePos: "0% 50%",
    },
    {
      key: "swap",
      wedge: "tomato",
      icon: "swap",
      title: "Swap any dish",
      desc: "Not feeling it? Trade any meal for another from the menu, in the app or on WhatsApp.",
      appNote: true,
      tag: "Swap",
      caption: "Not in a steak mood on Wednesday? Swap it.",
      alt: `A phone screen swapping Wednesday lunch for ${swapIn}`,
      wide: weekVideo("week-swap", "16x10"),
      tall: weekVideo("week-swap", "9x16"),
      stagePos: "30% 50%",
    },
    {
      key: "pause",
      wedge: "lagoon",
      icon: "calendar",
      title: "Pause or skip days",
      desc: "Travelling or eating out? Pause a few days via WhatsApp or the app and pick your plan back up when you’re home.",
      appNote: true,
      tag: "Pause",
      caption: "Away on Friday? Pause it. Nothing is lost.",
      alt: "A plan calendar with Friday paused and the day moved to the end of the plan",
      wide: weekVideo("week-pause", "16x10"),
      tall: weekVideo("week-pause", "9x16"),
      stagePos: "30% 50%",
    },
    {
      key: "delivery",
      wedge: "herb",
      icon: "clock",
      title: "At your door before 10 AM",
      desc: "Chilled, sealed and delivered every morning across Dubai, Abu Dhabi, Sharjah & Ajman.",
      tag: "Delivery",
      caption: "Chilled, sealed and at your door before 10 AM.",
      captionBaked: true,
      alt: "A courier hands a NutriChef cooler bag over at an apartment door",
      wide: weekVideo("week-delivery", "16x10"),
      tall: weekVideo("week-delivery", "9x16"),
      stagePos: "0% 50%",
    },
  ];
}

/** 03 · Your week, your way (concept §2.6). */
export function YourWeek({ dishes }: HomeSectionProps) {
  return (
    <YourWeekClient
      rows={weekRows(dishes)}
      intro={
        <div className={s.intro}>
          <Eyebrow>Flexible by design</Eyebrow>
          <h2 className="nc-h2" id="yw-title">
            Your week, <em>your way.</em>
          </h2>
          <p className={`nc-lead ${s.lead}`}>
            Plans built around a real Dubai week: checked by a nutritionist,
            easy to change, and on your doorstep before work.
          </p>
        </div>
      }
      foot={
        <>
          <p className={`nc-tbc-note ${s.note}`}>
            In-app pause and swap ship with the redesign; today both are handled
            on WhatsApp.
          </p>
          <div className={s.foot}>
            <Link className="nc-link" href={NS.plans}>
              See how plans work
              <ArrowIcon width={18} height={18} />
            </Link>
          </div>
        </>
      }
    />
  );
}
