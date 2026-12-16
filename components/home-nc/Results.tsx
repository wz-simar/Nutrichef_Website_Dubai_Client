import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { Plate } from "@/components/nc/Plate";
import { SectionHead } from "@/components/nc/SectionHead";
import { Tbc, TbcNote } from "@/components/nc/Tbc";
import { VideoLoop } from "@/components/nc/VideoLoop";
import { dishHref, dishSummary, GOAL_WEDGE } from "@/lib/redesign/dish-utils";
import { VIDEO_NAMES, videoSources, type VideoName } from "@/lib/redesign/media";
import { findDishByTitle } from "@/lib/redesign/menu";
import { SAMPLE_RATING, SAMPLE_TESTIMONIALS, SHOW_SAMPLES, type SampleTestimonial } from "@/lib/redesign/samples";
import type { Dish, GoalKey, Wedge } from "@/lib/redesign/types";
import styles from "./Results.module.css";
import { ResultsDots } from "./ResultsDots";
import type { HomeSectionProps } from "./types";

const GOAL_BY_LABEL: Record<string, GoalKey> = {
  "fat loss": "fat-loss",
  "muscle gain": "muscle-gain",
  balanced: "balanced",
  "diabetic-friendly": "diabetic",
  "glp-1 support": "glp1",
  vegetarian: "vegetarian",
};

function goalWedge(goal: string): Wedge {
  const key = GOAL_BY_LABEL[goal.trim().toLowerCase()];
  return key ? GOAL_WEDGE[key] : "saffron";
}

function Star() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
    </svg>
  );
}

function Stars({ label }: { label?: string }) {
  return (
    <span className={styles.stars} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Star />
      <Star />
      <Star />
      <Star />
      <Star />
    </span>
  );
}

function Who({ t, wedge, extra }: { t: SampleTestimonial; wedge: Wedge; extra?: ReactNode }) {
  return (
    <div className={styles.who}>
      <span className={cx(styles.initials, `nc-w-${wedge}`)} aria-hidden="true">
        {t.initials}
      </span>
      <div>
        <b>
          {t.initials} · <Tbc>{t.area}</Tbc>
        </b>
        <small>
          {t.goal} · <Tbc>{t.duration}</Tbc>
        </small>
      </div>
      {extra}
    </div>
  );
}

function Quote({ t, className }: { t: SampleTestimonial; className?: string }) {
  return (
    <blockquote className={cx(styles.q, className)}>
      <p>
        <Tbc className={styles.qTbc}>&ldquo;{t.quote}&rdquo;</Tbc>
      </p>
    </blockquote>
  );
}

/** A · consented-results card: goal wedge panel, favourite plate, stat. */
function StatCard({ t, dish }: { t: SampleTestimonial; dish?: Dish }) {
  const wedge = goalWedge(t.goal);
  return (
    <article className={cx(styles.card, `nc-w-${wedge}`)} aria-label={`Review from ${t.initials}`}>
      <div className={styles.media}>
        {dish ? (
          <Plate dish={dish} alt="" backdrop="bare" className={styles.mediaPlate} sizes="(max-width: 767px) 45vw, 220px" />
        ) : null}
        {t.stat ? (
          <div className={styles.stat}>
            <b>
              <Tbc>{t.stat.value}</Tbc>
            </b>
            <span>{t.stat.label}</span>
          </div>
        ) : null}
      </div>
      <div className={styles.body}>
        <Stars label="Rated 5 out of 5" />
        <Quote t={t} />
        <Who t={t} wedge={wedge} />
      </div>
    </article>
  );
}

/** B · video testimonial (muted loop, plays in view, poster under reduced motion). */
function VideoCard({ t, video }: { t: SampleTestimonial; video: VideoName }) {
  const wedge = goalWedge(t.goal);
  const media = videoSources(video);
  const weeks = t.duration.match(/\d+/)?.[0];
  return (
    <article className={cx(styles.card, styles.cardVideo, `nc-w-${wedge}`)} aria-label={`Video story from ${t.initials}`}>
      <VideoLoop
        src={media.src}
        poster={media.poster}
        width={media.width}
        height={media.height}
        pauseButton
        className={styles.videoWrap}
      />
      <span className={cx(styles.half, styles.halfA)} aria-hidden="true" />
      <span className={cx(styles.half, styles.halfB)} aria-hidden="true" />
      <div className={styles.split} aria-hidden="true">
        <span>
          <b>Week 1</b>
        </span>
        <span>vs</span>
        <span>
          <b>{weeks ? `Week ${weeks}` : "Today"}</b>
        </span>
      </div>
      <div className={styles.body}>
        <Quote t={t} />
        <Who t={t} wedge={wedge} extra={<span className={cx("nc-badge", styles.goalBadge)}>Video story</span>} />
      </div>
    </article>
  );
}

/** C · quote card with the reviewer's favourite (real) dish. */
function QuoteCard({ t, dish }: { t: SampleTestimonial; dish?: Dish }) {
  const wedge = goalWedge(t.goal);
  return (
    <article className={cx(styles.card, styles.cardQuote, `nc-w-${wedge}`)} aria-label={`Review from ${t.initials}`}>
      <div className={styles.body}>
        <svg className={styles.mark} viewBox="0 0 48 36" width="48" height="36" aria-hidden="true">
          <path fill="currentColor" d="M0 36V22C0 9.5 6.5 2 19 0l2 5C13.5 7 10.5 11 10 17h9v19zm27 0V22C27 9.5 33.5 2 46 0l2 5c-7.5 2-10.5 6-11 12h9v19z" />
        </svg>
        <Stars label="Rated 5 out of 5" />
        <Quote t={t} className={styles.qLg} />
        {dish ? (
          <Link className={styles.fav} href={dishHref(dish)} prefetch={false}>
            <Plate dish={dish} alt="" backdrop="wedge" className={styles.favPlate} sizes="56px" />
            <span>
              <small>Go-to dish</small>
              <b>{dish.title}</b>
              <span>{dishSummary(dish)}</span>
            </span>
          </Link>
        ) : null}
        <Who t={t} wedge={wedge} />
      </div>
    </article>
  );
}

function isVideoName(v: string | undefined): v is VideoName {
  return Boolean(v) && (VIDEO_NAMES as readonly string[]).includes(v as string);
}

/**
 * 04 · Real results. Every quote, rating and result here is a sample, so the
 * whole section renders nothing unless sample content is switched on.
 */
export function Results({ dishes }: HomeSectionProps) {
  if (!SHOW_SAMPLES || SAMPLE_TESTIMONIALS.length === 0) return null;
  const rating = SAMPLE_RATING.google;

  const cards = SAMPLE_TESTIMONIALS.map((t) => {
    const dish = t.favouriteDish ? findDishByTitle(dishes, t.favouriteDish) : undefined;
    if (isVideoName(t.video)) return <VideoCard key={t.initials} t={t} video={t.video} />;
    if (t.stat) return <StatCard key={t.initials} t={t} dish={dish} />;
    return <QuoteCard key={t.initials} t={t} dish={dish} />;
  });

  return (
    <section id="results" aria-labelledby="results-title" className={cx("nc-section", styles.section)}>
      <div className="nc-container">
        <SectionHead
          id="results-title"
          layout="split"
          className={styles.head}
          eyebrow="Real results"
          title={
            <>
              Results you can taste, <em>and measure.</em>
            </>
          }
          action={
            <div className={styles.rating}>
              <span className={styles.score}>
                <Tbc>{rating.value.toFixed(1)}</Tbc>
                <span className="nc-sr-only"> out of 5</span>
              </span>
              <span className={styles.ratingTxt}>
                <Stars />
                <b>Google reviews</b>
                <small>
                  from <Tbc>{rating.reviews} reviews</Tbc>
                </small>
              </span>
            </div>
          }
        />

        <div className={styles.grid} id="results-grid">
          {cards}
        </div>
        <ResultsDots targetId="results-grid" count={cards.length} className={styles.dots} activeClassName={styles.dotOn} />

        <TbcNote className={styles.note}>
          Quotes, initials, places, results and the rating are samples. This section is hidden until verified reviews exist.
        </TbcNote>
      </div>
    </section>
  );
}
