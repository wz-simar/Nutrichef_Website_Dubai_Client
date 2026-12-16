import Image from "next/image";
import type { CSSProperties } from "react";
import { ArrowIcon, Badge, SectionHead, Tbc, TbcNote, cx } from "@/components/nc";
import { dishImage, isMeal } from "@/lib/redesign/dish-utils";
import { findDishByTitle } from "@/lib/redesign/menu";
import { SAMPLE_DELIVERY, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { Dish } from "@/lib/redesign/types";
import { whatsappLink } from "@/lib/site-config";
import { DeliveryMapChecker, type CheckerZone } from "./DeliveryMapChecker";
import s from "./DeliveryMap.module.css";
import type { HomeSectionProps } from "./types";

/** Emirates in pin order (1 = kitchen). Names are real; windows/areas are samples. */
const ZONE_ORDER = ["Dubai", "Sharjah", "Ajman", "Abu Dhabi"] as const;

/** Map label anchors in the SVG viewBox (-20 -20 560 440); `up` puts the label above the pin. */
const LABELS: Record<(typeof ZONE_ORDER)[number], { x: number; y: number; up?: boolean }> = {
  "Abu Dhabi": { x: 224, y: 262 },
  Dubai: { x: 318, y: 128 },
  Sharjah: { x: 372, y: 60 },
  Ajman: { x: 420, y: 26, up: true },
};

const POPULAR_SAMPLE = ["Downtown", "JLT", "Al Reem Island", "Al Nahda", "Al Rashidiya"];

function zones() {
  return ZONE_ORDER.map((name, i) => {
    const z = SAMPLE_DELIVERY.zones.find((x) => x.emirate === name);
    return {
      n: i + 1,
      emirate: name,
      kitchen: name === "Dubai",
      window: SHOW_SAMPLES && z ? z.window : null,
      areas: SHOW_SAMPLES && z ? z.areas : [],
      aliases: SHOW_SAMPLES && z && "aliases" in z ? z.aliases : undefined,
      freeDelivery: SHOW_SAMPLES && name === "Dubai" && SAMPLE_DELIVERY.freeDeliveryDubai,
    };
  });
}

/** The "out for delivery" toast uses a real dish (title, kcal, protein). */
function etaDish(dishes: Dish[]): Dish | undefined {
  return findDishByTitle(dishes, "Shawarma Power Bowl") ?? dishes.find((d) => isMeal(d) && d.cutout);
}

const shortArea = (a: string) => a.replace(/^Dubai /, "");

function UaeMap() {
  return (
    <svg className={s.svg} viewBox="-20 -20 560 440" role="img" aria-labelledby="delivery-map-title">
      <title id="delivery-map-title">
        Stylised map of the UAE showing NutriChef delivery to Dubai, Sharjah, Ajman and Abu Dhabi from our kitchen in Al Safa, Dubai
      </title>
      <defs>
        <linearGradient id="ncdm-uae" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF9" />
          <stop offset="1" stopColor="#FCF1D3" />
        </linearGradient>
        <radialGradient id="ncdm-halo">
          <stop offset="0" stopColor="#77B13D" stopOpacity=".34" />
          <stop offset=".65" stopColor="#77B13D" stopOpacity=".14" />
          <stop offset="1" stopColor="#77B13D" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* neighbouring land */}
      <path
        className={s.land}
        d="M-80.0 196.0C-75.0 147.7 -59.3 190.7 -50.0 190.0C-40.7 189.3 -31.3 189.8 -24.0 192.0C-16.7 194.2 -11.3 199.2 -6.0 203.0C-0.7 206.8 2.3 209.0 8.0 214.5C13.7 220.0 21.0 231.4 28.0 236.0C35.0 240.6 41.3 242.7 50.0 242.0C58.7 241.3 70.0 234.8 80.0 232.0C90.0 229.2 102.5 225.2 110.0 225.0C117.5 224.8 120.0 230.8 125.0 231.0C130.0 231.2 134.2 225.7 140.0 226.0C145.8 226.3 153.7 231.3 160.0 233.0C166.3 234.7 172.2 236.7 178.0 236.0C183.8 235.3 189.3 231.3 195.0 229.0C200.7 226.7 206.2 224.5 212.0 222.0C217.8 219.5 223.7 215.0 230.0 214.0C236.3 213.0 244.7 217.7 250.0 216.0C255.3 214.3 258.3 205.8 262.0 204.0C265.7 202.2 268.7 206.7 272.0 205.0C275.3 203.3 278.7 197.2 282.0 194.0C285.3 190.8 288.2 188.2 292.0 186.0C295.8 183.8 301.0 184.3 305.0 181.0C309.0 177.7 312.7 170.5 316.0 166.0C319.3 161.5 321.3 158.0 325.0 154.0C328.7 150.0 333.8 145.3 338.0 142.0C342.2 138.7 345.7 137.5 350.0 134.0C354.3 130.5 359.5 125.0 364.0 121.0C368.5 117.0 372.8 114.6 377.0 110.0C381.2 105.4 386.2 97.3 389.0 93.5C391.8 89.7 390.5 91.2 394.0 87.0C397.5 82.8 404.3 72.8 410.0 68.0C415.7 63.2 422.3 61.8 428.0 58.0C433.7 54.2 439.7 49.2 444.0 45.0C448.3 40.8 451.0 36.2 454.0 33.0C457.0 29.8 461.5 30.2 462.0 26.0C462.5 21.8 457.2 14.7 457.0 8.0C456.8 1.3 457.8 -8.0 461.0 -14.0C464.2 -20.0 470.8 -27.0 476.0 -28.0C481.2 -29.0 489.7 -24.7 492.0 -20.0C494.3 -15.3 491.5 -7.0 490.0 0.0C488.5 7.0 485.2 15.0 483.0 22.0C480.8 29.0 478.0 35.0 477.0 42.0C476.0 49.0 475.8 57.7 477.0 64.0C478.2 70.3 482.5 74.2 484.0 80.0C485.5 85.8 486.2 92.5 486.0 99.0C485.8 105.5 482.8 112.6 483.0 119.0C483.2 125.4 483.3 130.7 487.0 137.5C490.7 144.3 497.8 151.9 505.0 160.0C512.2 168.1 520.8 177.7 530.0 186.0C539.2 194.3 548.3 203.3 560.0 210.0C571.7 216.7 593.3 181.0 600.0 226.0C606.7 271.0 713.3 437.7 600.0 480.0C486.7 522.3 33.3 527.3 -80.0 480.0C-193.3 432.7 -85.0 244.3 -80.0 196.0Z"
      />
      {/* UAE */}
      <path
        className={s.uae}
        d="M8.0 214.5C7.7 213.0 21.0 231.4 28.0 236.0C35.0 240.6 41.3 242.7 50.0 242.0C58.7 241.3 70.0 234.8 80.0 232.0C90.0 229.2 102.5 225.2 110.0 225.0C117.5 224.8 120.0 230.8 125.0 231.0C130.0 231.2 134.2 225.7 140.0 226.0C145.8 226.3 153.7 231.3 160.0 233.0C166.3 234.7 172.2 236.7 178.0 236.0C183.8 235.3 189.3 231.3 195.0 229.0C200.7 226.7 206.2 224.5 212.0 222.0C217.8 219.5 223.7 215.0 230.0 214.0C236.3 213.0 244.7 217.7 250.0 216.0C255.3 214.3 258.3 205.8 262.0 204.0C265.7 202.2 268.7 206.7 272.0 205.0C275.3 203.3 278.7 197.2 282.0 194.0C285.3 190.8 288.2 188.2 292.0 186.0C295.8 183.8 301.0 184.3 305.0 181.0C309.0 177.7 312.7 170.5 316.0 166.0C319.3 161.5 321.3 158.0 325.0 154.0C328.7 150.0 333.8 145.3 338.0 142.0C342.2 138.7 345.7 137.5 350.0 134.0C354.3 130.5 359.5 125.0 364.0 121.0C368.5 117.0 372.8 114.6 377.0 110.0C381.2 105.4 386.2 97.3 389.0 93.5C391.8 89.7 390.5 91.2 394.0 87.0C397.5 82.8 404.3 72.8 410.0 68.0C415.7 63.2 422.3 61.8 428.0 58.0C433.7 54.2 439.7 49.2 444.0 45.0C448.3 40.8 451.0 36.2 454.0 33.0C457.0 29.8 459.3 26.0 462.0 26.0C464.7 26.0 469.2 29.3 470.0 33.0C470.8 36.7 466.8 43.8 467.0 48.0C467.2 52.2 469.3 55.3 471.0 58.0C472.7 60.7 474.8 60.3 477.0 64.0C479.2 67.7 482.5 74.2 484.0 80.0C485.5 85.8 486.2 92.5 486.0 99.0C485.8 105.5 482.8 112.6 483.0 119.0C483.2 125.4 489.2 133.7 487.0 137.5C484.8 141.3 475.3 140.2 470.0 142.0C464.7 143.8 458.3 144.7 455.0 148.5C451.7 152.3 451.7 159.5 450.0 165.0C448.3 170.5 447.3 176.0 445.0 181.5C442.7 187.0 438.5 192.5 436.0 198.0C433.5 203.5 429.3 209.5 430.0 214.5C430.7 219.5 437.5 223.4 440.0 228.0C442.5 232.6 447.0 236.3 445.0 242.0C443.0 247.7 433.8 255.7 428.0 262.0C422.2 268.3 414.0 272.0 410.0 280.0C406.0 288.0 405.7 299.8 404.0 310.0C402.3 320.2 402.7 331.8 400.0 341.0C397.3 350.2 393.0 357.7 388.0 365.0C383.0 372.3 384.7 382.3 370.0 385.0C355.3 387.7 325.0 383.2 300.0 381.0C275.0 378.8 245.0 374.8 220.0 372.0C195.0 369.2 168.7 366.2 150.0 364.0C131.3 361.8 121.3 369.3 108.0 358.6C94.7 347.9 83.0 318.9 70.0 300.0C57.0 281.1 40.3 259.2 30.0 245.0C19.7 230.8 8.3 216.0 8.0 214.5Z"
      />
      {/* simplified emirate boundaries */}
      <path className={s.emirate} d="M336 146 C352 158 366 166 382 166 S 420 160 446 178" />
      <path className={s.emirate} d="M383 101 C396 112 408 122 424 120 S 452 112 470 110" />
      <path className={s.emirate} d="M392 89 C400 96 408 100 418 98" />
      {/* islands */}
      <ellipse className={s.isle} cx="80" cy="190" rx="6" ry="3.5" />
      <ellipse className={s.isle} cx="110" cy="211" rx="7" ry="4" />
      <ellipse className={s.isle} cx="137" cy="117" rx="3" ry="2" />
      <ellipse className={s.isle} cx="232" cy="200" rx="9" ry="3" transform="rotate(-12 232 200)" />

      {/* geography labels */}
      <text className={cx(s.geo, s.geoSea)} x="30" y="100">
        Arabian Gulf
      </text>
      <text className={s.geo} x="470" y="300" textAnchor="middle">
        Oman
      </text>
      <text className={cx(s.geo, s.geoKsa)} x="-6" y="398">
        Saudi Arabia
      </text>
      <text className={cx(s.geo, s.geoUae)} x="250" y="300" textAnchor="middle">
        U · A · E
      </text>

      {/* delivery zones */}
      <circle className={s.halo} cx="287" cy="190" r="44" />
      <circle className={s.halo} cx="384" cy="100" r="52" />
      <circle className={s.ring} cx="287" cy="190" r="22" />
      <circle className={s.ring} cx="384" cy="100" r="24" style={{ animationDelay: "1.1s" }} />

      {/* morning routes from the kitchen (Al Safa, Dubai) */}
      <path className={s.route} d="M372 114 C350 150 318 168 290 186" />
      <path className={s.route} d="M372 114 C380 106 384 100 388 95" />
      <path className={s.route} d="M372 114 C382 100 388 92 393 88" />

      {/* leaders to the HTML labels */}
      <path className={s.leader} d="M287 190 L227 258" />
      <path className={s.leader} d="M372 114 L318 128" />
      <path className={s.leader} d="M389 94 L374 62" />
      <path className={s.leader} d="M395 86 L414 26" />

      {/* pins */}
      <g className={s.pin}>
        <path d="M372 116 c-7-8-10-12-10-16 a10 10 0 0 1 20 0 c0 4-3 8-10 16z" fill="#133329" />
        <circle cx="372" cy="100" r="4" fill="#F2C14E" />
      </g>
      <g className={s.pin}>
        <circle cx="287" cy="190" r="6" fill="#133329" />
        <circle cx="287" cy="190" r="2.4" fill="#FBF7F0" />
      </g>
      <g className={s.pin}>
        <circle cx="389" cy="94" r="5" fill="#133329" />
        <circle cx="389" cy="94" r="2" fill="#FBF7F0" />
      </g>
      <g className={s.pin}>
        <circle cx="395" cy="86" r="5" fill="#133329" />
        <circle cx="395" cy="86" r="2" fill="#FBF7F0" />
      </g>

      {/* scale bar: 1° lon ≈ 101 km at 24°N → 50 km ≈ 49.5 units */}
      <g className={s.scale} transform="translate(150 401)">
        <path d="M0 0h49.5" stroke="#133329" strokeWidth="2" />
        <path d="M0 -3v6M49.5 -3v6M24.75 -2v4" stroke="#133329" strokeWidth="1" />
        <text x="0" y="-7">
          0
        </text>
        <text x="49.5" y="-7" textAnchor="middle">
          50 km
        </text>
      </g>
    </svg>
  );
}

/** 05 · Where we deliver: stylised UAE map, area checker and zone cards. */
export function DeliveryMap({ dishes }: HomeSectionProps) {
  const list = zones();
  const dish = etaDish(dishes);
  const img = dish ? dishImage(dish) : null;
  const checkerZones: CheckerZone[] = list.map((z) => ({
    emirate: z.emirate,
    window: z.window,
    areas: z.areas,
    aliases: z.aliases,
    freeDelivery: z.freeDelivery,
  }));

  return (
    <section className={cx("nc-section", s.deliver)} id="delivery" aria-labelledby="delivery-h">
      <div className={cx("nc-container", s.grid)}>
        <SectionHead
          id="delivery-h"
          className={s.head}
          eyebrow="Where we deliver"
          title={
            <>
              Four emirates.
              <br /> <em>One 10&nbsp;AM promise.</em>
            </>
          }
          lead="Cooked overnight in our Dubai kitchen, packed cold and at your door before 10 AM, every delivery day. Check your area in two seconds."
        />

        <figure className={s.mapWrap}>
          <div className={s.map}>
            <div className={s.top}>
              <span className={s.live}>
                <i aria-hidden="true" />
                {SHOW_SAMPLES ? (
                  <>
                    Routes out today · <Tbc>{SAMPLE_DELIVERY.routesOut}</Tbc>
                  </>
                ) : (
                  "Routes out every morning"
                )}
              </span>
              <span className={s.compass} aria-hidden="true">
                <svg viewBox="0 0 26 26" fill="none">
                  <path d="M13 3 17 13H9z" fill="currentColor" />
                  <path d="M13 23 9 13h8z" fill="currentColor" opacity=".25" />
                </svg>
              </span>
            </div>

            <div className={s.canvas}>
              <UaeMap />
              <div className={s.labels} aria-hidden="true">
                {list.map((z) => {
                  const a = LABELS[z.emirate];
                  const pos = { left: `${((a.x + 20) / 560) * 100}%`, top: `${((a.y + 20) / 440) * 100}%` } as CSSProperties;
                  return (
                    <span key={z.emirate} className={cx(s.mlabel, "nc-w-saffron", z.kitchen && s.hq, a.up && s.up)} style={pos}>
                      <i>{z.n}</i>
                      {z.emirate}
                      {z.kitchen || z.window ? (
                        <em>
                          {z.kitchen ? "kitchen" : null}
                          {z.kitchen && z.window ? " · " : null}
                          {z.window ? <Tbc>{z.window}</Tbc> : null}
                        </em>
                      ) : null}
                    </span>
                  );
                })}
              </div>
            </div>

            {dish ? (
              <div className={s.eta}>
                <div className="nc-glass nc-w-herb">
                  <span className="nc-glass__thumb">
                    {img ? (
                      <Image
                        src={img.src}
                        width={img.w}
                        height={img.h}
                        alt=""
                        sizes="56px"
                        className={img.isCutout ? undefined : s.etaPhoto}
                      />
                    ) : null}
                  </span>
                  <span className="nc-glass__text">
                    <span className={s.etaTag}>Out for delivery</span>
                    <b>{dish.title} · JLT</b>
                    <span>
                      Arriving {SHOW_SAMPLES ? <Tbc>{SAMPLE_DELIVERY.exampleArrival}</Tbc> : "before 10 AM"} · {dish.kcal} kcal
                      {dish.macrosKnown ? ` · ${dish.protein} g protein` : null}
                    </span>
                  </span>
                </div>
              </div>
            ) : null}
          </div>
          <figcaption className={s.caption}>
            <span className={s.legend}>
              <span>
                <i className={s.sw} aria-hidden="true" />
                Delivery zone
              </span>
              <span>
                <i className={cx(s.sw, s.swRoute)} aria-hidden="true" />
                Morning route from Al Safa, Dubai
              </span>
            </span>
          </figcaption>
        </figure>

        <div className={s.checkWrap}>
          <DeliveryMapChecker
            zones={checkerZones}
            popular={SHOW_SAMPLES ? POPULAR_SAMPLE : [...ZONE_ORDER]}
            cutoff={SHOW_SAMPLES ? SAMPLE_DELIVERY.orderCutoff : null}
            showSamples={SHOW_SAMPLES}
            initialQuery={SHOW_SAMPLES ? checkerZones[0]?.areas[0] : undefined}
          />
        </div>

        <div className={s.zones}>
          <ul className={s.zoneList}>
            {list.map((z) => (
              <li key={z.emirate} className={cx(s.zone, "nc-w-saffron")}>
                <span className={s.zoneN} aria-hidden="true">
                  {z.n}
                </span>
                <div>
                  <h3 className={s.zoneName}>
                    {z.emirate}
                    {z.kitchen ? <Badge variant="dark">Kitchen</Badge> : null}
                  </h3>
                  {z.areas.length ? (
                    <p className={s.zoneAreas}>
                      {z.areas.slice(0, 6).map(shortArea).join(", ")}
                      {z.areas.length > 6 ? "…" : null}
                    </p>
                  ) : null}
                </div>
                <p className={s.zoneTime}>
                  <b>
                    <Tbc fallback="Before 10 AM">{z.window}</Tbc>
                  </b>
                  <span>{SHOW_SAMPLES ? "daily window" : "every delivery day"}</span>
                </p>
              </li>
            ))}
          </ul>
          <div className={s.zonesFoot}>
            <a
              className="nc-link"
              href={whatsappLink("Hi NutriChef, do you deliver to my area?")}
              target="_blank"
              rel="noopener noreferrer"
            >
              Not listed? Ask us on WhatsApp <ArrowIcon className="nc-arrow" width={18} height={18} />
            </a>
            <TbcNote>Delivery windows and area lists are samples; the live list must match checkout.</TbcNote>
          </div>
        </div>
      </div>
    </section>
  );
}
