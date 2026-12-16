import type { Metadata, Viewport } from "next";
import "@/app/styles/new-site.css";
import { fontVariables } from "@/app/fonts";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { MobileStickyBar } from "@/components/site/MobileStickyBar";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { AuthProvider } from "@/contexts/AuthContext";
import { TenantProvider } from "@/contexts/TenantContext";
import { RegionProvider } from "@/contexts/RegionContext";
import { OrganizationSchema } from "@/components/OrganizationSchema";
import { DeferredAds } from "@/components/DeferredAds";
import { defaultSiteMetadata } from "@/lib/metadata";
import { NC_HOME_META } from "@/lib/redesign/meta";
import { nsUrl } from "@/lib/redesign/routes";

/**
 * Root layout of the redesigned site, staged at /new-site (lib/redesign/routes.ts).
 *
 * This is its own root layout (route group "(new)"), separate from the live site's
 * app/(site)/layout.tsx: its own <html>/<body>, stylesheet, fonts and chrome, so nothing
 * here can leak into the live pages (moving between the two sites is a full page load).
 *
 * Staging SEO: every /new-site page is noindex,nofollow; pages self-canonicalise to
 * their /new-site URL (buildPageMetadata with an ns() path). app/robots.ts and
 * app/sitemap.ts do not list /new-site.
 */
export const metadata: Metadata = {
  ...defaultSiteMetadata,
  description: NC_HOME_META.description,
  alternates: { canonical: nsUrl("/") },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
  icons: {
    icon: [
      { url: "/fav/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/fav/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/fav/favicon.ico",
    apple: "/fav/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function NewSiteRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${fontVariables}`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-screen flex-col antialiased bg-background text-foreground"
      >
        <DeferredAds />
        <OrganizationSchema />
        <AuthProvider>
          <TenantProvider>
            <RegionProvider>
              <AnnouncementBar />
              <SiteHeader />
              <main className="nc-main flex-grow">{children}</main>
              <SiteFooter />
              <MobileStickyBar />
              <WhatsAppButton />
            </RegionProvider>
          </TenantProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
