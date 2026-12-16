"use client";

import { useCallback, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { PauseIcon, PlayIcon } from "@/components/nc/icons";
import type { VideoAsset } from "@/lib/redesign/media";
import type { Wedge } from "@/lib/redesign/types";
import { Clip, useInView, useMediaQuery, useReducedMotion } from "./YourWeekMedia";
import s from "./YourWeek.module.css";

type RowIcon = "clipboard" | "swap" | "calendar" | "clock";

export interface YourWeekRow {
  key: string;
  wedge: Wedge;
  icon: RowIcon;
  title: string;
  desc: string;
  /** Adds the † that points at the "in-app ships with the redesign" footnote. */
  appNote?: boolean;
  /** Small label on the clip, e.g. "Macros". */
  tag: string;
  caption: string;
  /** The clip already carries this caption as a lower third. */
  captionBaked?: boolean;
  /** Poster alt text. */
  alt: string;
  /** 16:10 clip for the desktop stage. */
  wide: VideoAsset;
  /** 9:16 clip for the phone accordion. */
  tall: VideoAsset;
  /** object-position inside the 4:3 stage so the baked UI stays in frame. */
  stagePos: string;
}

/** Auto-advance interval: matches the 7 s clips. */
const ROW_MS = 7000;
const MOBILE = "(max-width: 767px)";

function Icon({ name }: { name: RowIcon }) {
  const p = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "clipboard":
      return (
        <svg {...p}>
          <path d="M9 4h6v3H9z" />
          <path d="M15 5.5h2.5A1.5 1.5 0 0 1 19 7v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5V7a1.5 1.5 0 0 1 1.5-1.5H9" />
          <path d="m8.8 14 2.3 2.3 4.4-4.6" />
        </svg>
      );
    case "swap":
      return (
        <svg {...p}>
          <path d="M7 4 3.5 7.5 7 11" />
          <path d="M3.5 7.5H17" />
          <path d="m17 13 3.5 3.5L17 20" />
          <path d="M20.5 16.5H7" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...p}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4M10.2 13.5v4M13.8 13.5v4" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
  }
}

const pad = (n: number) => String(n).padStart(2, "0");

function Caption({ row, index, hidden }: { row: YourWeekRow; index: number; hidden?: boolean }) {
  if (row.captionBaked || hidden) return <p className="nc-sr-only">{row.caption}</p>;
  return (
    <p className={s.cap}>
      <small>
        {pad(index + 1)} · {row.tag}
      </small>
      <span>{row.caption}</span>
    </p>
  );
}

function PauseToggle({ paused, onToggle, className }: { paused: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={cx(s.pause, className)}
      aria-pressed={paused}
      aria-label={paused ? "Play clips" : "Pause clips"}
      onClick={onToggle}
    >
      {paused ? <PlayIcon /> : <PauseIcon />}
    </button>
  );
}

/** Rows (desktop: auto-advancing list; phones: accordion with inline 9:16 clip) + the desktop stage. */
export function YourWeekClient({ rows, intro, foot }: { rows: YourWeekRow[]; intro: ReactNode; foot: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  /** Bumped on every activation: restarts the progress bar and the clip. */
  const [cycle, setCycle] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const reduce = useReducedMotion();
  const isMobile = useMediaQuery(MOBILE);
  const sectionInView = useInView(sectionRef, { threshold: 0.2 });
  const stageInView = useInView(stageRef, { threshold: 0.35 });

  const paused = userPaused || reduce;
  const running = !paused && sectionInView;

  const select = useCallback(
    (i: number) => {
      setActive((i + rows.length) % rows.length);
      setCycle((c) => c + 1);
    },
    [rows.length],
  );

  const onBarEnd = useCallback(() => {
    if (reduce || isMobile) return;
    select(active + 1);
  }, [reduce, isMobile, select, active]);

  const row = rows[active];
  const vars = { "--yw-w": `var(--nc-${row.wedge})`, "--yw-dur": `${ROW_MS}ms` } as CSSProperties;
  const toggle = () => setUserPaused((v) => !v);

  return (
    <section
      ref={sectionRef}
      id="your-week"
      aria-labelledby="yw-title"
      className={cx("nc-section", s.yw, paused && s.isPaused, !sectionInView && s.isOffscreen, reduce && s.isStatic)}
      style={vars}
    >
      <div className={cx("nc-container", s.grid)}>
        <div className={s.copy}>
          {intro}

          <ul className={s.rows}>
            {rows.map((r, i) => {
              const on = i === active;
              const bodyId = `yw-body-${r.key}`;
              return (
                <li key={r.key} className={cx(s.row, on && s.isActive, `nc-w-${r.wedge}`)}>
                  <h3 className={s.rowH}>
                    <button
                      type="button"
                      className={s.head}
                      aria-expanded={on}
                      aria-controls={bodyId}
                      onClick={() => {
                        if (!on) select(i);
                      }}
                    >
                      <span className={s.ico}>
                        <Icon name={r.icon} />
                      </span>
                      <span className={s.title}>{r.title}</span>
                      <span className={s.num} aria-hidden="true">
                        {pad(i + 1)}
                      </span>
                      <span className={s.plus} aria-hidden="true" />
                    </button>
                  </h3>
                  <div className={s.body} id={bodyId}>
                    <div className={s.inner}>
                      <p className={s.desc}>
                        {r.desc}
                        {r.appNote ? (
                          <sup className={s.mark} aria-hidden="true">
                            †
                          </sup>
                        ) : null}
                      </p>
                      {/* Phones: the open row plays its 9:16 clip inline. */}
                      <div className={s.rowMedia}>
                        <figure className={s.mslide}>
                          <Clip
                            video={r.tall.src}
                            poster={{ src: r.tall.poster, width: r.tall.width, height: r.tall.height, alt: r.alt }}
                            play={isMobile && on && running}
                            restartKey={on ? cycle : undefined}
                            sizes="(max-width: 767px) 90vw, 1px"
                          />
                          <span className={s.count} aria-hidden="true">
                            <b>{pad(i + 1)}</b>
                            <span>/ {pad(rows.length)}</span>
                          </span>
                          {reduce ? null : <PauseToggle paused={paused} onToggle={toggle} />}
                        </figure>
                      </div>
                    </div>
                  </div>
                  <span className={s.bar} aria-hidden="true">
                    {on && !reduce ? <i key={cycle} onAnimationEnd={onBarEnd} /> : <i />}
                  </span>
                </li>
              );
            })}
          </ul>

          {foot}
        </div>

        {/* Desktop / tablet stage: cross-fades to the active row's 16:10 clip. */}
        <div className={s.stageCol}>
          <div className={s.stageWrap}>
            <div ref={stageRef} className={s.stage}>
              {rows.map((r, i) => {
                const on = i === active;
                return (
                  <figure key={r.key} className={cx(s.slide, on && s.isActive)} aria-hidden={on ? undefined : true}>
                    <Clip
                      video={r.wide.src}
                      poster={{
                        src: r.wide.poster,
                        width: r.wide.width,
                        height: r.wide.height,
                        alt: r.alt,
                        position: r.stagePos,
                      }}
                      videoPosition={r.stagePos}
                      play={!isMobile && on && running && stageInView}
                      restartKey={on ? cycle : undefined}
                      sizes="(max-width: 767px) 1px, (max-width: 1023px) 640px, 720px"
                      className={s.clip}
                    />
                    <Caption row={r} index={i} />
                  </figure>
                );
              })}
              <div className={s.hud}>
                <span className={s.count} aria-hidden="true">
                  <b>{pad(active + 1)}</b>
                  <span>/ {pad(rows.length)}</span>
                </span>
                {reduce ? null : <PauseToggle paused={paused} onToggle={toggle} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
