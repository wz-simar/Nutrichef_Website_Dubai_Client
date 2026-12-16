import { SectionHead } from "@/components/nc/SectionHead";
import { TbcNote } from "@/components/nc/Tbc";
import { dishHref, wedgeForDish } from "@/lib/redesign/dish-utils";
import { VIDEO_NAMES, videoSources, type VideoName } from "@/lib/redesign/media";
import { findDishByTitle } from "@/lib/redesign/menu";
import { REELS_WALL_COPY, SAMPLE_HANDLES, SHOW_SAMPLES, visibleReels, type VisibleReel } from "@/lib/redesign/samples";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { SOCIAL_LINKS } from "@/lib/site-config";
import styles from "./ReelsWall.module.css";
import { ReelsWallClient } from "./ReelsWallClient";
import type { ReelItem } from "./ReelsWallParts";
import type { HomeSectionProps } from "./types";

/** Real brand handle, read from the Instagram URL in site-config. */
const BRAND_HANDLE = `@${SOCIAL_LINKS.instagram.replace(/\/+$/, "").split("/").pop() ?? "nutrichef"}`;

/**
 * Lifestyle reels (no dish close-up) still need a "Get this dish" target: the dish
 * seen in the footage. Real menu titles, resolved against the live API; a reel is
 * left without a link if every title has been renamed.
 */
const FALLBACK_DISH: Partial<Record<VideoName, readonly string[]>> = {
  "reel-ambassador": ["Grilled Chicken"],
  "reel-family": ["Signature Oven-Baked Salmon & Pilaf rice", "Classic Salmon Risotto with Lemon & Herbs"],
  "reel-kitchen": ["Herb & Feta Stuffed Peppers", "Basil & Tomato Seabass Risotto"],
};

const AMBASSADOR = { name: "Farhana Bodi", avatar: "/hero/opt/farhana-828.webp" } as const;

function isVideoName(v: string): v is VideoName {
  return (VIDEO_NAMES as readonly string[]).includes(v);
}

function resolveDish(dishes: Dish[], reel: VisibleReel, video: VideoName): Dish | undefined {
  const titles = [reel.dish, ...(FALLBACK_DISH[video] ?? [])].filter((t): t is string => Boolean(t));
  for (const t of titles) {
    const d = findDishByTitle(dishes, t);
    if (d) return d;
  }
  return undefined;
}

function toItem(dishes: Dish[], reel: VisibleReel, i: number): ReelItem | null {
  if (!isVideoName(reel.video)) return null;
  const media = videoSources(reel.video);
  const dish = resolveDish(dishes, reel, reel.video);
  const wedge: Wedge = dish ? wedgeForDish(dish) : (["saffron", "herb", "lagoon", "tomato", "beet"] as const)[i % 5];
  return {
    key: reel.video,
    src: media.src,
    poster: media.poster,
    who: reel.who,
    name: reel.who === "ambassador" ? AMBASSADOR.name : reel.who === "community" ? SAMPLE_HANDLES.community : BRAND_HANDLE,
    avatar: reel.who === "ambassador" ? AMBASSADOR.avatar : null,
    role: reel.role,
    caption: reel.caption,
    wedge,
    dish: dish
      ? {
          title: dish.title,
          href: dishHref(dish),
          kcal: dish.kcal,
          protein: dish.protein,
          carbs: dish.carbs,
          fat: dish.fat,
          macrosKnown: dish.macrosKnown,
          cutout: dish.cutout,
          photoUrl: dish.photoUrl,
        }
      : null,
  };
}

/**
 * 04 · Reels wall — "From our kitchen & community".
 * The reel list, captions, community handle and wall copy live in samples.ts.
 * With SHOW_SAMPLES off the wall stays, with brand-owned reels only (kitchen,
 * ambassador, dish close-ups) and the plain copy; customer reels are hidden.
 * Every reel links to a real dish where one can be resolved.
 */
export function ReelsWall({ dishes }: HomeSectionProps) {
  const copy = SHOW_SAMPLES ? REELS_WALL_COPY.sample : REELS_WALL_COPY.brandOnly;
  const items = visibleReels().map((r, i) => toItem(dishes, r, i)).filter((r): r is ReelItem => r !== null);
  if (items.length === 0) return null;

  return (
    <section id="reels" aria-labelledby="reels-title" className={`nc-section ${styles.section}`}>
      <div className="nc-container">
        <SectionHead
          id="reels-title"
          layout="split"
          className={styles.head}
          eyebrow={copy.eyebrow}
          title={
            <>
              {copy.title[0]} <em>{copy.title[1]}</em>
            </>
          }
          action={
            <div className={styles.headNote}>
              <p className="nc-small nc-muted">{copy.note}</p>
              <a className={`nc-link ${styles.follow}`} href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer">
                <span className={styles.ig} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <span>
                  Follow <b className={styles.handle}>{BRAND_HANDLE}</b>
                  <span className="nc-sr-only"> on Instagram (opens in a new tab)</span>
                </span>
              </a>
            </div>
          }
        />
      </div>

      <ReelsWallClient items={items} listLabel={copy.listLabel} />

      {copy.footnote ? (
        <div className="nc-container">
          <TbcNote className={styles.note}>{copy.footnote}</TbcNote>
        </div>
      ) : null}
    </section>
  );
}
