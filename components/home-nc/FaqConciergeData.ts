/**
 * Homepage FAQ (screen 05). Merged from the mockup and lib/faqs.ts, minus the
 * unsupported "80+ dishes weekly" claim. Unverified details are marked as
 * samples so they disappear (or fall back) when SHOW_SAMPLES is false; the
 * FAQPage JSON-LD is built from exactly the same text the page shows.
 */
import { CONTACT } from "@/lib/site-config";
import { PRICES, SAMPLE_DELIVERY, SHOW_SAMPLES } from "@/lib/redesign/samples";
import { TRIAL_PLAN } from "@/lib/trialPlan";

/** Plain text, or an unverified value (rendered in <Tbc>, or `fallback` when samples are off). */
export type FaqSeg = string | { tbc: string; fallback?: string } | { sample: FaqSeg[] };
export type FaqPara = FaqSeg[];

export interface HomeFaq {
  id: string;
  question: string;
  answer: FaqPara[];
  tags?: { label: FaqSeg; leaf?: boolean }[];
  /** The whole entry is unverified: hidden when samples are off. */
  sampleOnly?: boolean;
}

const trialIncludes = TRIAL_PLAN.includes.map((i) => i.label).join(", ").replace(/, ([^,]*)$/, " and $1");

const ALL_FAQS: HomeFaq[] = [
  {
    id: "faq-pause",
    question: "Can I pause or skip days?",
    answer: [
      [
        "Yes. Pause, skip or move any delivery day from the app or on WhatsApp",
        { sample: [", up to ", { tbc: SAMPLE_DELIVERY.pauseNotice }, " before it is cooked"] },
        ". ",
        { tbc: "Paused days are added to the end of your plan", fallback: "Your plan resumes exactly where you left it" },
        ", so you never lose a meal you paid for. No penalties and no lock-in.",
      ],
    ],
    tags: [{ label: { sample: [{ tbc: "No fees" }] }, leaf: true }, { label: "App or WhatsApp" }],
  },
  {
    id: "faq-arrival",
    question: "What time does my food arrive?",
    answer: [
      [
        "Every delivery morning before 10 AM, in a chilled bag, across Dubai, Abu Dhabi, Sharjah & Ajman.",
        { sample: [" You ", { tbc: "pick your window" }, " at checkout. Order by ", { tbc: SAMPLE_DELIVERY.orderCutoff }, " for the next day."] },
        " Not sure about your address? Our concierge confirms it on WhatsApp.",
      ],
    ],
  },
  {
    id: "faq-allergies",
    question: "I have allergies. Can you cook around them?",
    answer: [
      [
        "Tell us at sign-up and our nutrition team removes those dishes from your week and suggests swaps. Every dish lists its allergens.",
        {
          sample: [
            " Our kitchen also ",
            { tbc: "handles nuts, gluten and dairy" },
            ", so we can't promise zero traces for severe allergies.",
          ],
        },
      ],
    ],
  },
  {
    id: "faq-halal",
    question: "Is everything halal?",
    sampleOnly: true,
    answer: [
      [
        "Yes. All our meat and poultry comes from ",
        { tbc: "halal-certified" },
        " suppliers, and the kitchen is ",
        { tbc: "pork- and alcohol-free" },
        ". We can share the ",
        { tbc: "certificates on request" },
        ".",
      ],
    ],
  },
  {
    id: "faq-macros",
    question: "How are my calories and macros set?",
    answer: [
      [
        "You choose a goal. Our nutrition team sets your daily calories and protein, carbs and fat from your height, weight, activity and target, then reviews them with you",
        { sample: [" after ", { tbc: "two weeks" }] },
        ". Every dish shows its kcal and grams.",
      ],
    ],
  },
  {
    id: "faq-trial",
    question: "What is the Taste Trial?",
    answer: [
      [
        `A one-day, no-commitment trial for ${PRICES.currency} ${PRICES.tasteTrial}: ${trialIncludes}, so you can taste the food before you choose a plan. It is cooked and delivered like any plan, and you can move to a full plan at any time.`,
      ],
    ],
  },
];

export const HOME_FAQS: HomeFaq[] = ALL_FAQS.filter((f) => SHOW_SAMPLES || !f.sampleOnly);

/** Flattens segments to the text the page shows (for JSON-LD). */
export function segText(segs: FaqSeg[]): string {
  return segs
    .map((s) => {
      if (typeof s === "string") return s;
      if ("tbc" in s) return SHOW_SAMPLES ? s.tbc : (s.fallback ?? "");
      return SHOW_SAMPLES ? segText(s.sample) : "";
    })
    .join("");
}

export function faqJsonLd(items: HomeFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer.map(segText).join("\n\n") },
    })),
  };
}

export const CONCIERGE = {
  whatsappMessage: "Hi NutriChef, I have a question before I order.",
  phone: CONTACT.phone,
  phoneTel: CONTACT.phoneTel,
  email: CONTACT.email,
} as const;
