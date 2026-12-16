import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { PauseIcon, SampleOnly, SectionHead, Tbc, WedgeDial, cx } from "@/components/nc";
import { dishImage } from "@/lib/redesign/dish-utils";
import { findDishByTitle, pickDishes } from "@/lib/redesign/menu";
import { SAMPLE_RATING, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { Dish, Wedge } from "@/lib/redesign/types";
import { SITE_URL, whatsappLink } from "@/lib/site-config";
import { encodeQr } from "./AppBandQr";
import s from "./AppBand.module.css";
import type { HomeSectionProps } from "./types";

/**
 * Store links. No App Store / Google Play URL exists in the codebase yet, so
 * they come from env; until they are set the badges ask for the link on
 * WhatsApp and the QR code opens the website.
 */
const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL?.trim() || null;
const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim() || null;
/** One link that redirects to the right store (smart link), if there is one. */
const APP_DOWNLOAD_URL = process.env.NEXT_PUBLIC_APP_DOWNLOAD_URL?.trim() || null;

const QR_TARGET = APP_DOWNLOAD_URL ?? SITE_URL;

/** Phone-mock meals (real dishes; the titles only steer the pick). */
const PHONE_MEALS: { title: string; slot: string; wedge: Wedge; swapped?: boolean }[] = [
  { title: "Banana Choco Fuel Pancakes", slot: "Breakfast", wedge: "saffron" },
  { title: "Spicy Chili Salmon", slot: "Lunch · swapped", wedge: "tomato", swapped: true },
  { title: "Lean Master Steak", slot: "Dinner", wedge: "beet" },
];

/* ---------------------------------------------------------------- QR */

/** Real QR code for QR_TARGET, rendered at build/render time (no client JS). */
function QrCode({ value }: { value: string }) {
  const m = encodeQr(value);
  const n = m.length;
  const inFinder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  let d = "";
  m.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark && !inFinder(x, y)) d += `M${x} ${y}h1v1h-1z`;
    }),
  );
  const corners = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill="#133329" />
      <g fill="none" stroke="#133329" strokeWidth="1" shapeRendering="geometricPrecision">
        {corners.map(([x, y]) => (
          <rect key={`o${x}-${y}`} x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.6" />
        ))}
      </g>
      <g fill="#1C6B45" shapeRendering="geometricPrecision">
        {corners.map(([x, y]) => (
          <rect key={`i${x}-${y}`} x={x + 2} y={y + 2} width="3" height="3" rx=".8" />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------ icons */

const Svg = ({ children, sw = 2 }: { children: ReactNode; sw?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
const SwapIcon = () => (
  <Svg>
    <path d="M4 7h13l-3-3M20 17H7l3 3" />
  </Svg>
);
const PauseLines = () => (
  <Svg>
    <path d="M9 6v12M15 6v12" />
  </Svg>
);
const RingIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4a8 8 0 0 1 8 8h-8z" fill="currentColor" stroke="none" />
  </Svg>
);
const VanIcon = () => (
  <Svg>
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </Svg>
);
const AppleIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#77B13D" d="M4 3.3 13.6 12 4 20.7c-.3-.2-.5-.6-.5-1V4.3c0-.4.2-.8.5-1z" />
    <path fill="#F2C14E" d="m16.8 8.9 3.3 1.9c.9.5.9 1.9 0 2.4l-3.3 1.9L13.6 12z" />
    <path fill="#E8705A" d="M13.6 12 4 20.7c.3.2.8.2 1.2 0l11.6-5.6z" />
    <path fill="#7FC8B8" d="M5.2 3.3c-.4-.2-.9-.2-1.2 0L13.6 12l3.2-3.1z" />
  </svg>
);

/* ------------------------------------------------------------ parts */

function StoreBadge({
  href,
  store,
  icon,
  small,
  big,
}: {
  href: string | null;
  store: "App Store" | "Google Play";
  icon: ReactNode;
  small: string;
  big: string;
}) {
  const url = href ?? whatsappLink(`Hi NutriChef, please send me the ${store} link for the NutriChef app.`);
  /* Label in Name (WCAG 2.5.3): the accessible name starts with the visible text. */
  const label = href ? `${small} ${big}` : `${small} ${big} (opens WhatsApp to get the link)`;
  return (
    <a className={s.store} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {icon}
      <span>
        {small}
        <b>{big}</b>
      </span>
    </a>
  );
}

function DishImg({ dish, sizes, className, eager }: { dish: Dish; sizes: string; className?: string; eager?: boolean }) {
  const img = dishImage(dish);
  if (!img) return null;
  return (
    <Image
      src={img.src}
      width={img.w}
      height={img.h}
      alt=""
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      className={cx(className, !img.isCutout && s.photo)}
    />
  );
}

function Phone({ meals }: { meals: { dish: Dish; slot: string; wedge: Wedge; swapped?: boolean }[] }) {
  const known = meals.filter((m) => m.dish.macrosKnown);
  const kcal = meals.reduce((t, m) => t + m.dish.kcal, 0);
  const p = known.reduce((t, m) => t + m.dish.protein, 0);
  const c = known.reduce((t, m) => t + m.dish.carbs, 0);
  const f = known.reduce((t, m) => t + m.dish.fat, 0);
  const days = [
    ["MON", 15],
    ["TUE", 16, "on"],
    ["WED", 17],
    ["THU", 18],
    ["FRI", 19, "off"],
    ["SAT", 20],
  ] as const;

  return (
    <div className={cx(s.phone, "nc-float")}>
      <div className={s.screen}>
        <span className={s.notch} />
        <div className={s.status}>
          <span>7:32</span>
          <svg viewBox="0 0 44 10" fill="#133329">
            <rect x="0" y="6" width="3" height="4" rx="1" />
            <rect x="5" y="4" width="3" height="6" rx="1" />
            <rect x="10" y="2" width="3" height="8" rx="1" />
            <rect x="15" y="0" width="3" height="10" rx="1" />
            <rect x="24" y="1" width="18" height="8" rx="2.5" fill="none" stroke="#133329" />
            <rect x="26" y="3" width="12" height="4" rx="1" />
          </svg>
        </div>
        <div className={s.psHead}>
          <div>
            <small>Good morning</small>
            <b>Your Tuesday</b>
          </div>
          <span className={s.me} />
        </div>
        <div className={s.days}>
          {days.map(([d, n, st]) => (
            <span key={d} className={cx(st === "on" && s.dayOn, st === "off" && s.dayOff)}>
              {d}
              <b>{n}</b>
            </span>
          ))}
        </div>
        <div className={s.sum}>
          <div className={s.ring}>
            <svg viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="16" fill="none" stroke="#EFE9DF" strokeWidth="5" />
              <circle cx="20" cy="20" r="16" fill="none" stroke="#77B13D" strokeWidth="5" strokeLinecap="round" strokeDasharray="100.5" strokeDashoffset="35" />
            </svg>
            <b>{kcal.toLocaleString("en-US")}</b>
          </div>
          <div className={s.sumTxt}>
            <strong>{kcal.toLocaleString("en-US")} kcal today</strong>
            {known.length ? (
              <>
                <div className="nc-macro-bar" style={{ "--nc-p": p, "--nc-c": c, "--nc-f": f } as CSSProperties}>
                  <span className="nc-p" />
                  <span className="nc-c" />
                  <span className="nc-f" />
                </div>
                <ul className="nc-macros">
                  <li className="nc-macro nc-macro--p">
                    <b>{p}g</b> P
                  </li>
                  <li className="nc-macro nc-macro--c">
                    <b>{c}g</b> C
                  </li>
                  <li className="nc-macro nc-macro--f">
                    <b>{f}g</b> F
                  </li>
                </ul>
              </>
            ) : null}
          </div>
        </div>
        <div className={s.del}>
          <VanIcon />
          On its way · at your door by 10 AM
        </div>
        <div className={s.meals}>
          {meals.map((m) => (
            <div key={m.dish.id} className={cx(s.meal, `nc-w-${m.wedge}`, m.swapped && s.swapped)}>
              <span className={s.mealImg}>
                {/* Eager: native lazy loading never fires for these tiny thumbs inside the
                    floating, overflow-clipped phone screen (they stayed complete=false). */}
                <DishImg dish={m.dish} sizes="56px" eager />
              </span>
              <span className={s.mealTxt}>
                <small>{m.slot}</small>
                <b>{m.dish.title}</b>
                <span>
                  {m.dish.kcal} kcal{m.dish.macrosKnown ? ` · ${m.dish.protein} g P` : null}
                </span>
              </span>
              <span className={s.swap}>{m.swapped ? "✓" : "Swap"}</span>
            </div>
          ))}
        </div>
        <div className={s.tabs}>
          <span className={s.tabOn}>
            <Svg>
              <path d="M4 10 12 4l8 6v10H4z" />
            </Svg>
            Today
          </span>
          <span>
            <Svg>
              <circle cx="12" cy="12" r="8" />
              <path d="M8 12h8" />
            </Svg>
            Menu
          </span>
          <span>
            <Svg>
              <rect x="4" y="5" width="16" height="15" rx="2" />
              <path d="M4 10h16M9 3v4M15 3v4" />
            </Svg>
            Plan
          </span>
          <span>
            <Svg>
              <path d="M4 18 9 12l4 3 7-8" />
            </Svg>
            Progress
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- section */

/** 05 · The NutriChef app: copy, store badges, real QR code and an HTML/CSS phone mock. */
export function AppBand({ dishes }: HomeSectionProps) {
  const picked = pickDishes(dishes, PHONE_MEALS.map((m) => m.title), 3);
  const meals = picked.map((dish, i) => ({ ...PHONE_MEALS[i], dish }));
  const plateA = findDishByTitle(dishes, "Classic Salmon Risotto with Lemon & Herbs") ?? picked[1];
  const plateB = picked[0];
  const hasStoreLink = Boolean(APP_STORE_URL || PLAY_STORE_URL || APP_DOWNLOAD_URL);

  return (
    <section className={cx("nc-section", s.band)} id="app" aria-labelledby="app-h">
      <div className={cx("nc-container", s.container)}>
        <div className={s.app}>
          <div className={s.copy}>
            <SectionHead
              id="app-h"
              className={s.head}
              eyebrow="The NutriChef app"
              title={
                <>
                  Your whole week, <em>in your pocket.</em>
                </>
              }
              lead="See tomorrow's menu, swap a dish, pause a day and track your macros. Everything your concierge can do, one tap away."
            />
            <ul className={s.feats}>
              <li className={s.feat}>
                <span className={s.ico}>
                  <SwapIcon />
                </span>
                <span>
                  <b>Swap any dish</b>
                  {dishes.length ? `From the full menu of ${dishes.length}.` : "From the full menu."}
                </span>
              </li>
              <li className={s.feat}>
                <span className={s.ico}>
                  <PauseLines />
                </span>
                <span>
                  <b>Pause or skip</b>Travelling? Your days wait.
                </span>
              </li>
              <li className={s.feat}>
                <span className={s.ico}>
                  <RingIcon />
                </span>
                <span>
                  <b>Macros, live</b>kcal and macros, per day.
                </span>
              </li>
              <SampleOnly>
                <li className={s.feat}>
                  <span className={s.ico}>
                    <VanIcon />
                  </span>
                  <span>
                    <b>
                      <Tbc>Track delivery</Tbc>
                    </b>
                    Know when it&apos;s at the door.
                  </span>
                </li>
              </SampleOnly>
            </ul>

            <div className={s.get}>
              <div className={s.badges}>
                <StoreBadge href={APP_STORE_URL ?? APP_DOWNLOAD_URL} store="App Store" icon={<AppleIcon />} small="Download on the" big="App Store" />
                <StoreBadge href={PLAY_STORE_URL ?? APP_DOWNLOAD_URL} store="Google Play" icon={<PlayIcon />} small="Get it on" big="Google Play" />
              </div>
              <div className={s.qr}>
                <div className={s.qrCode} role="img" aria-label={`QR code that opens ${QR_TARGET}`}>
                  <QrCode value={QR_TARGET} />
                  <Image src="/brand/mark-96.webp" width={96} height={96} alt="" sizes="24px" />
                </div>
                <p className={s.qrText}>
                  {hasStoreLink ? (
                    <>
                      <b>Scan to download</b>Opens the right store for your phone.
                    </>
                  ) : (
                    <>
                      <b>Scan to open</b>NutriChef on your phone, ready to order.
                    </>
                  )}
                </p>
              </div>
            </div>
            {hasStoreLink ? null : (
              <p className={s.storeHint}>Tap a badge and we&apos;ll send you the download link on WhatsApp.</p>
            )}

            {SHOW_SAMPLES ? (
              <p className={s.rating}>
                <span className={s.stars} aria-hidden="true">
                  ★★★★★
                </span>
                <span>
                  <Tbc>{SAMPLE_RATING.appStore}</Tbc> on the App Store · <Tbc>{SAMPLE_RATING.googlePlay}</Tbc> on Google Play
                </span>
              </p>
            ) : null}
          </div>

          <div className={s.stage} aria-hidden="true">
            <div className={s.dial}>
              <WedgeDial size="100%" gapColor="var(--nc-saffron-pale)" spin className={s.dialInner} />
            </div>
            {plateB ? (
              <div className={cx(s.plate, s.plateB, "nc-float")}>
                <div className="nc-plate nc-plate--bare">
                  <DishImg dish={plateB} sizes="(max-width: 767px) 110px, 190px" />
                </div>
              </div>
            ) : null}
            {meals.length ? <Phone meals={meals} /> : null}
            {plateA ? (
              <div className={cx(s.plate, s.plateA, "nc-float")}>
                <div className="nc-plate nc-plate--bare">
                  <DishImg dish={plateA} sizes="(max-width: 767px) 150px, 270px" />
                </div>
              </div>
            ) : null}
            <div className={s.chip}>
              <div className="nc-glass nc-w-lagoon">
                <span className="nc-glass__thumb">
                  <PauseIcon />
                </span>
                <span className="nc-glass__text">
                  <b>Fri 19 paused</b>
                  <span>
                    <Tbc fallback="Your plan waits for you">Added to the end of your plan</Tbc>
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
