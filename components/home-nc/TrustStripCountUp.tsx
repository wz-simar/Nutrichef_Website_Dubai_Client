"use client";

import { useEffect, useRef } from "react";

const format = (v: number, dec: number) => v.toFixed(dec);

/**
 * Number that counts up once when scrolled into view. The server HTML always holds the
 * final value (crawlable, correct without JS); it only resets to 0 if it starts off screen,
 * so nobody sees the number jump backwards. Reduced motion: static.
 */
export function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already visible: keep the final value

    el.textContent = format(0, decimals);
    let frame = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / 1200);
          el.textContent = format(to * (1 - Math.pow(1 - k, 4)), decimals);
          if (k < 1) frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.cancelAnimationFrame(frame);
      el.textContent = format(to, decimals);
    };
  }, [to, decimals]);

  return <span ref={ref}>{format(to, decimals)}</span>;
}
