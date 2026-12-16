import { SectionHead } from "@/components/nc/SectionHead";
import { TbcNote } from "@/components/nc/Tbc";
import { MEDIA, videoSources } from "@/lib/redesign/media";
import { findDishByTitle } from "@/lib/redesign/menu";
import type { Dish } from "@/lib/redesign/types";
import type { HomeSectionProps } from "./types";
import { MeetKitchenPeople, MeetKitchenScrub, type KitchenPerson } from "./MeetKitchenClient";
import s from "./MeetKitchen.module.css";

const SIGNOFF_DISH = "Classic Salmon Risotto with Lemon & Herbs";
const PLATING_DISH = "Signature beef Steak with Pilaf rice";

/**
 * The people behind the food (E-E-A-T). Staff appear by role only and chef
 * media is hands-only; Farhana Bodi is our brand ambassador. A team change is
 * a content edit here.
 */
function kitchenPeople(dishes: Dish[]): KitchenPerson[] {
  const signoff = findDishByTitle(dishes, SIGNOFF_DISH);
  const chefHands = MEDIA.img["chef-hands"];
  const nutritionist = MEDIA.img.nutritionist;
  return [
    {
      key: "chef",
      wedge: "saffron",
      role: "Kitchen",
      name: "Head chef",
      cred: { text: "Leads the NutriChef kitchen in ", strong: "Al Safa, Dubai" },
      line: dishes.length
        ? `Sets the standard for every one of the ${dishes.length} dishes on our menu.`
        : "Sets the standard for every dish on our menu.",
      still: {
        src: chefHands.src,
        width: chefHands.width,
        height: chefHands.height,
        alt: "Our head chef’s hands placing a herb garnish on a sliced steak with tweezers",
        position: "42% 50%",
      },
      clip: { src: videoSources("chef-plating-9x16").src, label: "Hands-only plating" },
    },
    {
      key: "nutritionist",
      wedge: "lagoon",
      role: "Nutrition",
      name: "Head Nutritionist",
      cred: { text: "Checks every plan ", strong: "to the gram" },
      line: "Signs off the macros on every plan before the kitchen starts cooking.",
      still: {
        src: nutritionist.src,
        width: nutritionist.width,
        height: nutritionist.height,
        alt: "Our Head Nutritionist weighing a portion of salmon on a kitchen scale",
        position: "50% 20%",
      },
      clip: { src: videoSources("week-macros-9x16").src, label: "Weigh-in & sign-off" },
      signoff:
        signoff && signoff.macrosKnown
          ? {
              title: signoff.title,
              kcal: signoff.kcal,
              protein: signoff.protein,
              carbs: signoff.carbs,
              fat: signoff.fat,
            }
          : undefined,
    },
    {
      key: "ambassador",
      wedge: "tomato",
      role: "Ambassador",
      name: "Farhana Bodi",
      cred: { text: "", strong: "Brand Ambassador", after: " · NutriChef" },
      line: "Opens a full day of NutriChef on camera in our reels.",
      still: {
        src: "/hero/farhana-bodi.jpg",
        width: 1920,
        height: 1280,
        alt: "Farhana Bodi, NutriChef brand ambassador, with a green juice and NutriChef meals at her desk",
        position: "56% 30%",
      },
      clip: { src: videoSources("reel-ambassador").src, label: "A day on NutriChef" },
    },
  ];
}

/** 03 · Meet your kitchen (concept §2.7): people cards + scroll-scrubbed plating clip. */
export function MeetKitchen({ dishes }: HomeSectionProps) {
  const steak = findDishByTitle(dishes, PLATING_DISH);
  return (
    <section id="kitchen" className={`nc-section nc-section--dark ${s.kt}`} aria-labelledby="kt-title">
      <div className="nc-container">
        <SectionHead
          layout="split"
          id="kt-title"
          eyebrow="Meet your kitchen"
          title={
            <>
              The people behind <em>every plate.</em>
            </>
          }
          action={
            <p className="nc-lead">
              Cooked by chefs, checked by a nutritionist and loved across Dubai. Tap a portrait to see them at work.
            </p>
          }
        />

        <MeetKitchenPeople people={kitchenPeople(dishes)} />
        <TbcNote className={s.note}>
          Head chef and Head Nutritionist portraits and credentials to be confirmed before launch.
        </TbcNote>

        <MeetKitchenScrub
          wide={videoSources("chef-plating")}
          tall={videoSources("chef-plating-9x16")}
          still={MEDIA.img["chef-hands"]}
          dishTitle={steak?.title ?? "our signature steak"}
        />
      </div>
    </section>
  );
}
