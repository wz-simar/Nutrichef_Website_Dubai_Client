"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { cx } from "@/components/nc/cx";
import { Tbc } from "@/components/nc/Tbc";
import type { DishCutout, Wedge } from "@/lib/redesign/types";
import styles from "./ReelsWall.module.css";

/** Shared types and small parts for the reels wall and its story viewer. */

export interface ReelDish {
  title: string;
  href: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  macrosKnown: boolean;
  cutout?: DishCutout;
  photoUrl: string | null;
}

export interface ReelItem {
  key: string;
  src: string;
  poster: string;
  who: "brand" | "ambassador" | "community";
  /** Handle or display name. */
  name: string;
  /** Photo avatar (ambassador); brand uses the mark, community uses initials. */
  avatar: string | null;
  role: string;
  caption: string;
  wedge: Wedge;
  dish: ReelDish | null;
}

/* ---------- shared helpers (also used by the viewer) ------------------- */

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string };

/** Reduced motion, Save-Data or 2G: show posters only, never start video. */
function readPosterOnly(): boolean {
  if (typeof window === "undefined") return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return true;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData) return true;
  return Boolean(conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType));
}

function subscribeMotion(onChange: () => void): () => void {
  const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  mq?.addEventListener?.("change", onChange);
  return () => mq?.removeEventListener?.("change", onChange);
}

export function usePosterOnly(): boolean {
  return useSyncExternalStore(subscribeMotion, readPosterOnly, () => true);
}

export function dishThumb(d: ReelDish): { src: string; w: number; h: number } | null {
  if (d.cutout) return { src: d.cutout.src, w: d.cutout.w, h: d.cutout.h };
  if (d.photoUrl) return { src: d.photoUrl, w: 400, h: 400 };
  return null;
}

function initials(handle: string): string {
  const parts = handle.replace(/^@/, "").split(/[._\s-]+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function ReelAvatar({ item, className }: { item: ReelItem; className?: string }) {
  if (item.who === "brand") {
    return (
      <span className={cx(styles.av, styles.avBrand, className)} aria-hidden="true">
        <Image src="/brand/mark-96.webp" width={48} height={48} alt="" sizes="24px" />
      </span>
    );
  }
  if (item.avatar) {
    return (
      <span className={cx(styles.av, styles.avPhoto, className)} aria-hidden="true">
        <Image src={item.avatar} width={72} height={72} alt="" sizes="40px" />
      </span>
    );
  }
  return (
    <span className={cx(styles.av, `nc-w-${item.wedge}`, className)} aria-hidden="true">
      {initials(item.name)}
    </span>
  );
}

/** Handle/name; the community handle is a sample and carries the dagger. */
export function ReelName({ item }: { item: ReelItem }) {
  return item.who === "community" ? <Tbc fallback="A NutriChef customer">{item.name}</Tbc> : <>{item.name}</>;
}
