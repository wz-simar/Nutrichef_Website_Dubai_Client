"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cx } from "@/components/nc/cx";
import { PAGE_MBAR_ATTR } from "@/components/site/mbarRoutes";
import styles from "./DishPage.module.css";

/**
 * Phones only (kit `.nc-mbar`, shown <768px by CSS): dish thumb, name, kcal
 * and "Add to plan". Slides in once the hero CTAs (#dp-ctas) scroll away and
 * hides again over the footer. Replaces the site-wide bar on dish pages
 * (mbarRoutes.ts marks /menu/<slug> as a page-bar route; the PAGE_MBAR_ATTR
 * marker tells MobileStickyBar this route really has its own bar).
 */
export function DishMobileBar({ label, children }: { label: string; children: ReactNode }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const ctas = document.getElementById("dp-ctas");
    const footer = document.querySelector(".nc-site-footer");
    if (!ctas || typeof IntersectionObserver === "undefined") return;
    let pastCtas = false;
    let footerIn = false;
    const sync = () => setVisible(pastCtas && !footerIn);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === ctas) pastCtas = !e.isIntersecting && e.boundingClientRect.bottom < 0;
        else footerIn = e.isIntersecting;
      }
      sync();
    });
    io.observe(ctas);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={cx("nc nc-mbar", styles.mbar, visible && "nc-is-visible")}
      role="region"
      aria-label={label}
      inert={!visible}
      {...{ [PAGE_MBAR_ATTR]: "" }}
    >
      {children}
    </div>
  );
}
