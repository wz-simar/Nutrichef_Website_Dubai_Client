"use client";

import { useEffect, useState } from "react";
import { cx } from "@/components/nc/cx";

/**
 * Decorative position dots for a horizontal swipe row (aria-hidden: the row
 * itself is the content). Tracks the most visible child with an
 * IntersectionObserver; hidden by CSS where the row is not scrollable.
 */
export function ScrollDots({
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
    const row = document.getElementById(targetId);
    if (!row || !("IntersectionObserver" in window)) return;
    const items = Array.from(row.children);
    const ratios = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target, e.intersectionRatio);
        let best = 0;
        let bestRatio = -1;
        items.forEach((el, i) => {
          const r = ratios.get(el) ?? 0;
          if (r > bestRatio + 0.01) {
            best = i;
            bestRatio = r;
          }
        });
        setActive(best);
      },
      { root: row, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [targetId]);

  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={cx(i === active && activeClassName)} />
      ))}
    </div>
  );
}
