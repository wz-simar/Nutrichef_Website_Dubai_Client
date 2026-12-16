/**
 * ONE home for sample / unverified content shown in the redesign mockups.
 * Nothing in here is confirmed by NutriChef. Render it only when SHOW_SAMPLES
 * is true, and wrap each value in <Tbc> so it carries the dagger marker.
 * Set NEXT_PUBLIC_SHOW_SAMPLE_CONTENT=false to hide every sample at once.
 *
 * Real numbers live elsewhere: prices in lib/redesign/pricing.ts, lib/site-config.ts, lib/nutrichefPackages.ts,
 * lib/trialPlan.ts (re-exported below as PRICES for convenience); dishes come from the API.
 */
import { STARTING_PACKAGE_AED } from "@/lib/site-config";
import { NC_STARTING_PRICE_PER_DAY_AED, NC_STARTING_PRICE_PER_MEAL_AED } from "./pricing";
import { TRIAL_PLAN } from "@/lib/trialPlan";
import type { GoalKey } from "./types";

export const SHOW_SAMPLES = process.env.NEXT_PUBLIC_SHOW_SAMPLE_CONTENT !== "false";

/** Real prices (not samples). AED. */
export const PRICES = {
  perMeal: NC_STARTING_PRICE_PER_MEAL_AED,
  perDay: NC_STARTING_PRICE_PER_DAY_AED,
  package: STARTING_PACKAGE_AED,
  tasteTrial: TRIAL_PLAN.amountMinor / 100,
  currency: "AED",
} as const;

/** Footnote text under sections that show samples. */
export const SAMPLE_NOTE = "Sample values, to be confirmed by NutriChef before launch.";

export const SAMPLE_RATING = {
  google: { value: 4.8, reviews: "1,200+" },
  verifiedDiners: { value: 4.9, count: "320+ verified diners" },
  appStore: 4.8,
  googlePlay: 4.7,
} as const;

export const SAMPLE_TRUST = {
  mealsDelivered: { value: 250, suffix: "k+", label: "meals delivered across the UAE" },
  hygieneGrade: { value: "Grade A", label: "Dubai Municipality food-safety grade" },
  halal: { value: "100% Halal", label: "Certified halal kitchen and suppliers" },
} as const;

/** Delivery / ordering promises that still need confirmation. */
export const SAMPLE_DELIVERY = {
  orderCutoff: "6 PM",
  routesOut: "5:00 AM",
  /** Example arrival time on the "out for delivery" card. */
  exampleArrival: "07:40",
  freeDeliveryDubai: true,
  concierge: { hours: "7 AM–10 PM", days: "seven days a week", replyTime: "5 min" },
  pauseNotice: "48 hours",
  zones: [
    {
      emirate: "Dubai",
      window: "6–10 AM",
      kitchen: true,
      areas: [
        "Dubai Marina", "JLT", "Downtown", "Business Bay", "Al Barsha", "Mirdif", "Jumeirah", "Al Safa", "Palm Jumeirah", "DIFC",
        "Arabian Ranches", "JVC", "Al Quoz", "Dubai Hills", "Dubai Silicon Oasis", "JBR", "JVT", "Al Furjan", "Motor City",
        "Dubai Sports City", "Discovery Gardens", "Town Square", "Damac Hills", "International City", "Al Barari", "Meydan",
        "Deira", "Bur Dubai", "Karama", "Al Warqa", "Dubai South",
      ],
      /** Area-checker shorthands → canonical area name. */
      aliases: {
        DSO: "Dubai Silicon Oasis", "Silicon Oasis": "Dubai Silicon Oasis", "Jumeirah Lake Towers": "JLT",
        "Jumeirah Village Circle": "JVC", "Jumeirah Village Triangle": "JVT", "Jumeirah Beach Residence": "JBR",
        "Downtown Dubai": "Downtown", "Palm": "Palm Jumeirah", "The Palm": "Palm Jumeirah", "Sports City": "Dubai Sports City",
      },
    },
    { emirate: "Sharjah", window: "6–10 AM", kitchen: false, areas: ["Al Nahda", "Al Majaz", "Al Khan", "Muwaileh", "Al Taawun"] },
    { emirate: "Ajman", window: "6:30–10 AM", kitchen: false, areas: ["Al Nuaimiya", "Al Rashidiya", "Ajman Corniche", "Al Jurf"] },
    { emirate: "Abu Dhabi", window: "5:30–9:30 AM", kitchen: false, areas: ["Al Reem Island", "Saadiyat", "Khalifa City", "Yas Island", "Al Raha"] },
  ],
} as const;

/** Goal-card tier names + macro splits (% of kcal). Design placeholders, not a real plan sheet. */
export const SAMPLE_GOAL_TIERS: Record<GoalKey, { tier: string; split: { p: number; c: number; f: number } }> = {
  "fat-loss": { tier: "Lean & Light", split: { p: 40, c: 30, f: 30 } },
  "muscle-gain": { tier: "Build", split: { p: 35, c: 45, f: 20 } },
  balanced: { tier: "Everyday Balance", split: { p: 30, c: 45, f: 25 } },
  diabetic: { tier: "Steady Sugar", split: { p: 35, c: 25, f: 40 } },
  glp1: { tier: "GLP-1 Companion", split: { p: 45, c: 30, f: 25 } },
  vegetarian: { tier: "Garden", split: { p: 25, c: 50, f: 25 } },
};

export interface SampleTestimonial {
  initials: string;
  area: string;
  goal: string;
  duration: string;
  quote: string;
  /** e.g. "−6.4 kg in 8 weeks" */
  stat?: { value: string; label: string };
  /** Title of a real dish (resolve with findDishByTitle). */
  favouriteDish?: string;
  /** Reel/video key from MEDIA.video (video testimonial card). */
  video?: string;
}

export const SAMPLE_TESTIMONIALS: SampleTestimonial[] = [
  {
    initials: "R.K.",
    area: "Dubai Marina",
    goal: "Fat Loss",
    duration: "8 weeks",
    quote: "I stopped guessing at lunch. The portions are exact, and the steak never tastes like diet food.",
    stat: { value: "−6.4 kg", label: "in 8 weeks · Fat Loss" },
    favouriteDish: "Lean Master Steak",
  },
  {
    initials: "J.L.",
    area: "JLT",
    goal: "Muscle Gain",
    duration: "8 weeks",
    quote: "Eight weeks in, I'm lifting heavier and I haven't cooked a single chicken breast.",
    video: "story-muscle",
  },
  {
    initials: "M.A.",
    area: "Arabian Ranches",
    goal: "Diabetic-Friendly",
    duration: "12 weeks",
    quote:
      "The bag is on my door handle before I'm up. Breakfast, lunch and dinner sorted, and my sugar readings have never been steadier.",
    favouriteDish: "Shawarma Power Bowl",
  },
];

/** Social handles shown on reel cards (brand handle unconfirmed). */
export const SAMPLE_HANDLES = {
  brand: "@nutrichef.ae",
  community: "@sara.eats.dxb",
} as const;

export interface SampleReel {
  video: string;
  /**
   * Who the wall credits: "brand" (@nutrichef handle, NutriChef kitchen footage),
   * "ambassador", or "community" (the sample community handle, in <Tbc>).
   * Customer-owned footage is always "community", never credited to the brand.
   */
  who: "brand" | "ambassador" | "community";
  role: string;
  /** Must describe what the footage actually shows. Shown as is while SHOW_SAMPLES is true. */
  caption: string;
  /**
   * Real dish title, when the footage shows that dish. Brand-owned reels with a
   * dish double as the dish page's hero video (dishVideo() in dish-data.ts);
   * on customer reels it only links the wall card to the dish.
   * Lifestyle reels get their "Get this dish" link in ReelsWall.tsx instead.
   */
  dish?: string;
  /**
   * Who owns the footage, which decides what happens when SHOW_SAMPLES is false:
   * - "brand": NutriChef's own kitchen, dish or ambassador footage. Stays on the
   *   reels wall and as the dish-page video.
   * - "customer": customer / UGC footage, which needs a consented post before it
   *   can run. Hidden on the wall and on the dish page.
   */
  owner: "brand" | "customer";
  /**
   * Brand reels whose `caption` carries an unverified detail (a kitchen time, a
   * lifestyle story the footage does not show): this caption replaces it when
   * SHOW_SAMPLES is false. It only states what the footage shows.
   */
  plainCaption?: string;
}

/*
 * Per-reel decision (owner / caption with SHOW_SAMPLES=false):
 * - reel-salmon     brand    · dish close-up. "5:40 AM" plating time is unconfirmed → plain caption.
 * - reel-ambassador brand    · NutriChef's ambassador (Farhana Bodi, already on the site). Caption is what she does on screen.
 * - reel-desk       customer · UGC desk unboxing under a sample community handle → hidden.
 * - reel-family     customer · a customer's family dinner (to be replaced by a consented clip) → hidden.
 *                              Credited to the community handle, not the brand, while samples are on.
 * - reel-shawarma   brand    · plate build, top-down. No claim.
 * - reel-gym        customer · a customer's post-gym box (to be replaced by a consented clip) → hidden.
 *                              Credited to the community handle. Not kitchen footage, so it is never
 *                              the Lean Master Steak dish-page video (with samples on or off).
 * - reel-kitchen    brand    · kitchen prep. "05:00" start time is unconfirmed → plain caption.
 * - reel-shake      brand    · product splash. "after the 6 AM class" is a story the footage does not show → plain caption.
 */
export const SAMPLE_REELS: SampleReel[] = [
  {
    video: "reel-salmon",
    who: "brand",
    role: "Kitchen",
    caption: "Salmon risotto, plated at 5:40 AM",
    plainCaption: "Salmon risotto, plated in our kitchen",
    dish: "Classic Salmon Risotto with Lemon & Herbs",
    owner: "brand",
  },
  { video: "reel-ambassador", who: "ambassador", role: "Ambassador", caption: "Green juice first, then lunch at the desk", owner: "brand" },
  { video: "reel-desk", who: "community", role: "Community", caption: "Chicken quinoa bowl, lid off at a DIFC desk", dish: "Power Chicken Quinoa Salad", owner: "customer" },
  { video: "reel-family", who: "community", role: "Community", caption: "Family dinner on the villa terrace", owner: "customer" },
  { video: "reel-shawarma", who: "brand", role: "Kitchen", caption: "Shawarma bowl, built from the top", dish: "Shawarma Power Bowl", owner: "brand" },
  { video: "reel-gym", who: "community", role: "Community", caption: "Post-gym steak box, straight from the bag", dish: "Lean Master Steak", owner: "customer" },
  { video: "reel-kitchen", who: "brand", role: "Kitchen", caption: "05:00. The kitchen wakes up", plainCaption: "Morning prep in the NutriChef kitchen", owner: "brand" },
  {
    video: "reel-shake",
    who: "brand",
    role: "Drinks",
    caption: "Protein shake after the 6 AM class",
    plainCaption: "Protein shake, poured fresh",
    dish: "Muscle fuel protein shake",
    owner: "brand",
  },
];

/** A reel as it may be shown right now: caption already resolved for the flag. */
export type VisibleReel = Omit<SampleReel, "plainCaption">;

/**
 * The reels that may be shown: all of them while samples are on; with samples
 * off, only brand-owned footage, with unverified caption details swapped for the
 * plain caption. Used by the reels wall and the dish-page video.
 */
export function visibleReels(showSamples: boolean = SHOW_SAMPLES, reels: readonly SampleReel[] = SAMPLE_REELS): VisibleReel[] {
  return reels
    .filter((r) => showSamples || r.owner === "brand")
    .map(({ plainCaption, ...r }) => (showSamples || !plainCaption ? r : { ...r, caption: plainCaption }));
}

/**
 * Reels wall copy. `sample` mentions customers and the dawn kitchen (unverified,
 * shown only with SHOW_SAMPLES); `brandOnly` is the plain copy for the
 * brand-only wall and contains no sample claim.
 */
export const REELS_WALL_COPY = {
  sample: {
    eyebrow: "From our kitchen & community",
    title: ["Plated at dawn.", "Unboxed across Dubai."],
    note: "Reels from our kitchen and from customers who said yes to being featured.",
    listLabel: "Reels from our kitchen and community",
    footnote: "Reels, captions and the community handle are samples, to be replaced with consented posts before launch.",
  },
  brandOnly: {
    eyebrow: "From our kitchen",
    title: ["Cooked fresh.", "Straight from our kitchen."],
    note: "Reels from the NutriChef kitchen and our ambassador.",
    listLabel: "Reels from our kitchen",
    footnote: null,
  },
} as const;

/**
 * Announcement bar items. `sample` is the unverified part (rendered in <Tbc>);
 * items with a sample are dropped entirely when SHOW_SAMPLES is false.
 */
export const ANNOUNCEMENTS: { text: string; sample?: string; after?: string }[] = [
  { text: `Taste Trial AED ${PRICES.tasteTrial}` },
  { text: "Free delivery in Dubai" },
  { text: "Order by ", sample: SAMPLE_DELIVERY.orderCutoff, after: " for tomorrow" },
  { text: "At your door before 10 AM" },
  { text: "Dubai · Abu Dhabi · Sharjah · Ajman" },
];

/**
 * /plans builder (screen 07): package nicknames, the "Most popular" ribbon and the nutritionist
 * sign-off line are unverified marketing copy. Real package names ("Plan A" …), meal slots,
 * kcal ranges and prices come from lib/nutrichefPackages.ts. Render these only when SHOW_SAMPLES.
 */
export const SAMPLE_PLAN_PACKAGES = {
  nicknames: { A: "Morning start", B: "Daily duo", C: "Full table" } as Record<"A" | "B" | "C", string>,
  /** Package that carries the "Most popular" ribbon (no sales data behind it yet). */
  mostPopular: "B" as "A" | "B" | "C",
  /** Goal note under the goal tiles: "<Goal> menus are signed off by our Head Nutritionist". */
  nutritionistSignOff: "menus are signed off by our Head Nutritionist",
} as const;
