import Image from "next/image";
import Link from "next/link";
import type { BlogIndexEntry } from "@/lib/blogIndex";
import { formatBlogDate } from "@/lib/blog/utils";

/**
 * Cover for an index card: the post's own image, or (when the post only uses the shared
 * site photo) a branded panel so the grid is not the same picture fifteen times.
 */
function CardMedia({
  post,
  sizes,
  priority,
}: {
  post: BlogIndexEntry;
  sizes: string;
  priority?: boolean;
}) {
  if (post.hasOwnCover && post.coverImage) {
    return (
      <Image
        src={post.coverImage.src}
        alt={post.coverImage.alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition duration-500 group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex flex-col justify-between bg-emerald-deep p-6 text-background sm:p-7"
      style={{
        backgroundImage:
          "radial-gradient(circle at 85% 15%, rgba(201,164,92,0.28), transparent 45%), radial-gradient(circle at 10% 100%, rgba(255,255,255,0.08), transparent 55%)",
      }}
    >
      <p className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-gold-soft">
        {post.topic}
      </p>
      <p className="flex items-end gap-3">
        <span className="font-heading text-6xl font-semibold leading-none text-white/90">
          {post.readTimeMinutes}
        </span>
        <span className="pb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
          min read
        </span>
      </p>
    </div>
  );
}

function Meta({ post }: { post: BlogIndexEntry }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-secondary-text">
      <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
      <span aria-hidden>·</span>
      <span>{post.readTimeMinutes} min read</span>
    </p>
  );
}

function TopicChip({ topic }: { topic: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1 text-xs font-semibold text-primary">
      {topic}
    </span>
  );
}

/** Large card for the newest article at the top of /blogs. */
export function BlogFeaturedCard({ post }: { post: BlogIndexEntry }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm transition hover:shadow-md">
      <Link
        href={post.href}
        data-blog-card=""
        className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[22rem]">
          <CardMedia post={post} priority sizes="(max-width: 1024px) 100vw, 640px" />
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-secondary-text">
              Latest article
            </span>
            <TopicChip topic={post.topic} />
          </div>
          <h2 className="font-heading mt-4 text-3xl font-semibold leading-tight tracking-tight text-foreground transition group-hover:text-primary sm:text-4xl">
            {post.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-secondary-text sm:text-lg">{post.description}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
            <Meta post={post} />
            <span className="text-sm font-semibold text-primary underline-offset-4 group-hover:underline">
              Read article
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

/** Grid card on /blogs. */
export function BlogIndexCard({ post }: { post: BlogIndexEntry }) {
  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={post.href} data-blog-card="" className="flex h-full flex-col">
        <div className="relative aspect-[16/10] overflow-hidden">
          <CardMedia post={post} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <div>
            <TopicChip topic={post.topic} />
          </div>
          <h3 className="font-heading mt-4 text-xl font-semibold leading-snug text-foreground transition group-hover:text-primary">
            {post.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-secondary-text">
            {post.description}
          </p>
          <div className="mt-auto pt-6">
            <Meta post={post} />
          </div>
        </div>
      </Link>
    </article>
  );
}
