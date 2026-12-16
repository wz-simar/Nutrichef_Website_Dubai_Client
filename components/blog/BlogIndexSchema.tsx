import type { BlogIndexEntry } from "@/lib/blogIndex";
import { SITE_URL } from "@/lib/site-config";

/**
 * Blog + ItemList JSON-LD for a blog index page. `pageUrl` is the index page's own
 * absolute URL; articles always resolve to their live root URLs.
 */
export function BlogIndexSchema({
  pageUrl,
  name,
  description,
  entries,
}: {
  pageUrl: string;
  name: string;
  description: string;
  entries: readonly BlogIndexEntry[];
}) {
  const postings = entries.map((post) => ({
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: `${SITE_URL}${post.href}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    image: `${SITE_URL}${post.coverImage?.src ?? "/HeroSection.jpeg"}`,
    author: { "@type": "Organization", name: post.authorName },
  }));

  const blog = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${pageUrl}#blog`,
    name,
    description,
    url: pageUrl,
    publisher: {
      "@type": "Organization",
      name: "NutriChef",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.jpg` },
    },
    blogPost: postings,
  };

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${pageUrl}#articles`,
    name,
    numberOfItems: entries.length,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: entries.map((post, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}${post.href}`,
      name: post.title,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blog) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </>
  );
}
