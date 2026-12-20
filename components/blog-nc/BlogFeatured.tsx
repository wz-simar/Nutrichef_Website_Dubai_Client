import Image from "next/image";
import Link from "next/link";
import { prefetchFor } from "@/lib/redesign/routes";
import { Badge } from "@/components/nc/Badge";
import { Button } from "@/components/nc/Button";
import { cx } from "@/components/nc/cx";
import type { BlogIndexEntry } from "@/lib/blogIndex";
import { hubCardImage } from "@/lib/redesign/blog";
import { HubMeta, TopicTag } from "./BlogHubCard";
import s from "./BlogHub.module.css";

/** The newest article, full width above the grid. */
export function BlogFeatured({ post }: { post: BlogIndexEntry }) {
  const img = hubCardImage(post);
  return (
    <article className={cx("nc-card nc-card--dark", s.featured)} data-blog-featured="">
      <div className={s.featuredMedia}>
        <Image src={img.src} alt={img.alt} fill priority sizes="(max-width: 899px) 100vw, 680px" />
      </div>
      <div className={s.featuredBody}>
        <div className={s.featuredTags}>
          <Badge variant="gold">Latest</Badge>
          <TopicTag post={post} />
        </div>
        <h2 className={cx("nc-h3", s.featuredTitle)}>
          <Link href={post.href} prefetch={prefetchFor(post.href)} data-blog-card="">
            {post.title}
          </Link>
        </h2>
        <p className={s.featuredDesc}>{post.description}</p>
        <HubMeta post={post} className={s.featuredMeta} />
        <div>
          <Button href={post.href} variant="light" arrow aria-label={`Read the article: ${post.title}`}>
            Read the article
          </Button>
        </div>
      </div>
    </article>
  );
}
