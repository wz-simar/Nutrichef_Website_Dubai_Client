"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, PauseIcon, PlayIcon } from "@/components/nc/icons";
import styles from "./ReelsWall.module.css";
import { dishThumb, ReelAvatar, ReelName, usePosterOnly, type ReelItem } from "./ReelsWallParts";
import { ReelsWallViewer } from "./ReelsWallViewer";

/* ---------- card video (mounted on first hover) ------------------------ */

function CardVideo({ src, poster, playing }: { src: string; poster: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) {
      v.muted = true;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => setShown(false));
    } else if (!v.paused) {
      v.pause();
    }
  }, [playing]);

  return (
    <>
      <video
        ref={ref}
        className={cx(styles.video, shown && styles.videoOn)}
        src={src}
        poster={poster}
        muted
        playsInline
        loop
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setShown(true)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (barRef.current && v.duration) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
        }}
      />
      <span className={cx(styles.prog, playing && shown && styles.progOn)} aria-hidden="true">
        <i ref={barRef} />
      </span>
    </>
  );
}

/* ---------- one card ---------------------------------------------------- */

function ReelCard({
  item,
  index,
  total,
  dup,
  playing,
  armed,
  posterOnly,
  onActivate,
  onDeactivate,
  onOpen,
}: {
  item: ReelItem;
  index: number;
  total: number;
  dup: boolean;
  playing: boolean;
  armed: boolean;
  posterOnly: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onOpen: (trigger: HTMLElement) => void;
}) {
  const thumb = item.dish ? dishThumb(item.dish) : null;
  const tab = dup ? -1 : undefined;

  return (
    <li
      className={cx(styles.reel, `nc-w-${item.wedge}`, playing && styles.isPlaying)}
      onPointerEnter={(e) => e.pointerType === "mouse" && onActivate()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onDeactivate()}
      onFocus={onActivate}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onDeactivate();
      }}
    >
      <Image
        className={styles.img}
        src={item.poster}
        alt=""
        fill
        sizes="(max-width: 767px) 148px, 252px"
      />
      {armed && !posterOnly ? <CardVideo src={item.src} poster={item.poster} playing={playing} /> : null}

      <button
        type="button"
        className={styles.open}
        tabIndex={tab}
        aria-label={`Watch reel ${index + 1} of ${total}: ${item.caption}`}
        aria-haspopup="dialog"
        onClick={(e) => onOpen(e.currentTarget)}
      />

      <div className={styles.top}>
        <ReelAvatar item={item} />
        <span className={styles.who}>
          <b>
            <ReelName item={item} />
          </b>
          <span>{item.role}</span>
        </span>
        <span className={styles.ctl} aria-hidden="true">
          {playing && !posterOnly ? <PauseIcon /> : <PlayIcon />}
        </span>
      </div>
      {playing && !posterOnly ? <span className={styles.state}>Playing · muted</span> : null}

      <div className={styles.bottom}>
        <p className={styles.cap}>{item.caption}</p>
        {item.dish ? (
          <Link className={styles.dish} href={item.dish.href} tabIndex={tab} prefetch={false}>
            <span className={styles.thumb} aria-hidden="true">
              {thumb ? <Image src={thumb.src} width={thumb.w} height={thumb.h} alt="" sizes="48px" /> : null}
            </span>
            <span className={styles.dtext}>
              <b>
                Get this dish <ArrowIcon />
              </b>
              <span>
                {item.dish.title} · {Math.round(item.dish.kcal)} kcal
              </span>
            </span>
          </Link>
        ) : null}
      </div>
    </li>
  );
}

/* ---------- the wall ---------------------------------------------------- */

const HAND = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v3.5A6.5 6.5 0 0 1 11.5 20.5h-.4a6 6 0 0 1-4.6-2.2L4 15.2a1.6 1.6 0 0 1 2.4-2.1L9 15" />
  </svg>
);
const EXPAND = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
const LINKED = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 12h7M12.5 9l3 3-3 3" />
  </svg>
);

/** The track's CSS marquee animation (not a `translate` transition that may be running too). */
function marquee(track: HTMLElement | null): Animation | undefined {
  return track?.getAnimations?.().find((a) => "animationName" in a);
}

/** Current marquee offset (px, ≤ 0) of the track. */
function trackOffset(track: HTMLElement): number {
  const t = getComputedStyle(track).transform;
  return !t || t === "none" ? 0 : new DOMMatrixReadOnly(t).m41;
}

/**
 * Auto-scrolling wall of 9:16 reel cards (desktop/tablet), a swipe row on phones.
 * Hover/focus plays that card muted; hover slows the wall and keyboard focus
 * stops it (and slides the focused card into view). Any card opens the
 * full-screen story viewer. The wall can be paused (WCAG 2.2.2); the Pause
 * control comes before the cards in tab order.
 */
export function ReelsWallClient({ items, listLabel }: { items: ReelItem[]; listLabel: string }) {
  const posterOnly = usePosterOnly();
  const wallRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [armed, setArmed] = useState<ReadonlySet<string>>(() => new Set());
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const setRate = useCallback((rate: number) => {
    const anim = marquee(trackRef.current);
    if (!anim) return;
    if (typeof anim.updatePlaybackRate === "function") anim.updatePlaybackRate(rate);
    else anim.playbackRate = rate;
  }, []);

  const activate = useCallback((id: string) => {
    setActive(id);
    setArmed((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  const openViewer = useCallback((index: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setActive(null);
    setOpen(index);
  }, []);

  const closeViewer = useCallback(() => {
    setOpen(null);
    const t = triggerRef.current;
    if (t) window.requestAnimationFrame(() => t.focus({ preventScroll: true }));
  }, []);

  // Keep the wall still while paused, while the viewer is open and while focus is inside it.
  useEffect(() => {
    const track = trackRef.current;
    const anim = marquee(track);
    if (!track || !anim) return;
    if (!focused) track.style.translate = "";
    if (paused || open !== null || focused) anim.pause();
    else anim.play();
  }, [paused, open, focused]);

  /** Moves the (stopped) marquee so the keyboard-focused card sits inside the edge masks. */
  const reveal = useCallback((target: HTMLElement) => {
    const wall = wallRef.current;
    const track = trackRef.current;
    const anim = marquee(track);
    const card = target.closest("li");
    if (!wall || !track || !anim || !card) return; // phones / reduced motion: native scrolling
    wall.scrollLeft = 0; // focus may scroll the clipped wall; the offset lives in the transform
    const w = wall.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const edge = w.width * 0.06;
    let delta = 0;
    if (c.left < w.left + edge) delta = w.left + edge - c.left;
    else if (c.right > w.right - edge) delta = w.right - edge - c.right;
    if (!delta) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const distance = track.offsetWidth / 2 + gap / 2;
    const duration = Number(anim.effect?.getComputedTiming().duration) || 0;
    if (!distance || !duration) return;
    const nudge = parseFloat(track.style.translate) || 0;
    const next = Math.max(-distance, trackOffset(track) + nudge + delta);
    // The loop starts flush with the left edge: the first cards need a small extra nudge
    // (`translate`, reset on blur) to clear the edge mask.
    anim.currentTime = (Math.max(0, -next) / distance) * duration;
    track.style.translate = next > 0 ? `${Math.round(next)}px 0` : "";
  }, []);

  const onWallFocus = useCallback(
    (e: FocusEvent<HTMLDivElement>) => {
      setFocused(true);
      const target = e.target;
      if (target instanceof HTMLElement && target.matches(":focus-visible")) {
        window.requestAnimationFrame(() => reveal(target));
      }
    },
    [reveal],
  );

  const onWallBlur = useCallback((e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  }, []);

  const renderSet = (dup: boolean) =>
    items.map((item, i) => {
      const id = `${dup ? "b" : "a"}${i}`;
      return (
        <ReelCard
          key={id}
          item={item}
          index={i}
          total={items.length}
          dup={dup}
          playing={active === id}
          armed={armed.has(id)}
          posterOnly={posterOnly}
          onActivate={() => activate(id)}
          onDeactivate={() => setActive((cur) => (cur === id ? null : cur))}
          onOpen={(el) => openViewer(i, el)}
        />
      );
    });

  const pauseControl = (
    <button
      type="button"
      className={cx("nc-btn nc-btn-secondary nc-btn-sm", styles.pause)}
      aria-pressed={paused}
      onClick={() => setPaused((p) => !p)}
    >
      {paused ? <PlayIcon /> : <PauseIcon />}
      <span>{paused ? "Play wall" : "Pause wall"}</span>
    </button>
  );

  return (
    <>
      {/* The foot row comes first in the DOM so "Pause wall" is reached before the moving cards;
          CSS order puts it back under the wall. */}
      <div className={styles.wallWrap}>
        <div className={cx("nc-container", styles.footWrap)}>
          <div className={styles.foot}>
            <ul className={styles.hints} aria-label="How the reels work">
              <li className="nc-chip nc-chip--stone">{HAND}Hover to play, muted</li>
              <li className="nc-chip nc-chip--stone">{EXPAND}Click to watch full screen</li>
              <li className="nc-chip nc-chip--stone">{LINKED}Every reel links to its dish</li>
            </ul>
            {pauseControl}
          </div>
        </div>

        <div
          ref={wallRef}
          className={cx(styles.wall, (paused || open !== null || focused) && styles.wallPaused)}
          onPointerEnter={(e) => e.pointerType === "mouse" && setRate(0.2)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setRate(1)}
          onFocus={onWallFocus}
          onBlur={onWallBlur}
          style={{ "--reel-dur": `${items.length * 10}s` } as CSSProperties}
        >
          <div className={styles.track} ref={trackRef}>
            <ul className={styles.set} aria-label={listLabel}>
              {renderSet(false)}
            </ul>
            <ul className={cx(styles.set, styles.setDup)} aria-hidden="true">
              {renderSet(true)}
            </ul>
          </div>
        </div>
      </div>

      {open !== null ? (
        <ReelsWallViewer items={items} index={open} onIndex={setOpen} onClose={closeViewer} posterOnly={posterOnly} />
      ) : null}
    </>
  );
}
