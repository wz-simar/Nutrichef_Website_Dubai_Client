"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Renders its (server-rendered) children everywhere except on the given paths
 * (exact match, trailing slash ignored). usePathname also works during SSR, so the
 * hidden markup is not in the server HTML either.
 *
 *   <HideOnPaths paths={[NS.plans]}>…footer CTA strip…</HideOnPaths>
 */
export function HideOnPaths({ paths, children }: { paths: readonly string[]; children: ReactNode }) {
  const pathname = usePathname();
  const here = (pathname ?? "").replace(/\/+$/, "") || "/";
  if (paths.some((p) => (p.replace(/\/+$/, "") || "/") === here)) return null;
  return <>{children}</>;
}
