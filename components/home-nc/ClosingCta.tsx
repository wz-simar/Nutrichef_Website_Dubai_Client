import type { HomeSectionProps } from "./types";

/**
 * 05 · Closing CTA. Intentionally renders nothing: the approved mockup closes the
 * homepage with the footer's "Hungry yet? Start with the Taste Trial." strip, which
 * SiteFooter already renders on every page. A second band here would repeat it.
 * Kept as a component so app/page.tsx stays unchanged; give it content only if the
 * footer strip is ever removed.
 */
export function ClosingCta(_props: HomeSectionProps) {
  void _props;
  return null;
}
