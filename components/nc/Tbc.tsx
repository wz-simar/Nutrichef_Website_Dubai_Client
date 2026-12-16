import type { ReactNode } from "react";
import { SAMPLE_NOTE, SHOW_SAMPLES } from "@/lib/redesign/samples";
import { cx } from "./cx";

/**
 * Unverified value. Renders <span class="nc-tbc"> (dotted gold underline + †)
 * only when SHOW_SAMPLES is true; otherwise renders `fallback` (default: nothing).
 * Gate whole blocks with `if (!SHOW_SAMPLES) return null` or <SampleOnly>.
 */
export function Tbc({ children, fallback = null, className }: { children: ReactNode; fallback?: ReactNode; className?: string }) {
  if (!SHOW_SAMPLES) return <>{fallback}</>;
  return <span className={cx("nc-tbc", className)}>{children}</span>;
}

/** Renders children only when sample content is enabled. */
export function SampleOnly({ children }: { children: ReactNode }) {
  return SHOW_SAMPLES ? <>{children}</> : null;
}

/** "† Sample values …" footnote (only when samples are shown). */
export function TbcNote({ children = SAMPLE_NOTE, className }: { children?: ReactNode; className?: string }) {
  if (!SHOW_SAMPLES) return null;
  return <p className={cx("nc-tbc-note", className)}>{children}</p>;
}
