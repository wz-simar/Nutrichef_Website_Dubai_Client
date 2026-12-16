import localFont from "next/font/local";

/**
 * Brand fonts, self-hosted through next/font so they are preloaded and get
 * metric-matched fallbacks (no Georgia → Fraunces reflow).
 * Exposed as --nc-ff-fraunces / --nc-ff-jakarta; nc-kit.css builds the
 * --nc-font-display / --nc-font-ui stacks from them, and app/styles/new-site.css points the
 * legacy --font-display / --font-ui at the same files.
 *
 * The metric-matched fallback faces ("nc-fraunces-fallback" / "nc-jakarta-fallback")
 * are declared in app/styles/new-site.css with the exact overrides next/font computes
 * (adjustFontFallback against Arial). They are hand-declared, with adjustFontFallback
 * off, because next/font's own size-adjust makes Next add an app-wide
 * <meta name="next-size-adjust"> to every page, including the live site's.
 */
export const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--nc-ff-fraunces",
  adjustFontFallback: false,
  fallback: ["nc-fraunces-fallback", "Georgia", "Times New Roman", "serif"],
});

export const jakarta = localFont({
  src: "./fonts/jakarta-latin.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  variable: "--nc-ff-jakarta",
  adjustFontFallback: false,
  fallback: ["nc-jakarta-fallback", "ui-sans-serif", "system-ui", "sans-serif"],
});

export const fontVariables = `${fraunces.variable} ${jakarta.variable}`;
