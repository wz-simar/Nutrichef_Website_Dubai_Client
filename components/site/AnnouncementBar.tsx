import { Marquee } from "@/components/nc/Marquee";
import { Tbc } from "@/components/nc/Tbc";
import { ANNOUNCEMENTS, SHOW_SAMPLES } from "@/lib/redesign/samples";

/** Thin forest marquee above the header (server-rendered, CSS-only motion). */
export function AnnouncementBar() {
  const items = ANNOUNCEMENTS.filter((a) => SHOW_SAMPLES || !a.sample);
  return (
    <div className="nc nc-announce" role="region" aria-label="Announcements">
      <Marquee flush duration={36} gap={40}>
        {items.map((a) => (
          <span key={a.text} className="nc-announce__item">
            {a.text}
            {a.sample ? <Tbc>{a.sample}</Tbc> : null}
            {a.after ?? null}
          </span>
        ))}
      </Marquee>
    </div>
  );
}
