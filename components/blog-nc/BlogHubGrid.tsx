"use client";

import { useMemo, useState } from "react";
import { Chip, ChipGroup } from "@/components/nc/Chip";
import type { BlogIndexEntry, BlogTopic } from "@/lib/blogIndex";
import { BlogHubCard } from "./BlogHubCard";
import s from "./BlogHub.module.css";

/**
 * Topic filter + article grid (the hub's only client island). Server-renders "All": every
 * article except the featured one, which the page shows above. Choosing a topic filters in
 * place and lists every article on it, the featured one included.
 */
export function BlogHubGrid({
  posts,
  topics,
  featuredSlug,
}: {
  posts: readonly BlogIndexEntry[];
  topics: readonly { topic: BlogTopic; count: number }[];
  featuredSlug?: string;
}) {
  const [topic, setTopic] = useState<BlogTopic | null>(null);
  const shown = useMemo(
    () => (topic ? posts.filter((p) => p.topic === topic) : posts.filter((p) => p.slug !== featuredSlug)),
    [posts, topic, featuredSlug],
  );

  return (
    <>
      <ChipGroup label="Filter articles by topic" className={s.chips}>
        <Chip active={topic === null} count={posts.length} onClick={() => setTopic(null)}>
          All
        </Chip>
        {topics.map(({ topic: t, count }) => (
          <Chip key={t} active={topic === t} count={count} onClick={() => setTopic(t)}>
            {t}
          </Chip>
        ))}
      </ChipGroup>
      <p className="nc-sr-only" aria-live="polite">
        {topic ? `${shown.length} articles about ${topic}` : `All ${posts.length} articles`}
      </p>
      <ul className={s.grid}>
        {shown.map((post) => (
          <li key={post.slug}>
            <BlogHubCard post={post} />
          </li>
        ))}
      </ul>
    </>
  );
}
