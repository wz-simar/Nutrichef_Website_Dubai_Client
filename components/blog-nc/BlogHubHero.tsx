import Link from "next/link";
import { cx } from "@/components/nc/cx";
import { WedgeDial } from "@/components/nc/WedgeDial";
import { ns } from "@/lib/redesign/routes";
import s from "./BlogHub.module.css";

/** Hub hero: breadcrumbs, title, article count. */
export function BlogHubHero({ count, topicCount }: { count: number; topicCount: number }) {
  return (
    <section className={s.hero} aria-labelledby="blog-hub-title">
      <div className={s.deco} aria-hidden="true">
        <WedgeDial spin className={s.dial} style={{ animationDuration: "160s" }} />
      </div>
      <div className="nc-container">
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>
            <li>
              <Link href={ns("/")}>Home</Link>
            </li>
            <li aria-current="page">Blog</li>
          </ol>
        </nav>
        <div className={s.heroGrid}>
          <div>
            <span className="nc-eyebrow">The NutriChef journal</span>
            <h1 id="blog-hub-title" className={cx("nc-h1", s.h1)}>
              Eat well in Dubai, <em>one guide at a time.</em>
            </h1>
          </div>
          <div className={s.heroAside}>
            <p className={s.count}>
              <span className={s.countN}>{count}</span>
              <span className={s.countL}>
                Articles
                <span>across {topicCount} topics</span>
              </span>
            </p>
            <p className={s.lead}>
              Straight answers from our nutritionists and chefs: comparing meal plans, hitting your macros, eating
              on GLP-1, lunch boxes, Ramadan and more.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
