import Link from "next/link";
import type { ReactNode } from "react";
import { GoogleTranslate } from "@/components/GoogleTranslate";
import { Button } from "@/components/nc/Button";
import { Logo } from "@/components/nc/Logo";
import { SampleOnly } from "@/components/nc/Tbc";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/nc/icons";
import { PRICES } from "@/lib/redesign/samples";
import { REGIONS } from "@/lib/regions";
import { CONTACT, SOCIAL_LINKS, whatsappLink } from "@/lib/site-config";
import { FooterAccordionSync } from "./FooterAccordionSync";
import { HideOnPaths } from "./HideOnPaths";
import { BLOG_HUB_HREF } from "./links";
import s from "./SiteFooter.module.css";
import { NS, prefetchFor } from "@/lib/redesign/routes";

/** `reload`: plain <a> (full load). Used for /plans?goal= links: the builder reads ?goal= once, on load. */
type FooterLink = { href: string; label: ReactNode; key?: string; reload?: boolean };

/* Every link from the old footer is kept (internal SEO links), regrouped. */
const PLANS: FooterLink[] = [
  { href: NS.plans, label: "Build my plan" },
  { href: NS.trial, label: "Taste Trial" },
  { href: "/subscribe", label: "Subscribe & save" },
  { href: NS.menu, label: "This week's menu" },
];

/** The six goals the builder sells (mockup 07 footer), each opening the builder on that goal. */
const GOALS: FooterLink[] = (
  [
    ["fat-loss", "Fat Loss"],
    ["muscle-gain", "Muscle Gain"],
    ["balanced", "Balanced"],
    ["diabetic", "Diabetic-Friendly"],
    ["glp1", "GLP-1 Support"],
    ["vegetarian", "Vegetarian"],
  ] as const
).map(([id, label]) => ({ href: `${NS.plans}?goal=${id}`, label, reload: true }));

const GUIDES: FooterLink[] = [
  { href: "/healthy-meal-delivery-dubai", label: "Healthy meal delivery Dubai" },
  { href: "/healthy-food-delivery-dubai", label: "Healthy food delivery Dubai" },
  { href: "/diabetic-meal-plans-dubai", label: "Diabetic meal plans" },
  { href: "/blogs/What-to-Eat-on-GLP1-Medication-Dubai", label: "Eating on GLP-1" },
  { href: "/best-healthy-meal-subscription-dubai", label: "Best meal subscription Dubai" },
  { href: "/kids-meal-plan-dubai", label: "Kids meal plans" },
  { href: "/school-lunch-delivery-dubai", label: "School lunch delivery" },
  { href: "/ramadan-meal-delivery-dubai-uae", label: "Ramadan meal delivery" },
  { href: "/best-alternative-to-kcal-dubai", label: "Best alternative to Kcal" },
  { href: BLOG_HUB_HREF, label: "All guides", key: "all-guides" },
];

const COMPANY: FooterLink[] = [
  { href: "/why-us", label: "Why NutriChef" },
  { href: NS.howItWorks, label: "How it works" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact-us", label: "Contact & concierge" },
  { href: "/franchise-opportunity-uae", label: "Franchise UAE" },
  { href: "/franchise-opportunity-saudi-arabia", label: "Franchise Saudi Arabia" },
];

const MORE_GUIDES: FooterLink[] = [
  { href: "/blogs/Top-5-Healthy-Meal-Delivery-Services-in-Dubai", label: "Top 5 meal delivery services in Dubai" },
  { href: "/blogs/Office-Meal-Delivery-Dubai", label: "Office meal delivery Dubai" },
  { href: "/blogs/Calorie-and-Macro-Calculator-Dubai", label: "Calorie & macro calculator" },
  { href: "/blogs/Meal-Plan-for-Couples-Dubai", label: "Meal plan for couples" },
  { href: "/blogs/Why-Weight-Loss-Stalls-in-Dubai", label: "Why weight loss stalls" },
  { href: "/blogs/Meal-Plan-vs-Meal-Kit-Dubai", label: "Meal plan vs meal kit" },
  { href: "/vegetarian-meal-plan-dubai", label: "Vegetarian meal plans Dubai" },
];

function Column({ title, links, fold, children }: { title: string; links: FooterLink[]; fold?: boolean; children?: ReactNode }) {
  return (
    <details className={`nc-footer-col ${s.col}`} open data-footer-col="" data-fold={fold ? "" : undefined}>
      <summary>
        <h2>{title}</h2>
      </summary>
      <ul>
        {links.map((l) => (
          <li key={l.key ?? l.href}>
            {l.reload ? <a href={l.href}>{l.label}</a> : <Link href={l.href} prefetch={prefetchFor(l.href)}>{l.label}</Link>}
          </li>
        ))}
      </ul>
      {children}
    </details>
  );
}

const SOCIALS = [
  {
    href: SOCIAL_LINKS.instagram,
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    href: SOCIAL_LINKS.facebook,
    label: "Facebook",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" />
      </svg>
    ),
  },
  {
    href: SOCIAL_LINKS.linkedin,
    label: "LinkedIn",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.5 8.5h-3V20h3zM5 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.5 13.4c0-3.1-1.7-5.1-4.4-5.1-1.5 0-2.5.8-3 1.6V8.5h-3V20h3v-6c0-1.6.8-2.6 2-2.6 1.3 0 2 .9 2 2.6v6h3.4z" />
      </svg>
    ),
  },
  {
    href: SOCIAL_LINKS.x,
    label: "X (Twitter)",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
] as const;

/** Global footer (replaces components/Footer.tsx). Server component. */
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className={`nc nc-site-footer ${s.footer}`}>
      <div className="nc-container">
        {/* Not on the builder itself: it already ends with the Taste Trial panel (mockup 07 has no strip). */}
        <HideOnPaths paths={[NS.plans]}>
          <div className={s.strip}>
            <p>
              Hungry yet? <em>Start with the Taste Trial.</em>
            </p>
            <div className={s.stripActions}>
              <Button href={NS.trial} variant="light">
                Taste Trial · AED {PRICES.tasteTrial}
              </Button>
              <Button href={NS.plans} arrow>
                Build my plan
              </Button>
            </div>
          </div>
        </HideOnPaths>

        <div className="nc-footer-top">
          <div className="nc-footer-brand">
            <Logo invert />
            <p>Chef-crafted, nutritionist-approved meal plans, cooked fresh in Dubai and delivered before 10 AM.</p>
            <address className="nc-footer-contact not-italic">
              <a href={`tel:${CONTACT.phoneTel}`}>
                <PhoneIcon />
                {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`}>
                <MailIcon />
                {CONTACT.email}
              </a>
              <a
                href={whatsappLink("Hi NutriChef, I'd like to speak to your nutrition concierge.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                WhatsApp concierge
              </a>
              <span className="text-[13px] leading-snug">{CONTACT.address}</span>
            </address>
            <div className={s.socials}>
              {SOCIALS.map((so) => (
                <a key={so.label} href={so.href} target="_blank" rel="noopener noreferrer" aria-label={`NutriChef on ${so.label}`}>
                  {so.icon}
                </a>
              ))}
            </div>
            <div className={s.lang}>
              <p>
                Language /{" "}
                <span lang="ar" dir="rtl" className={s.ar}>
                  اللغة
                </span>
              </p>
              <GoogleTranslate />
            </div>
          </div>

          <div className={`nc-footer-cols ${s.cols}`}>
            <Column title="Plans" links={PLANS} />
            <Column title="Goals" links={GOALS} fold />
            <Column title="Dubai guides" links={GUIDES} fold />
            <Column title="Company" links={COMPANY} fold />
            <Column
              title="Markets"
              fold
              links={REGIONS.map((r) => ({
                href: r.path,
                key: r.code,
                label: (
                  <>
                    {r.name === "United Arab Emirates" ? "UAE" : r.name}
                    {r.status === "waitlist" ? <span className="nc-soon">soon</span> : null}
                  </>
                ),
              }))}
            />
          </div>
        </div>

        <nav className={s.more} aria-labelledby="footer-more-guides">
          <h2 id="footer-more-guides">More guides</h2>
          <ul>
            {MORE_GUIDES.map((l) => (
              <li key={l.href}>
                <Link href={l.href} prefetch={prefetchFor(l.href)}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.mega} aria-hidden="true">
          <svg viewBox="0 0 1000 140" preserveAspectRatio="xMidYMid meet">
            <text x="-9" y="132" textLength="1003" lengthAdjust="spacing">
              <tspan className={s.thin}>NUTRI</tspan>
              <tspan>CHEF</tspan>
            </text>
          </svg>
        </div>

        <div className="nc-footer-bottom">
          <span>© {year} NutriChef · Al Safa, Dubai · Delivering to Dubai, Abu Dhabi, Sharjah &amp; Ajman</span>
          <SampleOnly>
            <span className={s.pay} aria-label="Payment methods">
              <span>VISA</span>
              <span>Mastercard</span>
              <span>Apple Pay</span>
            </span>
          </SampleOnly>
          <nav aria-label="Legal">
            <Link href="/privacy-policy" prefetch={prefetchFor("/privacy-policy")}>Privacy policy</Link>
            <Link href="/terms-and-conditions" prefetch={prefetchFor("/terms-and-conditions")}>Terms &amp; conditions</Link>
          </nav>
        </div>
      </div>
      <FooterAccordionSync />
    </footer>
  );
}
