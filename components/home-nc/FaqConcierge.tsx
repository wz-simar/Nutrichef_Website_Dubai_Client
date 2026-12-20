import Image from "next/image";
import Link from "next/link";
import { prefetchFor } from "@/lib/redesign/routes";
import { Fragment, type ReactNode } from "react";
import { ArrowIcon, Button, MailIcon, PhoneIcon, SampleOnly, SectionHead, Tbc, TbcNote, WhatsAppIcon, cx } from "@/components/nc";
import { dishImage, isHighProtein, isMeal } from "@/lib/redesign/dish-utils";
import { findDishByTitle } from "@/lib/redesign/menu";
import { SAMPLE_DELIVERY, SHOW_SAMPLES } from "@/lib/redesign/samples";
import type { Dish } from "@/lib/redesign/types";
import { whatsappLink } from "@/lib/site-config";
import { CONCIERGE, HOME_FAQS, faqJsonLd, type FaqSeg } from "./FaqConciergeData";
import s from "./FaqConcierge.module.css";
import type { HomeSectionProps } from "./types";

function Segs({ segs }: { segs: FaqSeg[] }) {
  return (
    <>
      {segs.map((seg, i) => {
        if (typeof seg === "string") return <Fragment key={i}>{seg}</Fragment>;
        if ("tbc" in seg) return <Tbc key={i} fallback={seg.fallback}>{seg.tbc}</Tbc>;
        return SHOW_SAMPLES ? <Segs key={i} segs={seg.sample} /> : null;
      })}
    </>
  );
}

/** The salmon swap in the example chat, or any high-protein meal with a cut-out. */
function chatDish(dishes: Dish[]): Dish | undefined {
  return (
    findDishByTitle(dishes, "Spicy Chili Salmon") ??
    dishes.find((d) => isMeal(d) && isHighProtein(d) && d.cutout) ??
    dishes.find((d) => isMeal(d) && d.cutout)
  );
}

const HeadsetIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
    <rect x="3" y="13" width="4" height="6" rx="1.5" />
    <rect x="17" y="13" width="4" height="6" rx="1.5" />
    <path d="M19 19c0 1.5-2 2.5-5 2.5" />
  </svg>
);
const LeafIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" />
    <path d="M5 19 13 11" />
  </svg>
);
const ToqueIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 18h10v3H7zM7 18v-4.5A4 4 0 0 1 6 6a4 4 0 0 1 6-2 4 4 0 0 1 6 2 4 4 0 0 1-1 7.5V18" />
  </svg>
);

const TEAM: { role: string; wedge: string; icon: ReactNode }[] = [
  { role: "Concierge", wedge: "nc-w-lagoon", icon: <HeadsetIcon /> },
  { role: "Nutritionist", wedge: "nc-w-herb", icon: <LeafIcon /> },
  { role: "Kitchen team", wedge: "nc-w-saffron", icon: <ToqueIcon /> },
];

/** 05 · FAQ (FAQPage schema, answers in server HTML) + "Talk to our concierge" WhatsApp card. */
export function FaqConcierge({ dishes }: HomeSectionProps) {
  const dish = chatDish(dishes);
  const img = dish ? dishImage(dish) : null;

  return (
    <section className={cx("nc-section", s.faq)} id="faq" aria-labelledby="faq-h">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(HOME_FAQS)) }} />
      <div className={cx("nc-container", s.grid)}>
        <div>
          <SectionHead
            id="faq-h"
            eyebrow="FAQ"
            title={
              <>
                Good questions. <em>Straight answers.</em>
              </>
            }
          />

          <div className={s.list}>
            {HOME_FAQS.map((f, i) => (
              <details key={f.id} id={f.id} className="nc-acc" name="home-faq" open={i === 0}>
                <summary>
                  <span className={s.n} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{f.question}</span>
                </summary>
                <div className="nc-acc__body">
                  {f.answer.map((p, j) => (
                    <p key={j}>
                      <Segs segs={p} />
                    </p>
                  ))}
                  {f.tags ? (
                    <div className={s.tags}>
                      {f.tags.map((t, j) => {
                        const label = typeof t.label === "object" && "sample" in t.label && !SHOW_SAMPLES ? null : <Segs segs={[t.label]} />;
                        return label ? (
                          <span key={j} className={cx("nc-badge", t.leaf && "nc-badge--leaf")}>
                            {label}
                          </span>
                        ) : null;
                      })}
                    </div>
                  ) : null}
                </div>
              </details>
            ))}
          </div>

          <div className={s.more}>
            <Link className="nc-link" href="/faq" prefetch={prefetchFor("/faq")}>
              Read all FAQs <ArrowIcon className="nc-arrow" width={18} height={18} />
            </Link>
            <TbcNote>
              Pause and skip rules, cut-off times, halal certification, allergen handling and delivery windows to be confirmed by
              NutriChef.
            </TbcNote>
          </div>
        </div>

        <aside className={s.concierge} aria-labelledby="concierge-h">
          <div className={s.team}>
            <ul className={s.avatars} aria-label="Concierge team">
              {TEAM.map((m) => (
                <li key={m.role} className={cx(s.avatar, m.wedge)} title={m.role}>
                  {m.icon}
                  <span className="nc-sr-only">{m.role}</span>
                </li>
              ))}
            </ul>
            <SampleOnly>
              <p className={s.presence}>
                <strong>Online now</strong>
                <span>
                  Replies in ~<Tbc>{SAMPLE_DELIVERY.concierge.replyTime}</Tbc>
                </span>
              </p>
            </SampleOnly>
          </div>

          <h3 id="concierge-h" className={s.title}>
            Got more questions? <em>Talk to our concierge.</em>
          </h3>
          <p className={s.text}>
            Real people from our nutrition and kitchen team, on WhatsApp
            {SHOW_SAMPLES ? (
              <>
                {" "}
                <Tbc>{SAMPLE_DELIVERY.concierge.hours}</Tbc>, <Tbc>{SAMPLE_DELIVERY.concierge.days}</Tbc>
              </>
            ) : null}
            .
          </p>

          {dish ? (
            <div className={s.chat} role="img" aria-label={`Example WhatsApp chat: a lunch swapped to ${dish.title}`}>
              <div className={cx(s.bubble, s.me)}>
                Hi! Can I swap Thursday&apos;s lunch for something higher in protein?<small>08:12</small>
              </div>
              <div className={cx(s.bubble, s.us)}>
                Of course. Swapped to:
                <span className={s.dish}>
                  {img ? (
                    <Image
                      src={img.src}
                      width={img.w}
                      height={img.h}
                      alt=""
                      sizes="40px"
                      className={img.isCutout ? undefined : s.dishPhoto}
                    />
                  ) : null}
                  <span>
                    <b>{dish.title}</b>
                    {dish.macrosKnown ? `${dish.kcal} kcal · ${dish.protein} g protein` : `${dish.kcal} kcal`}
                  </span>
                </span>
                <small>08:14</small>
              </div>
              <div className={s.typing} aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            </div>
          ) : null}

          <div className={s.actions}>
            <Button href={whatsappLink(CONCIERGE.whatsappMessage)} variant="whatsapp" size="lg" block>
              <WhatsAppIcon />
              Chat on WhatsApp
            </Button>
            <div className={s.alt}>
              <Button href={`tel:${CONCIERGE.phoneTel}`} variant="secondary" onDark aria-label={`Call us on ${CONCIERGE.phone}`}>
                <PhoneIcon />
                Call us
              </Button>
              <Button href={`mailto:${CONCIERGE.email}`} variant="secondary" onDark aria-label={`Email ${CONCIERGE.email}`}>
                <MailIcon />
                Email
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
