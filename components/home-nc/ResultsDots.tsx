"use client";

import { useEffect, useState } from "react";
import { cx } from "@/components/nc/cx";

/**
 * Decorative position dots for the phone snap row of testimonial cards.
 * Reads the scroll position of `targetId`; hidden from assistive tech.
 */
export function ResultsDots({
  targetId,
  count,
  className,
  activeClassName,
}: {
  targetId: string;
  count: number;
  className?: string;
  activeClassName?: string;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const first = el.firstElementChild as HTMLElement | null;
      if (!first) return;
      const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0");
      if (step > 0) setActive(Math.min(count - 1, Math.max(0, Math.round(el.scrollLeft / step))));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [targetId, count]);

  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} className={cx(i === active && activeClassName)} />
      ))}
    </div>
  );
}
