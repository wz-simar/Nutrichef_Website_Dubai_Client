"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/components/nc/cx";
import { PauseIcon, PlayIcon } from "@/components/nc/icons";
import type { ImgAsset, VideoAsset } from "@/lib/redesign/media";
import type { Wedge } from "@/lib/redesign/types";
import { Clip, SwipeDots, useInView, useMediaQuery, usePosterOnly, type ClipPoster } from "./YourWeekMedia";
import s from "./MeetKitchen.module.css";

/* ------------------------------------------------------------------ */
/* People cards                                                        */
/* ------------------------------------------------------------------ */

export interface KitchenPerson {
  key: string;
  wedge: Wedge;
  /** Small caps label above the name, e.g. "Kitchen". */
  role: string;
  /** Role label or the person's real name (never invent names). */
  name: string;
  cred: { text: string; strong?: string; after?: string };
  line: string;
  still: ClipPoster;
  clip: { src: string; label: string };
  /** Real dish macros for the Head Nutritionist sign-off card. */
  signoff?: { title: string; kcal: number; protein: number; carbs: number; fat: number };
}

function SignoffCard({ dish }: { dish: NonNullable<KitchenPerson["signoff"]> }) {
  const style = { "--nc-p": dish.protein, "--nc-c": dish.carbs, "--nc-f": dish.fat } as CSSProperties;
  return (
    <div className={s.signoff}>
      <div className={s.signed}>
        <span className={s.tick} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <span>
          <b>Macros signed off</b>
          <small>
            {dish.title} · {dish.kcal} kcal
          </small>
        </span>
      </div>
      <div
        className="nc-macro-bar"
        style={style}
        role="img"
        aria-label={`${dish.protein} g protein, ${dish.carbs} g carbs, ${dish.fat} g fat`}
      >
        <span className="nc-p" />
        <span className="nc-c" />
        <span className="nc-f" />
      </div>
      <div className={cx("nc-macro-legend", s.legend)} aria-hidden="true">
        <span className="nc-macro nc-macro--p">
          <b>{dish.protein}g</b> protein
        </span>
        <span className="nc-macro nc-macro--c">
          <b>{dish.carbs}g</b> carbs
        </span>
        <span className="nc-macro nc-macro--f">
          <b>{dish.fat}g</b> fat
        </span>
      </div>
    </div>
  );
}

function PersonCard({ person }: { person: KitchenPerson }) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  const [plays, setPlays] = useState(0);
  const inView = useInView(mediaRef, { threshold: 0.4 });
  const posterOnly = usePosterOnly();

  const start = () => {
    if (posterOnly) return;
    setPlays((n) => n + 1);
    setPlaying(true);
  };
  const stop = () => {
    setPlaying(false);
    if (barRef.current) barRef.current.style.transform = "scaleX(0)";
  };

  return (
    <li className={cx(s.person, `nc-w-${person.wedge}`, playing && inView && s.isPlaying)}>
      <div
        ref={mediaRef}
        className={s.media}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") start();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") stop();
        }}
      >
        <Clip
          video={person.clip.src}
          poster={person.still}
          play={playing && inView}
          restartKey={plays}
          loop={false}
          sizes="(max-width: 767px) 78vw, (max-width: 1279px) 32vw, 410px"
          className={s.still}
          onTime={(t, d) => {
            if (barRef.current && d) barRef.current.style.transform = `scaleX(${Math.min(1, t / d)})`;
          }}
          onEnded={stop}
        />
        {person.signoff ? <SignoffCard dish={person.signoff} /> : null}
        {posterOnly ? null : (
          <button
            type="button"
            className={s.mediaBtn}
            aria-pressed={playing}
            aria-label={`${playing ? "Stop" : "Play"} clip: ${person.clip.label}`}
            onClick={() => (playing ? stop() : start())}
          >
            <span className={s.chip}>
              <i aria-hidden="true">{playing ? <PauseIcon /> : <PlayIcon />}</i>
              {person.clip.label}
            </span>
          </button>
        )}
        <span className={s.clipbar} aria-hidden="true">
          <i ref={barRef} />
        </span>
      </div>
      <div className={s.personBody}>
        <p className={s.role}>{person.role}</p>
        <h3 className={s.name}>{person.name}</h3>
        <p className={s.cred}>
          {person.cred.text}
          {person.cred.strong ? <b>{person.cred.strong}</b> : null}
          {person.cred.after ?? null}
        </p>
        <p className={s.line}>{person.line}</p>
      </div>
    </li>
  );
}

/** Three people cards; a swipe row with dots on phones. */
export function MeetKitchenPeople({ people }: { people: KitchenPerson[] }) {
  return (
    <>
      <ul className={s.people} id="kt-people">
        {people.map((p) => (
          <PersonCard key={p.key} person={p} />
        ))}
      </ul>
      <SwipeDots className={s.dots} targetId="kt-people" label="People" labels={people.map((p) => p.name)} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll-scrubbed plating clip                                        */
/* ------------------------------------------------------------------ */

const STAGES = ["Sear", "Rest", "Slice", "Plate", "Garnish"] as const;
/** Crops of the plating still that stand in for each stage. */
const FRAME_CROPS: { origin: string; zoom: number }[] = [
  { origin: "44% 60%", zoom: 3 },
  { origin: "40% 56%", zoom: 2 },
  { origin: "36% 64%", zoom: 2.6 },
  { origin: "50% 50%", zoom: 1.05 },
  { origin: "47% 40%", zoom: 2.8 },
];
const FPS = 24;
/** chef-plating clips are 10 s (updated from the video once metadata loads). */
const CLIP_SECONDS = 10;
const MOBILE = "(max-width: 767px)";

const fmt = (sec: number) => `00:${sec.toFixed(1).padStart(4, "0")}`;
const stageOf = (p: number) => Math.min(STAGES.length - 1, Math.floor(p * (STAGES.length - 1) + 0.001));

export function MeetKitchenScrub({
  wide,
  tall,
  still,
  dishTitle,
}: {
  /** 16:9 all-intra clip, scrubbed by scroll (≥768px). */
  wide: VideoAsset;
  /** 9:16 clip that plays when centred (phones). */
  tall: VideoAsset;
  /** Still used for the stage filmstrip. */
  still: ImgAsset;
  dishTitle: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const isMobile = useMediaQuery(MOBILE);
  const posterOnly = usePosterOnly();
  const centred = useInView(frameRef, { threshold: 0.6 });
  const durationRef = useRef(CLIP_SECONDS);

  /** Writes the scrubber UI straight to the DOM (runs every animation frame while scrolling). */
  const paint = useRef((p: number) => {
    const d = durationRef.current;
    frameRef.current?.style.setProperty("--scrub", p.toFixed(4));
    if (timeRef.current) timeRef.current.textContent = fmt(p * d);
    if (countRef.current) countRef.current.textContent = `Frame ${Math.round(p * d * FPS)} / ${Math.round(d * FPS)}`;
    trackRef.current?.setAttribute("aria-valuenow", String(Math.round(p * 100)));
    setStage(stageOf(p));
  });

  // Desktop: scroll position → currentTime (rAF-throttled; one seek at a time).
  useEffect(() => {
    const frame = frameRef.current;
    const video = videoRef.current;
    if (isMobile || posterOnly || !frame || !video) return;
    let raf = 0;
    let loaded = false;
    const progress = () => {
      const r = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    };
    const tick = () => {
      raf = 0;
      const p = progress();
      paint.current(p);
      const d = video.duration;
      if (!d || video.readyState < 1) return;
      if (video.seeking) return; // "seeked" reschedules
      const t = p * (d - 1 / FPS);
      if (Math.abs(video.currentTime - t) > 0.5 / FPS) video.currentTime = t;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMeta = () => {
      if (video.duration) durationRef.current = video.duration;
      schedule();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !loaded) {
          loaded = true;
          video.preload = "auto";
          video.load();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(frame);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    video.addEventListener("seeked", schedule);
    video.addEventListener("loadedmetadata", onMeta);
    schedule();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      video.removeEventListener("seeked", schedule);
      video.removeEventListener("loadedmetadata", onMeta);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isMobile, posterOnly]);

  const scrubbing = !isMobile && !posterOnly;

  return (
    <div ref={frameRef} className={s.scrub}>
      <div className={s.scrubMedia}>
        {isMobile ? (
          <Clip
            video={tall.src}
            poster={{ src: tall.poster, width: tall.width, height: tall.height, alt: "" }}
            play={centred && !userPaused}
            sizes="(max-width: 767px) 92vw, 1px"
            onTime={(t, d) => {
              if (d) {
                durationRef.current = d;
                paint.current(t / d);
              }
            }}
          />
        ) : (
          <>
            <Image
              src={wide.poster}
              alt=""
              fill
              sizes="(max-width: 1023px) 92vw, 1280px"
              className="object-cover"
            />
            <video
              ref={videoRef}
              className={cx(s.scrubVideo, ready && scrubbing && s.isReady)}
              src={wide.src}
              muted
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              tabIndex={-1}
              onLoadedData={() => setReady(true)}
            />
          </>
        )}
      </div>

      <div className={s.scrubCopy}>
        <span className={cx("nc-eyebrow", s.scrubEyebrow)}>{scrubbing ? "Scroll to plate" : "Hands-only plating"}</span>
        <h3 className="nc-h2">
          One steak, plated <em>frame by frame.</em>
        </h3>
        <p>
          Our head chef’s hands plating the {dishTitle}, exactly as it reaches you.
          {scrubbing ? " Scroll to scrub through every frame." : null}
        </p>
      </div>

      <div className={s.film}>
        <p className={s.filmHead}>
          Stage {stage + 1} of {STAGES.length} · <b>{STAGES[stage]}</b>
        </p>
        <ol aria-label="Plating stages">
          {STAGES.map((name, i) => (
            <li
              key={name}
              className={cx(i <= stage && s.isDone, i === stage && s.isCurrent)}
              aria-current={i === stage ? "step" : undefined}
            >
              <span className={s.frame}>
                <Image
                  src={still.srcSm}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                  style={{ transform: `scale(${FRAME_CROPS[i].zoom})`, transformOrigin: FRAME_CROPS[i].origin }}
                />
              </span>
              <span>
                <em>{String(i + 1).padStart(2, "0")}</em>
                {name}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.scrubber} role="group" aria-label="Plating clip progress">
        {scrubbing ? (
          <span className={s.hint} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
            Scroll
          </span>
        ) : null}
        <div
          ref={trackRef}
          className={s.track}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Plating progress"
        >
          <span className={s.rail} />
          <span className={s.fill} />
          <span className={s.knob} />
          <ol className={s.steps} aria-hidden="true">
            {STAGES.map((name, i) => (
              <li key={name} className={cx(i <= stage && s.isDone)}>
                {name}
              </li>
            ))}
          </ol>
        </div>
        <span className={s.time}>
          <span>
            <b ref={timeRef}>00:00.0</b> / {fmt(CLIP_SECONDS)}
          </span>
          <span ref={countRef} className={s.frameCount}>
            Frame 0 / {CLIP_SECONDS * FPS}
          </span>
        </span>
        {isMobile && !posterOnly ? (
          <button
            type="button"
            className={s.mPause}
            aria-pressed={userPaused}
            aria-label={userPaused ? "Play plating clip" : "Pause plating clip"}
            onClick={() => setUserPaused((v) => !v)}
          >
            {userPaused ? <PlayIcon /> : <PauseIcon />}
          </button>
        ) : null}
      </div>
    </div>
  );
}
