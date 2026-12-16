"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cx } from "@/components/nc/cx";
import { PauseIcon, PlayIcon } from "@/components/nc/icons";
import { scheduleIdle } from "@/lib/scheduleIdle";
import styles from "./HeroDial.module.css";

export type HeroWedge = "saffron" | "herb" | "tomato" | "beet" | "lagoon";

/** Serializable hero plate (built on the server from the live menu). */
export interface HeroDish {
  id: string;
  title: string;
  /** Shorter name for the phone chip. */
  short: string;
  kcal: number;
  /** null when the API macros are unreliable (hide protein). */
  protein: number | null;
  wedge: HeroWedge;
  /** Transparent cut-out, or the API photo (circle-cropped) when no cut-out exists. */
  img: { src: string; w: number; h: number; cutout: boolean } | null;
}

/** Time each plate rests on the pass before the dial turns. */
const STEP_MS = 4000;
/** Rest state stays put for a beat after the page is idle before autoplay starts. */
const ARM_DELAY_MS = 1500;
const SWIPE_PX = 40;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const pad2 = (n: number) => String(n).padStart(2, "0");

function chipMeta(d: HeroDish): ReactNode {
  return (
    <span className={styles.chipMeta}>
      <span>{d.kcal} kcal</span>
      {d.protein !== null ? (
        <>
          <i aria-hidden="true" />
          <span className={styles.chipP}>{d.protein} g protein</span>
        </>
      ) : null}
    </span>
  );
}

function DishImage({
  dish,
  sizes,
  alt = "",
  preload,
  className,
}: {
  dish: HeroDish;
  sizes: string;
  alt?: string;
  preload?: boolean;
  className?: string;
}) {
  if (!dish.img) return null;
  return (
    <Image
      src={dish.img.src}
      width={dish.img.w}
      height={dish.img.h}
      alt={alt}
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={cx(!dish.img.cutout && styles.photo, className) || undefined}
    />
  );
}

/**
 * Interactive island of the hero: the 5-wedge dial, the plates riding it, the glass chip,
 * thumbnails (desktop picker + phone dock), swipe and cursor parallax.
 * The copy (H1, CTAs) arrives as server-rendered children. The first frame is the
 * designed rest state and needs no JS; autoplay arms only after load + idle.
 */
export function HeroDialStage({
  items,
  start,
  total,
  children,
}: {
  items: HeroDish[];
  start: number;
  total: number;
  children: ReactNode;
}) {
  const n = items.length;
  const playable = n === 5;

  const [act, setAct] = useState(start);
  const [chipIdx, setChipIdx] = useState(start);
  const [swapping, setSwapping] = useState(false);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [atTop, setAtTop] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [paused, setPaused] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [userDriven, setUserDriven] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const actRef = useRef(start);
  const chipTimer = useRef<number | undefined>(undefined);
  const reduceRef = useRef(false);
  const swipeX = useRef<number | null>(null);
  const parallaxFrame = useRef(0);

  const idx = n ? mod(act, n) : 0;
  const active = items[idx];
  const chip = items[chipIdx] ?? active;

  const go = useCallback(
    (next: number) => {
      if (!playable || next === actRef.current) return;
      actRef.current = next;
      setAct(next);
      window.clearTimeout(chipTimer.current);
      if (reduceRef.current) {
        setChipIdx(mod(next, n));
        return;
      }
      setSwapping(true);
      chipTimer.current = window.setTimeout(() => {
        setChipIdx(mod(next, n));
        setSwapping(false);
      }, 300);
    },
    [n, playable],
  );

  /** Shortest way round the dial to dish k. */
  const goTo = useCallback(
    (k: number) => {
      let d = mod(k - mod(actRef.current, n), n);
      if (d > n / 2) d -= n;
      if (d) go(actRef.current + d);
    },
    [go, n],
  );

  // Arm autoplay after load + idle (never in the LCP path); skip it for reduced motion.
  useEffect(() => {
    if (!playable) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceRef.current = mq.matches;
    const onMotion = () => {
      reduceRef.current = mq.matches;
      if (mq.matches) setReady(false);
    };
    mq.addEventListener("change", onMotion);
    let cancelIdle = () => {};
    let armTimer: number | undefined;
    const arm = () => {
      cancelIdle = scheduleIdle(() => {
        armTimer = window.setTimeout(() => {
          if (!reduceRef.current) setReady(true);
        }, ARM_DELAY_MS);
      });
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      mq.removeEventListener("change", onMotion);
      window.removeEventListener("load", arm);
      cancelIdle();
      window.clearTimeout(armTimer);
      window.clearTimeout(chipTimer.current);
    };
  }, [playable]);

  // Pause when off screen / tab hidden; drop the header tint once the hero has scrolled away.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const play = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    const top = new IntersectionObserver(([e]) => setAtTop(e.isIntersecting), { rootMargin: "-96px 0px 0px 0px" });
    play.observe(el);
    top.observe(el);
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      play.disconnect();
      top.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Header tint fallback for browsers without :has() (see SiteHeader.module.css): mirror the
  // tint state onto <html>. The :has() rules in HeroDial.module.css still do it without JS.
  const tintWedge = active?.wedge ?? "tomato";
  useEffect(() => {
    document.documentElement.setAttribute("data-nc-hero-tint", atTop ? tintWedge : "none");
  }, [atTop, tintWedge]);
  useEffect(() => () => document.documentElement.removeAttribute("data-nc-hero-tint"), []);

  const playing = playable && ready && inView && !hovering && !paused && !docHidden;

  // One timer per resting plate, so a manual turn restarts the countdown (and the progress ring).
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => go(actRef.current + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, act, go]);

  const onThumb = (k: number) => {
    setUserDriven(true);
    goTo(k);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    swipeX.current = e.clientX;
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) < SWIPE_PX) return;
    setUserDriven(true);
    go(actRef.current + (dx < 0 ? 1 : -1));
  };

  // Cursor parallax on the ingredient sprites (fine pointers only, rAF-throttled, no React state).
  const onPointerMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || reduceRef.current || parallaxFrame.current) return;
    const { clientX, clientY } = e;
    parallaxFrame.current = window.requestAnimationFrame(() => {
      parallaxFrame.current = 0;
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage) return;
      const r = root.getBoundingClientRect();
      stage.style.setProperty("--hd-mx", ((clientX - r.left) / r.width - 0.5).toFixed(3));
      stage.style.setProperty("--hd-my", ((clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  };

  const pauseButton = (
    <button
      type="button"
      className={styles.pause}
      aria-label={paused ? "Play dish rotation" : "Pause dish rotation"}
      aria-pressed={paused}
      onClick={() => setPaused((p) => !p)}
    >
      {paused ? <PlayIcon /> : <PauseIcon />}
    </button>
  );

  const thumbs = (where: "picker" | "dock") =>
    playable ? (
      <div
        className={styles.thumbs}
        role="group"
        aria-label="Featured dishes"
        onPointerEnter={where === "picker" ? () => setHovering(true) : undefined}
        onPointerLeave={where === "picker" ? () => setHovering(false) : undefined}
        onFocus={() => setHovering(true)}
        onBlur={() => setHovering(false)}
      >
        {items.map((d, k) => (
          <button
            key={d.id}
            type="button"
            className={cx(styles.thumb, `nc-w-${d.wedge}`)}
            aria-pressed={k === idx}
            aria-label={`Show ${d.title}`}
            onClick={() => onThumb(k)}
          >
            <span className={styles.thumbClip}>
              <DishImage dish={d} sizes="68px" />
            </span>
          </button>
        ))}
        {where === "dock" ? pauseButton : null}
      </div>
    ) : null;

  return (
    <section
      ref={rootRef}
      data-nc-hero=""
      aria-labelledby="hero-title"
      className={cx(styles.hero, playing && styles.isPlaying)}
      data-w={active?.wedge ?? "tomato"}
      data-at-top={atTop ? "" : undefined}
      style={{ "--hd-act": act, "--hd-step": `${STEP_MS}ms` } as CSSProperties}
      onPointerMove={onPointerMove}
    >
      <div className={cx("nc-container", styles.inner)}>
        <div className={styles.copy}>
          {children}
          {playable ? (
            <div className={styles.picker}>
              <div className={styles.pickerLabel}>
                <span className={styles.pickerHead}>
                  <b>On the pass</b>
                  {pauseButton}
                </span>
                <span>
                  <span className={styles.pickerNum}>{pad2(idx + 1)}</span>&nbsp;/ {pad2(n)}
                  {total > n ? <span className={styles.pickerTotal}> · of {total} dishes</span> : null}
                </span>
              </div>
              {thumbs("picker")}
            </div>
          ) : null}
        </div>
      </div>

      <div ref={stageRef} className={styles.stage} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipeX.current = null)}>
        <div className={styles.dialWrap} aria-hidden="true">
          <div className={cx("nc-dial", styles.dial)} />
        </div>
        <div className={styles.hub} aria-hidden="true" />

        {items.map((d, k) => {
          if (!playable && k !== idx) return null;
          const off = playable ? mod(k - idx + 2, n) - 2 : 0;
          return (
            <div
              key={d.id}
              className={styles.dish}
              data-off={off}
              style={{ "--hd-k": playable ? k : act } as CSSProperties}
              aria-hidden={off !== 0}
            >
              <div className={styles.dishIn}>
                <DishImage
                  dish={d}
                  alt={d.title}
                  preload={k === start}
                  sizes="(max-width: 767px) 260px, (max-width: 1023px) 360px, min(540px, 38vw)"
                />
              </div>
            </div>
          );
        })}

        {chip ? (
          <div className={styles.chipWrap} aria-live={userDriven ? "polite" : "off"}>
            <div className={cx("nc-glass", `nc-w-${chip.wedge}`, styles.chip, swapping && styles.isSwapping)}>
              {chip.img ? (
                <span className={cx("nc-glass__thumb", styles.chipThumb)}>
                  <DishImage dish={chip} sizes="68px" />
                </span>
              ) : null}
              <span className="nc-glass__text">
                <b className={styles.chipName}>{chip.title}</b>
                <b className={styles.chipShort} aria-hidden="true">
                  {chip.short}
                </b>
                {chipMeta(chip)}
              </span>
            </div>
          </div>
        ) : null}

        <Sprites />

        {playable ? <div className={styles.dock}>{thumbs("dock")}</div> : null}
      </div>
    </section>
  );
}

/** Ingredient accents (pure SVG, decorative): drift + cursor parallax. */
function Sprites() {
  return (
    <>
      <div className={cx(styles.sprite, styles.spBasil)} aria-hidden="true">
        <div>
          <svg viewBox="0 0 80 100">
            <defs>
              <linearGradient id="hd-leaf" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8CC152" />
                <stop offset="1" stopColor="#3E7A26" />
              </linearGradient>
            </defs>
            <path d="M40 96C14 78 4 50 12 26 18 10 32 3 40 2c8 1 22 8 28 24 8 24-2 52-28 70z" fill="url(#hd-leaf)" />
            <path
              d="M40 94V8M40 30l-14-9M40 30l14-9M40 48 22 36M40 48l18-12M40 66 26 56M40 66l14-10"
              stroke="#D8EDB8"
              strokeOpacity=".55"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className={cx(styles.sprite, styles.spLemon)} aria-hidden="true">
        <div>
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" fill="#F2C531" />
            <circle cx="50" cy="50" r="43" fill="#FFF4C4" />
            <circle cx="50" cy="50" r="39" fill="#F9DA5B" />
            <g stroke="#FFF4C4" strokeWidth="3" strokeLinecap="round">
              <path d="M50 50V13M50 50l26-26M50 50h37M50 50l26 26M50 50v37M50 50 24 76M50 50H13M50 50 24 24" />
            </g>
            <circle cx="50" cy="50" r="5" fill="#FFF4C4" />
          </svg>
        </div>
      </div>
      <div className={cx(styles.sprite, styles.spTomato)} aria-hidden="true">
        <div>
          <svg viewBox="0 0 60 60">
            <defs>
              <radialGradient id="hd-tom" cx=".35" cy=".35" r=".75">
                <stop offset="0" stopColor="#FF8A70" />
                <stop offset=".55" stopColor="#E0402C" />
                <stop offset="1" stopColor="#A3241A" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="33" r="25" fill="url(#hd-tom)" />
            <ellipse cx="21" cy="22" rx="6" ry="3.5" fill="#fff" opacity=".45" transform="rotate(-30 21 22)" />
            <path d="M30 14l4 -6 1 7 7-2-5 5 6 3-8 0 1 7-6-5-6 5 1-7-8 0 6-3-5-5 7 2 1-7z" fill="#4F8A2B" />
          </svg>
        </div>
      </div>
    </>
  );
}
