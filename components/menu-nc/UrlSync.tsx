"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * Reports the current query string to the menu island. Lives in its own
 * <Suspense> so useSearchParams only opts this null-rendering leaf out of
 * static rendering, never the server-rendered dish grid.
 */
export function UrlSync({ onQuery }: { onQuery: (qs: string) => void }) {
  const qs = useSearchParams().toString();
  useEffect(() => {
    onQuery(qs);
  }, [qs, onQuery]);
  return null;
}
