"use client";

import { useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import type { VideoAsset } from "@/lib/redesign/media";
import { Clip, useInView, usePosterOnly } from "./YourWeekMedia";
import s from "./HowItWorks.module.css";

/** 4:5 looping step clip with a "Loop" chip that pauses / resumes it. */
export function HowItWorksMedia({
  clip,
  alt,
  label,
  children,
  className,
}: {
  clip: VideoAsset;
  alt: string;
  /** What the clip shows, for the pause button label. */
  label: string;
  /** Server-rendered overlays (chips, cards). */
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { threshold: 0.5 });
  const posterOnly = usePosterOnly();
  const [paused, setPaused] = useState(false);

  return (
    <figure ref={ref} className={cx(s.media, className)}>
      <Clip
        video={clip.src}
        poster={{ src: clip.poster, width: clip.width, height: clip.height, alt }}
        play={inView && !paused}
        sizes="(max-width: 767px) 80vw, (max-width: 1279px) 32vw, 410px"
      />
      {children}
      {posterOnly ? null : (
        <button
          type="button"
          className={cx(s.loop, paused && s.isPaused)}
          aria-pressed={paused}
          aria-label={`${paused ? "Play" : "Pause"} clip: ${label}`}
          onClick={() => setPaused((v) => !v)}
        >
          {paused ? "Paused" : "Loop"}
        </button>
      )}
    </figure>
  );
}
