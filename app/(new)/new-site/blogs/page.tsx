import type { Metadata } from "next";
import { BlogIndexSchema } from "@/components/blog/BlogIndexSchema";
import { BlogFeatured } from "@/components/blog-nc/BlogFeatured";
import { BlogHubGrid } from "@/components/blog-nc/BlogHubGrid";
import { BlogHubHero } from "@/components/blog-nc/BlogHubHero";
import s from "@/components/blog-nc/BlogHub.module.css";
import { Button } from "@/components/nc/Button";
import { BLOG_INDEX, blogTopicCounts } from "@/lib/blogIndex";
import { buildPageMetadata } from "@/lib/metadata";
import { NS, ns, nsUrl } from "@/lib/redesign/routes";
import { PRICES } from "@/lib/redesign/samples";

const TITLE = "Blog: Healthy Eating & Meal Plan Guides for Dubai";
const DESCRIPTION =
  "Nutritionist-written guides from NutriChef: comparing Dubai meal delivery services, calories and macros, GLP-1 and diabetic eating, kids' lunches, office meals and more.";

/** Self-canonical to /new-site/blogs; noindex comes from the new-site root layout. */
export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: ns("/blogs"),
  keywords: ["NutriChef blog", "healthy eating Dubai", "meal plan guide Dubai", "nutrition tips UAE"],
});

/**
 * Blog hub (redesign). Lists every article from lib/blogIndex.ts (the same list as the live
 * /blogs page and the sitemap); cards open the articles at their live URLs. Server-rendered,
 * with the topic filter as the only client island.
 */
export default function BlogHubPage() {
  const [featured] = BLOG_INDEX;
  const topics = blogTopicCounts();

  return (
    <div data-nc-page="" className="nc nc-page">
      <BlogIndexSchema pageUrl={nsUrl("/blogs")} name="NutriChef Blog" description={DESCRIPTION} entries={BLOG_INDEX} />
      <BlogHubHero count={BLOG_INDEX.length} topicCount={topics.length} />

      <section className={s.body} aria-labelledby="blog-hub-articles">
        <div className="nc-container">
          {featured ? <BlogFeatured post={featured} /> : null}
          <div className={s.listHead}>
            <h2 id="blog-hub-articles" className="nc-h3">
              Browse by <em>topic</em>
            </h2>
          </div>
          <BlogHubGrid posts={BLOG_INDEX} topics={topics} featuredSlug={featured?.slug} />
        </div>
      </section>

      <section className={s.cta} aria-labelledby="blog-hub-cta">
        <div className="nc-container">
          <div className={s.ctaCard}>
            <div>
              <span className="nc-eyebrow">Done reading?</span>
              <h2 id="blog-hub-cta" className="nc-h3" style={{ marginTop: 12 }}>
                Let a chef cook <em>your week.</em>
              </h2>
              <p className="nc-lead">
                Plans from {PRICES.currency} {PRICES.perDay} a day, cooked fresh in Dubai. Pause for up to 10 days.
              </p>
            </div>
            <div className={s.ctaRow}>
              <Button href={NS.plans} size="lg" arrow>
                Build my plan
              </Button>
              <Button href={NS.menu} variant="secondary" size="lg">
                See the menu
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
