"use client";
/**
 * "Watch a day" band under the day preview (mockup 07, V14 slot).
 * At rest: beet gradient + a film strip of real dish cut-outs + a play button.
 * Pressed: the band becomes a small player that runs the existing brand clips in order
 * (cooked fresh → at your door), each a muted VideoLoop with its own pause control.
 * No autoplay before the visitor asks; reduced motion / Save-Data show the posters only.
 *
 * The clips are placeholder footage (V14 is still to be shot), so the band is labelled
 * "Sample footage†" in both states and DayPreview only renders it while SHOW_SAMPLES is on.
 */
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { cx } from "@/components/nc/cx";
import { CloseIcon } from "@/components/nc/icons";
import { Tbc } from "@/components/nc/Tbc";
import { VideoLoop } from "@/components/nc/VideoLoop";
import { videoSources, type VideoName } from "@/lib/redesign/media";
import type { Dish } from "@/lib/redesign/types";
import s from "./DayPreview.module.css";

interface Clip {
  name: VideoName;
  title: string;
  /** What the clip shows (aria-label of the video). */
  label: string;
}

/**
 * Existing media only (lib/redesign/media.ts). Swap the files to change the footage.
 * "how-deliver" is the door hand-over without text in the frame (week-delivery-16x10 has
 * "At your door before 10 AM" baked in, which repeated the chapter title).
 */
const CLIPS: readonly Clip[] = [
  { name: "made-fresh", title: "Cooked fresh", label: "Sample footage: a finished dish being plated in the kitchen" },
  {
    name: "how-deliver",
    title: "At your door before 10 AM",
    label: "Sample footage: a chilled NutriChef bag handed over at the door in the morning",
  },
];

/** Shown on the band in both states until NutriChef's own footage replaces the clips. */
function SampleTag() {
  return (
    <>
      <Tbc>Sample footage</Tbc> · to be replaced
    </>
  );
}

export function DayPreviewReel({ strip }: { strip: Pick<Dish, "id" | "cutout">[] }) {
  const [open, setOpen] = useState(false);
  const [clip, setClip] = useState(0);
  const panelId = useId();
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) openRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  if (!open) {
    return (
      <div className={cx("nc-ph nc-ph--gradient nc-w-beet", s.reel)}>
        <button
          ref={openRef}
          type="button"
          className={s.reelCta}
          onClick={() => {
            setClip(0);
            setOpen(true);
          }}
        >
          <span className="nc-ph__play" aria-hidden="true" />
          <b>
            Watch a day <em>kitchen to door</em>
          </b>
        </button>
        <div className={s.strip} aria-hidden="true">
          {strip.map((d) =>
            d.cutout ? (
              <Image key={d.id} src={d.cutout.src} width={d.cutout.w} height={d.cutout.h} alt="" sizes="180px" />
            ) : null,
          )}
        </div>
        <span className={cx("nc-ph__label", s.reelLabel)}>
          <b>Video</b>
          <span>
            <SampleTag />
          </span>
        </span>
      </div>
    );
  }

  const current = CLIPS[clip];
  const media = videoSources(current.name);
  return (
    <div
      id={panelId}
      role="group"
      aria-label="A day, kitchen to door"
      className={cx("nc-ph nc-ph--gradient nc-w-beet", s.reel, s.reelOpen)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <div className={s.playerSide}>
        <div className={s.playerHead}>
          <b className={s.playerTitle}>
            A day, <em>kitchen to door</em>
          </b>
          <p className={s.playerSample}>
            <SampleTag />
          </p>
        </div>
        <ol className={s.chapters}>
          {CLIPS.map((c, i) => (
            <li key={c.name}>
              <button
                type="button"
                className={s.chapter}
                aria-current={i === clip ? "step" : undefined}
                onClick={() => setClip(i)}
              >
                <span className={s.chapterNum} aria-hidden="true">
                  {i + 1}
                </span>
                {c.title}
              </button>
            </li>
          ))}
        </ol>
        <button ref={closeRef} type="button" className={s.close} onClick={() => setOpen(false)}>
          <CloseIcon aria-hidden="true" />
          Close video
        </button>
      </div>
      <div className={s.frame}>
        <VideoLoop
          key={current.name}
          src={media.src}
          poster={media.poster}
          width={media.width}
          height={media.height}
          label={current.label}
          loop={false}
          restartOnPlay
          pauseButton
          threshold={0.5}
          onEnded={() => setClip((c) => (c + 1) % CLIPS.length)}
          className={s.video}
          videoClassName={s.videoMedia}
        />
      </div>
    </div>
  );
}
