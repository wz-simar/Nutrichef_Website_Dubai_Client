/** Plain, always-visible answer box near the top of a page. */
export function ShortAnswer({ text }: { text: string }) {
  return (
    <aside className="rounded-2xl border border-primary/30 bg-primary/[0.08] px-6 py-5 sm:px-8 sm:py-6">
      <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.2em] text-primary">
        Short answer
      </h2>
      <p className="mt-2 text-base leading-relaxed text-foreground sm:text-lg">{text}</p>
    </aside>
  );
}
