import type { Metadata, Viewport } from "next";
import NotFound from "next/dist/client/components/builtin/not-found";
import SiteRootLayout, {
  metadata as siteMetadata,
  viewport as siteViewport,
} from "./(site)/layout";

/**
 * 404 for URLs that match no route (next.config.ts: experimental.globalNotFound).
 *
 * The app has two root layouts, app/(site)/layout.tsx (live site) and
 * app/(new)/new-site/layout.tsx (redesign staged at /new-site), so there is no
 * app/layout.tsx for Next to render its 404 with. This renders exactly what the single
 * root layout rendered before: the live site's root layout (Navbar, Footer, fonts,
 * metadata) around Next's built-in 404 UI, server-side.
 */
export const metadata: Metadata = siteMetadata;
export const viewport: Viewport = siteViewport;

export default function GlobalNotFound() {
  return (
    <SiteRootLayout>
      <NotFound />
    </SiteRootLayout>
  );
}
