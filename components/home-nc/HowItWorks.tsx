import type { ReactNode } from "react";
import { Button } from "@/components/nc/Button";
import { GlassChip } from "@/components/nc/GlassChip";
import { SectionHead } from "@/components/nc/SectionHead";
import { SampleOnly, Tbc, TbcNote } from "@/components/nc/Tbc";
import { videoSources, type VideoName } from "@/lib/redesign/media";
import { findDishByTitle } from "@/lib/redesign/menu";
import { PRICES, SAMPLE_DELIVERY } from "@/lib/redesign/samples";
import type { HomeSectionProps } from "./types";
import { HowItWorksMedia } from "./HowItWorksClient";
import { SwipeDots } from "./YourWeekMedia";
import s from "./HowItWorks.module.css";
import { NS } from "@/lib/redesign/routes";

const DELIVERED_DISH = "Southwest Mexican Tuna Bowl";

interface Step {
  key: string;
  tag: string;
  title: string;
  text: string;
  clip: VideoName;
  alt: string;
  label: string;
}

const STEPS: Step[] = [
  {
    key: "goal",
    tag: "Quick setup",
    title: "Pick your goal",
    text: "Choose a goal and how many meals a day. Your plan is built to your kcal and macro target.",
    clip: "how-goal",
    alt: "A phone showing the NutriChef goal picker with Fat Loss and three meals a day selected",
    label: "choosing a goal in the app",
  },
  {
    key: "cook",
    tag: "Every morning",
    title: "Our chefs cook",
    text: "Every meal is cooked fresh in our Dubai kitchen, then weighed and portioned to your plan.",
    clip: "how-cook",
    alt: "Chefs chopping vegetables and portioning meals on the line in the NutriChef kitchen",
    label: "the kitchen at work",
  },
  {
    key: "deliver",
    tag: "Before 10 AM",
    title: "Delivered fresh",
    text: "Chilled and at your door before 10 AM in Dubai, Abu Dhabi, Sharjah & Ajman.",
    clip: "how-deliver",
    alt: "A courier hands a NutriChef cooler bag over at an apartment door overlooking Dubai Marina",
    label: "a doorstep delivery",
  },
];

/** "5:00 AM" → "05:00" for the kitchen clock chip. */
function clock(time: string): string {
  const m = /^(\d{1,2}):(\d{2})/.exec(time);
  return m ? `${m[1].padStart(2, "0")}:${m[2]}` : time;
}

/** 03 · How it works (concept §2.8): three numbered steps with looping clips. */
export function HowItWorks({ dishes }: HomeSectionProps) {
  const delivered = findDishByTitle(dishes, DELIVERED_DISH);

  const overlays: Record<string, ReactNode> = {
    cook: (
      <SampleOnly>
        <div className={s.clock}>
          <span>Kitchen</span>
          <b>
            <Tbc>{clock(SAMPLE_DELIVERY.routesOut)}</Tbc>
          </b>
        </div>
      </SampleOnly>
    ),
    deliver: delivered ? (
      <GlassChip
        className={s.delivered}
        dish={delivered}
        wedge="lagoon"
        title="Delivered · Dubai Marina"
        meta={`${delivered.title} + 2 more`}
      />
    ) : null,
  };

  return (
    <section id="how-it-works" className="nc-section" aria-labelledby="hw-title">
      <div className="nc-container">
        <SectionHead
          layout="split"
          id="hw-title"
          eyebrow="How it works"
          title={
            <>
              From goal to doorstep, <em>in three steps.</em>
            </>
          }
          action={
            <p className="nc-lead">
              No meal prep, no macro maths. Tell us your goal once and the kitchen takes it from there.
            </p>
          }
        />

        <ol className={s.steps} id="hw-steps">
          {STEPS.map((step, i) => (
            <li key={step.key} className={s.step}>
              <div className={s.num}>
                <b aria-hidden="true">{String(i + 1).padStart(2, "0")}</b>
                <span className="nc-sr-only">Step {i + 1}:</span>
                <i aria-hidden="true" />
                <span className={s.tag}>{step.tag}</span>
              </div>
              <HowItWorksMedia clip={videoSources(step.clip)} alt={step.alt} label={step.label}>
                {overlays[step.key] ?? null}
              </HowItWorksMedia>
              <h3 className="nc-h4">{step.title}</h3>
              <p className={s.text}>{step.text}</p>
            </li>
          ))}
        </ol>
        <SwipeDots
          className={s.dots}
          targetId="hw-steps"
          label="Steps"
          labels={STEPS.map((_, i) => `Step ${i + 1}`)}
        />

        <div className={s.foot}>
          <Button href={NS.plans} size="lg" arrow>
            Build my plan
          </Button>
          <Button href={NS.trial} variant="secondary" size="lg">
            Try the Taste Trial · AED {PRICES.tasteTrial}
          </Button>
        </div>
        <TbcNote className={s.note} />
      </div>
    </section>
  );
}
