import type { Metadata } from "next";
import Link from "next/link";
import { BlogCtaSection } from "@/components/blog/BlogCtaSection";
import { BlogFeaturedCard, BlogIndexCard } from "@/components/blog/BlogIndexCard";
import { BlogIndexSchema } from "@/components/blog/BlogIndexSchema";
import { BLOG_INDEX, blogTopicCounts } from "@/lib/blogIndex";
import { buildPageMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site-config";

const PATH = "/blogs";
const TITLE = "Blog: Healthy Eating & Meal Plan Guides for Dubai";
const DESCRIPTION =
  "Nutritionist-written guides from NutriChef: comparing Dubai meal delivery services, calories and macros, GLP-1 and diabetic eating, kids' lunches, office meals and more.";

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: [
    "NutriChef blog",
    "healthy eating Dubai",
    "meal plan guide Dubai",
    "meal delivery comparison Dubai",
    "nutrition tips UAE",
  ],
});

/** /blogs: every published article (lib/blogIndex.ts), newest first. Server-rendered. */
export default function BlogIndexPage() {
  const [featured, ...rest] = BLOG_INDEX;
  const topics = blogTopicCounts();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <BlogIndexSchema
        pageUrl={`${SITE_URL}${PATH}`}
        name="NutriChef Blog"
        description={DESCRIPTION}
        entries={BLOG_INDEX}
      />

      <section className="border-b border-border-subtle bg-bg-light pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-secondary-text">
              <li>
                <Link href="/" className="transition hover:text-primary">
                  Home
                </Link>
              </li>
              <li aria-hidden className="text-secondary-text/50">
                /
              </li>
              <li className="font-medium text-foreground" aria-current="page">
                Blog
              </li>
            </ol>
          </nav>

          <div className="max-w-3xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-secondary-text">
              The NutriChef Blog
            </p>
            <h1 className="font-heading mt-3 text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
              Healthy eating guides for life in Dubai
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-secondary-text sm:text-xl">
              Practical, nutritionist-written advice on choosing a meal plan, hitting your macros and
              eating well through busy weeks, Ramadan and school runs.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border-subtle pt-8 text-sm text-secondary-text">
            <span className="font-semibold text-foreground">{BLOG_INDEX.length} articles</span>
            <span className="hidden h-4 w-px bg-border-subtle sm:block" aria-hidden />
            <ul className="flex flex-wrap gap-2" aria-label="Topics">
              {topics.map(({ topic, count }) => (
                <li
                  key={topic}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-semibold text-foreground"
                >
                  {topic}
                  <span className="text-secondary-text">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 sm:py-20 lg:py-24" aria-labelledby="blog-articles-heading">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {featured ? <BlogFeaturedCard post={featured} /> : null}

          <h2
            id="blog-articles-heading"
            className="font-heading mt-16 text-2xl font-semibold tracking-tight text-foreground sm:mt-20 sm:text-3xl"
          >
            All articles
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {rest.map((post) => (
              <li key={post.slug}>
                <BlogIndexCard post={post} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BlogCtaSection
        cta={{
          heading: "Ready to let a chef handle the cooking?",
          text: "Chef-made, nutritionist-designed meals delivered across Dubai. Pause for up to 10 days. No lock-in.",
          buttonLabel: "See plans",
          buttonHref: "/plans",
        }}
      />
    </div>
  );
}
