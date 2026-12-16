"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { cx } from "./cx";
import { PauseIcon, PlayIcon } from "./icons";

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string };

/** True when we should never start video (reduced motion, Save-Data, 2G). */
function prefersPosterOnly(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return true;
  return false;
}

function subscribeMotion(onChange: () => void): () => void {
  const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  mq?.addEventListener?.("change", onChange);
  return () => mq?.removeEventListener?.("change", onChange);
}

export interface VideoLoopProps {
  src: string;
  poster: string;
  width?: number;
  height?: number;
  /** Accessible description of what the clip shows. Omit for decorative clips. */
  label?: string;
  /**
   * Parent control: false pauses (e.g. inactive tab/slide). Default true:
   * play whenever the video is in view.
   */
  active?: boolean;
  /** Show the kit's round pause/play toggle (WCAG 2.2.2 for >5 s motion). */
  pauseButton?: boolean;
  /** Fraction of the video that must be visible to play. */
  threshold?: number;
  /** Restart from 0 whenever it (re)starts playing. */
  restartOnPlay?: boolean;
  /** Notifies parents (e.g. auto-advancing carousels). */
  onEnded?: () => void;
  /** Turn off looping (use with onEnded). */
  loop?: boolean;
  objectFit?: "cover" | "contain";
  className?: string;
  videoClassName?: string;
  style?: CSSProperties;
}

/**
 * Muted inline loop that only plays while on screen.
 * - preload="none" + poster: no video bytes until it is visible and allowed.
 * - prefers-reduced-motion / Save-Data / 2G → poster only, never plays.
 * - Never has sound; never autoplays off-screen.
 */
export function VideoLoop({
  src,
  poster,
  width,
  height,
  label,
  active = true,
  pauseButton,
  threshold = 0.35,
  restartOnPlay,
  onEnded,
  loop = true,
  objectFit = "cover",
  className,
  videoClassName,
  style,
}: VideoLoopProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const posterOnly = useSyncExternalStore(subscribeMotion, prefersPosterOnly, () => true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  const shouldPlay = !posterOnly && inView && active && !userPaused;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (shouldPlay) {
      if (restartOnPlay) el.currentTime = 0;
      el.muted = true;
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => setPlaying(false));
    } else if (!el.paused) {
      el.pause();
    }
  }, [shouldPlay, restartOnPlay]);

  const fit: CSSProperties = { width: "100%", height: "100%", objectFit };

  return (
    <div className={cx("relative overflow-hidden", className)} style={style}>
      <video
        ref={ref}
        className={videoClassName}
        style={fit}
        src={src}
        poster={poster}
        width={width}
        height={height}
        muted
        playsInline
        loop={loop}
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-label={label}
        aria-hidden={label ? undefined : true}
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={onEnded}
      />
      {pauseButton && !posterOnly ? (
        /* The kit's unlayered `.nc :where(button)` / `.nc :focus-visible` resets beat
           Tailwind's layered utilities, so the chip's look is marked important (`!`).
           Dark glass reads on light and dark frames alike. */
        <button
          type="button"
          onClick={() => setUserPaused((v) => !v)}
          aria-pressed={userPaused}
          aria-label={userPaused || !playing ? "Play video" : "Pause video"}
          className="absolute bottom-3 right-3 z-[3] grid h-11 w-11 place-items-center rounded-full! border! border-white/55! bg-[rgba(13,37,29,0.55)]! text-nc-cream-50! shadow-[0_6px_18px_-6px_rgba(13,37,29,0.6)] backdrop-blur-md transition-colors hover:bg-[rgba(13,37,29,0.78)]! focus-visible:outline-offset-2!"
        >
          {userPaused || !playing ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
        </button>
      ) : null}
    </div>
  );
}
