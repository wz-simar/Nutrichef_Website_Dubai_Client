"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { cx } from "@/components/nc/cx";
import { ArrowIcon, CloseIcon, WhatsAppIcon } from "@/components/nc/icons";
import { KcalPill } from "@/components/nc/KcalPill";
import { Macros } from "@/components/nc/Macros";
import { whatsappLink } from "@/lib/site-config";
import styles from "./ReelsWall.module.css";
import { dishThumb, ReelAvatar, ReelName, type ReelItem } from "./ReelsWallParts";
import { NS } from "@/lib/redesign/routes";

const SWIPE_PX = 44;

function ChevronIcon({ dir }: { dir: "left" | "right" | "up" }) {
  const d = dir === "left" ? "m15 6-6 6 6 6" : dir === "right" ? "m9 6 6 6-6 6" : "m6 14 6-6 6 6";
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M12 3v12M7.5 7.5 12 3l4.5 4.5" />
    </svg>
  );
}

/**
 * Full-screen story viewer (native modal <dialog>: focus is trapped, Esc closes,
 * the page behind is inert). Progress bars per reel, swipe / tap / arrow keys
 * between reels, a pinned "Get this dish" CTA. Video is always muted.
 */
export function ReelsWallViewer({
  items,
  index,
  onIndex,
  onClose,
  posterOnly,
}: {
  items: ReelItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  posterOnly: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const swipe = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [sharedKey, setSharedKey] = useState<string | null>(null);
  const capId = useId();
  const item = items[index];
  const total = items.length;
  const thumb = item.dish ? dishThumb(item.dish) : null;
  const shared = sharedKey === item.key;

  const go = useCallback((delta: number) => onIndex((index + delta + total) % total), [index, total, onIndex]);

  // Open as a modal once; lock page scroll while open.
  useEffect(() => {
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) dlg.showModal();
    closeRef.current?.focus();
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
      if (dlg?.open) dlg.close();
    };
  }, []);

  // Start each reel from the top (muted, inline).
  useEffect(() => {
    if (barRef.current) barRef.current.style.transform = "scaleX(0)";
    const v = videoRef.current;
    if (!v || posterOnly) return;
    v.muted = true;
    v.currentTime = 0;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => undefined);
  }, [index, posterOnly]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      go(-1);
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1);
    } else if (dy < -SWIPE_PX) {
      go(1);
    } else if (dy > SWIPE_PX * 2) {
      onClose();
    } else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      // Tap: left third = previous, right third = next (story convention).
      const box = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      if (x < 0.3) go(-1);
      else if (x > 0.7) go(1);
    }
  };

  const share = async () => {
    if (!item.dish) return;
    const url = new URL(item.dish.href, window.location.origin).toString();
    try {
      if (navigator.share) await navigator.share({ title: item.dish.title, text: item.caption, url });
      else {
        await navigator.clipboard.writeText(url);
        setSharedKey(item.key);
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={cx("nc", styles.viewer)}
      aria-labelledby={capId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.vStage}>
      <div className={cx(styles.vFrame, `nc-w-${item.wedge}`)}>
        <div
          className={styles.vMedia}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
        >
          <Image key={`p-${item.key}`} className={styles.vPoster} src={item.poster} alt="" fill sizes="(max-width: 767px) 100vw, 480px" />
          {posterOnly ? null : (
            <video
              key={item.key}
              ref={videoRef}
              className={styles.vVideo}
              src={item.src}
              poster={item.poster}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              tabIndex={-1}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (barRef.current && v.duration) barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
              }}
              onEnded={() => go(1)}
            />
          )}
        </div>

        <div className={styles.vSegs} aria-hidden="true">
          {items.map((it, i) => (
            <i key={it.key} className={cx(i < index && styles.segDone)}>
              {i === index ? <b ref={barRef} className={cx(posterOnly && styles.segFull)} /> : null}
            </i>
          ))}
        </div>
        <p className="nc-sr-only" aria-live="polite">
          Reel {index + 1} of {total}
        </p>

        <div className={styles.vBar}>
          <ReelAvatar item={item} className={styles.vAv} />
          <span className={styles.who}>
            <b>
              <ReelName item={item} />
            </b>
            <span>{item.role}</span>
          </span>
          <button type="button" className={styles.vBtn} onClick={onClose} aria-label="Close reels" ref={closeRef}>
            <CloseIcon />
          </button>
        </div>

        <div className={styles.vBottom}>
          <div>
            {item.dish ? <KcalPill kcal={item.dish.kcal} dark className={styles.vKcal} /> : null}
            <h2 id={capId} className={styles.vCap}>
              {item.caption}
            </h2>
          </div>
          {item.dish ? (
            <Link className={cx("nc-glass nc-glass--dark", styles.vGlass)} href={item.dish.href} prefetch={false}>
              <span className="nc-glass__thumb" aria-hidden="true">
                {thumb ? <Image src={thumb.src} width={thumb.w} height={thumb.h} alt="" sizes="52px" /> : null}
              </span>
              <span className="nc-glass__text">
                <b>{item.dish.title}</b>
                {item.dish.macrosKnown ? (
                  <Macros protein={item.dish.protein} carbs={item.dish.carbs} fat={item.dish.fat} className={styles.vMacros} />
                ) : (
                  <span>{Math.round(item.dish.kcal)} kcal</span>
                )}
              </span>
            </Link>
          ) : null}
          <div className={styles.vCta}>
            {item.dish ? (
              <Link className="nc-btn nc-btn-light" href={item.dish.href} prefetch={false}>
                Get this dish <ArrowIcon className="nc-arrow" />
              </Link>
            ) : (
              <Link className="nc-btn nc-btn-light" href={NS.plans} prefetch={false}>
                Build my plan <ArrowIcon className="nc-arrow" />
              </Link>
            )}
            {item.dish ? (
              <button
                type="button"
                className={cx("nc-btn nc-btn-icon", styles.vGhost)}
                onClick={share}
                aria-label={shared ? "Link copied" : `Share ${item.dish.title}`}
              >
                <ShareIcon />
              </button>
            ) : null}
            <a
              className={cx("nc-btn nc-btn-icon", styles.vGhost)}
              href={whatsappLink(`Hi NutriChef, I saw your reel "${item.caption}" and I'd like to know more.`)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ask about this on WhatsApp (opens in a new tab)"
            >
              <WhatsAppIcon />
            </a>
          </div>
          <p className={styles.vHint} aria-hidden="true">
            <ChevronIcon dir="up" />
            <span className={styles.vHintTouch}>Swipe for the next reel</span>
            <span className={styles.vHintKeys}>Use the arrow keys for the next reel</span>
          </p>
        </div>
      </div>

        <button type="button" className={cx(styles.vNav, styles.vPrev)} onClick={() => go(-1)} aria-label="Previous reel">
          <ChevronIcon dir="left" />
        </button>
        <button type="button" className={cx(styles.vNav, styles.vNext)} onClick={() => go(1)} aria-label="Next reel">
          <ChevronIcon dir="right" />
        </button>
      </div>
    </dialog>
  );
}
