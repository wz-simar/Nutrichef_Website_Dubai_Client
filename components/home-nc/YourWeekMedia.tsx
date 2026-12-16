"use client";

/**
 * Client media helpers shared by the "Your week", "Meet your kitchen" and
 * "How it works" sections (homepage screen 03).
 *
 * - <Clip>: lazy next/image poster + muted <video preload="none"> on top. The
 *   video only plays while the parent says so, fades in once frames arrive,
 *   and never plays under reduced motion / Save-Data / 2G.
 * - useInView, useMediaQuery, usePosterOnly, useReducedMotion: tiny hooks.
 * - <SwipeDots>: 44px dot buttons for a horizontal snap scroller.
 */
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { cx } from "@/components/nc/cx";

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string };

const REDUCED = "(prefers-reduced-motion: reduce)";

type Subscribe = (onChange: () => void) => () => void;
const subscribers = new Map<string, Subscribe>();

/** One stable subscribe function per media query (useSyncExternalStore resubscribes on identity change). */
function subscribeQuery(query: string): Subscribe {
  let sub = subscribers.get(query);
  if (!sub) {
    sub = (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    };
    subscribers.set(query, sub);
  }
  return sub;
}

/** matchMedia as state. `serverValue` is used for SSR and hydration. */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    subscribeQuery(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** prefers-reduced-motion (true on the server, so nothing animates before hydration decides). */
export function useReducedMotion(): boolean {
  return useMediaQuery(REDUCED, true);
}

function posterOnlySnapshot(): boolean {
  if (window.matchMedia(REDUCED).matches) return true;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData) return true;
  return Boolean(conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType));
}

/** True when video must never start: reduced motion, Save-Data or 2G. */
export function usePosterOnly(): boolean {
  return useSyncExternalStore(subscribeQuery(REDUCED), posterOnlySnapshot, () => true);
}

/** IntersectionObserver as state. */
export function useInView(
  ref: RefObject<Element | null>,
  { threshold = 0.35, rootMargin = "0px" }: { threshold?: number; rootMargin?: string } = {},
): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold, rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, rootMargin]);
  return inView;
}

export interface ClipPoster {
  src: string;
  width: number;
  height: number;
  /** Describes the still. Pass "" when it is decorative. */
  alt: string;
  position?: string;
}

/**
 * Poster image + muted video. The wrapper fills its positioned parent.
 * `play` is the parent's decision (active slide, in view, not paused);
 * Clip adds the reduced-motion / Save-Data guard on top.
 */
export function Clip({
  video,
  poster,
  play,
  sizes,
  restartKey,
  loop = true,
  videoPosition,
  onTime,
  onEnded,
  className,
}: {
  video: string;
  poster: ClipPoster;
  play: boolean;
  sizes: string;
  /** Change it to restart the clip from 0 on the next play. */
  restartKey?: number;
  loop?: boolean;
  videoPosition?: string;
  onTime?: (time: number, duration: number) => void;
  onEnded?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const lastRestart = useRef(restartKey);
  const [visible, setVisible] = useState(false);
  const posterOnly = usePosterOnly();
  const shouldPlay = play && !posterOnly;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (restartKey !== lastRestart.current) {
      lastRestart.current = restartKey;
      if (el.readyState > 0) el.currentTime = 0;
    }
    if (shouldPlay) {
      el.muted = true;
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => undefined);
    } else if (!el.paused) {
      el.pause();
    }
  }, [shouldPlay, restartKey]);

  const fit: CSSProperties = { objectPosition: videoPosition };

  return (
    <div className={cx("absolute inset-0 overflow-hidden", className)}>
      <Image
        src={poster.src}
        alt={poster.alt}
        fill
        sizes={sizes}
        className="object-cover"
        style={{ objectPosition: poster.position }}
      />
      <video
        ref={ref}
        className={cx(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
          visible && shouldPlay ? "opacity-100" : "opacity-0",
        )}
        style={fit}
        src={video}
        muted
        playsInline
        loop={loop}
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setVisible(true)}
        onTimeUpdate={onTime ? (e) => onTime(e.currentTarget.currentTime, e.currentTarget.duration || 0) : undefined}
        onEnded={() => {
          setVisible(false);
          onEnded?.();
        }}
      />
    </div>
  );
}

/**
 * Dot pager for a horizontal snap scroller (phones). The scroller is found
 * by id, so it can stay server-rendered.
 */
export function SwipeDots({
  targetId,
  labels,
  label,
  className,
}: {
  targetId: string;
  labels: string[];
  /** Group label, e.g. "Steps". */
  label: string;
  className?: string;
}) {
  const [current, setCurrent] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const track = document.getElementById(targetId);
    if (!track) return;
    let raf = 0;
    const sync = () => {
      raf = 0;
      const items = Array.from(track.children) as HTMLElement[];
      if (!items.length) return;
      const max = track.scrollWidth - track.clientWidth;
      const left = track.scrollLeft;
      let i = 0;
      if (left >= max - 4) i = items.length - 1;
      else {
        const base = items[0].offsetLeft;
        let best = Infinity;
        items.forEach((it, j) => {
          const d = Math.abs(it.offsetLeft - base - left);
          if (d < best) {
            best = d;
            i = j;
          }
        });
      }
      setCurrent(i);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [targetId]);

  const go = (j: number) => {
    const track = document.getElementById(targetId);
    const items = track ? (Array.from(track.children) as HTMLElement[]) : [];
    if (!track || !items[j]) return;
    track.scrollTo({ left: items[j].offsetLeft - items[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={className} role="group" aria-label={label}>
      {labels.map((l, j) => (
        <button
          key={l}
          type="button"
          aria-label={l}
          aria-current={j === current ? "true" : undefined}
          aria-controls={targetId}
          onClick={() => go(j)}
        />
      ))}
    </div>
  );
}
