"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/nc/cx";

/**
 * Goal card list. Desktop: a staggered 3-column grid (pure CSS).
 * Phones (<768px, CSS): a scroll-snap carousel; this island only adds the
 * position dots (44px tap targets) and keeps them in sync with the scroll.
 */
export function GoalCardsTrack({
  labels,
  className,
  dotsClassName,
  dotClassName,
  activeDotClassName,
  children,
}: {
  /** One label per card, in order (used for the dot buttons' names). */
  labels: string[];
  className?: string;
  dotsClassName?: string;
  dotClassName?: string;
  activeDotClassName?: string;
  children: ReactNode;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const items = Array.from(track.children) as HTMLElement[];
        const left = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).scrollPaddingInlineStart || "0");
        let best = 0;
        let min = Infinity;
        items.forEach((el, i) => {
          const d = Math.abs(el.getBoundingClientRect().left - left);
          if (d < min) {
            min = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    track.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", update);
    };
  }, []);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    const item = track?.children[i] as HTMLElement | undefined;
    if (!track || !item) return;
    const first = track.children[0] as HTMLElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: item.offsetLeft - first.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  }, []);

  return (
    <>
      <ul ref={trackRef} className={className} aria-label="Goals">
        {children}
      </ul>
      <div className={dotsClassName} role="group" aria-label="Goal carousel position">
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            className={cx(dotClassName, i === active && activeDotClassName)}
            aria-label={`Show goal ${i + 1} of ${labels.length}: ${label}`}
            aria-current={i === active ? "true" : undefined}
            onClick={() => goTo(i)}
          >
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
    </>
  );
}
