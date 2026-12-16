"use client";

import { useEffect } from "react";

const MOBILE = "(max-width: 767px)";

/**
 * Footer link groups are <details data-footer-col>. Desktop: always open and the
 * summary is inert. Phones: accordion, only groups without data-fold start open.
 * All links stay in the server HTML either way.
 */
export function FooterAccordionSync() {
  useEffect(() => {
    const cols = Array.from(document.querySelectorAll<HTMLDetailsElement>("details[data-footer-col]"));
    if (!cols.length) return;
    const mq = window.matchMedia(MOBILE);
    const sync = () => cols.forEach((d) => (d.open = mq.matches ? !d.hasAttribute("data-fold") : true));
    const onClick = (e: Event) => {
      if (!mq.matches) e.preventDefault();
    };
    const summaries = cols.map((d) => d.querySelector("summary")).filter((s): s is HTMLElement => s !== null);
    summaries.forEach((s) => {
      s.addEventListener("click", onClick);
      if (!mq.matches) s.setAttribute("tabindex", "-1");
    });
    sync();
    const onChange = () => {
      sync();
      summaries.forEach((s) => (mq.matches ? s.removeAttribute("tabindex") : s.setAttribute("tabindex", "-1")));
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      summaries.forEach((s) => s.removeEventListener("click", onClick));
    };
  }, []);
  return null;
}
