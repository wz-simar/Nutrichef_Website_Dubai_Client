"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { VideoLoop } from "@/components/nc/VideoLoop";
import type { VideoAsset } from "@/lib/redesign/media";
import type { DishCutout } from "@/lib/redesign/types";
import styles from "./DishPage.module.css";

type View = "cut" | "photo" | "loop";

/**
 * Hero stage + view switcher (cut-out · studio photo · video loop).
 * The plate, seal and glass chip are server-rendered and passed as children;
 * this island only toggles the view and mounts the video on demand.
 */
export function DishStage({
  title,
  cutout,
  photoUrl,
  video,
  videoCaption,
  children,
}: {
  title: string;
  cutout?: DishCutout;
  photoUrl: string | null;
  video?: VideoAsset;
  /** What the footage shows (the reel caption from samples.ts), for the player's label. */
  videoCaption?: string;
  children: ReactNode;
}) {
  const [view, setView] = useState<View>("cut");

  const views: { key: View; label: string }[] = [];
  if (cutout) views.push({ key: "cut", label: "Cut-out view" });
  if (cutout && photoUrl) views.push({ key: "photo", label: "Studio photo" });
  if (video) views.push({ key: "loop", label: "Play the dish video" });
  if (!cutout && video) views.unshift({ key: "cut", label: "Photo view" });

  return (
    <div className={styles.stageWrap}>
      <div className={styles.stage} data-view={view}>
        {children}
        {view === "photo" && photoUrl ? (
          <div className={styles.discMedia}>
            <Image src={photoUrl} alt="" fill sizes="(max-width: 1023px) 80vw, 560px" />
          </div>
        ) : null}
        {view === "loop" && video ? (
          <div className={styles.discMedia}>
            <VideoLoop src={video.src} poster={video.poster} width={video.width} height={video.height} label={videoCaption ? `${title} video: ${videoCaption}` : `${title} video`} className="h-full w-full" />
          </div>
        ) : null}
      </div>
      {views.length > 1 ? (
        <div className={styles.thumbs} role="group" aria-label="Dish views">
          {views.map((v) => (
            <button
              key={v.key}
              type="button"
              className={[styles.thumb, v.key === "photo" && styles.thumbPhoto, v.key === "loop" && styles.thumbLoop].filter(Boolean).join(" ")}
              aria-pressed={view === v.key}
              aria-label={v.label}
              onClick={() => setView(v.key)}
            >
              {v.key === "cut" && cutout ? <Image src={cutout.src} width={cutout.w} height={cutout.h} alt="" sizes="72px" /> : null}
              {v.key === "cut" && !cutout && photoUrl ? <Image src={photoUrl} width={120} height={120} alt="" sizes="72px" className="h-full w-full object-cover" /> : null}
              {v.key === "photo" && photoUrl ? <Image src={photoUrl} width={160} height={160} alt="" sizes="80px" /> : null}
              {v.key === "loop" && video ? <Image src={video.poster} width={72} height={128} alt="" sizes="80px" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
