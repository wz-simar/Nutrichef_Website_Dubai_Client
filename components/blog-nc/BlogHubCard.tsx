import Image from "next/image";
import Link from "next/link";
import { prefetchFor } from "@/lib/redesign/routes";
import { ArrowIcon } from "@/components/nc/icons";
import { cx } from "@/components/nc/cx";
import type { BlogIndexEntry } from "@/lib/blogIndex";
import { formatBlogDate } from "@/lib/blog/utils";
import { TOPIC_WEDGE, hubCardImage } from "@/lib/redesign/blog";
import s from "./BlogHub.module.css";

/** Date · read time line. */
export function HubMeta({ post, className }: { post: BlogIndexEntry; className?: string }) {
  return (
    <p className={cx(s.meta, className)}>
      <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{post.readTimeMinutes} min read</span>
    </p>
  );
}

/** Topic tag in the topic's wedge colour. */
export function TopicTag({ post }: { post: BlogIndexEntry }) {
  return <span className={cx(s.topic, `nc-w-${TOPIC_WEDGE[post.topic]}`)}>{post.topic}</span>;
}

/** Grid card on the hub. Links to the article's live URL. Server-safe (no hooks). */
export function BlogHubCard({ post }: { post: BlogIndexEntry }) {
  const img = hubCardImage(post);
  return (
    <article className={cx("nc-card nc-card--lift", s.card)}>
      <Link href={post.href} prefetch={prefetchFor(post.href)} className={s.cardLink} data-blog-card="">
        <div className={cx(s.cardMedia, `nc-w-${TOPIC_WEDGE[post.topic]}`)}>
          <Image src={img.src} alt={img.alt} fill sizes="(max-width: 767px) 100vw, (max-width: 1100px) 50vw, 420px" />
        </div>
        <div className={s.cardBody}>
          <TopicTag post={post} />
          <h3 className={cx("nc-h4", s.cardTitle)}>{post.title}</h3>
          <p className={s.cardDesc}>{post.description}</p>
          <div className={s.cardFoot}>
            <HubMeta post={post} />
            <ArrowIcon className={s.cardArrow} aria-hidden="true" />
          </div>
        </div>
      </Link>
    </article>
  );
}
