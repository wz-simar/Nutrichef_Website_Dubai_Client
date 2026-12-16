"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { REGIONS } from "@/lib/regions";
import { useRegion } from "@/contexts/RegionContext";
import { GlobeIcon } from "@/components/nc/icons";
import {
  parseGoogtransTarget,
  setGoogtransCookie,
  getGoogleCombo,
  syncComboToLang,
  dispatchLanguageChange,
  LANGUAGE_CHANGE_EVENT,
} from "@/lib/googleTranslateShared";

const LANGS = [
  { code: "", label: "English", native: "EN" },
  { code: "ar", label: "Arabic", native: "العربية" },
] as const;

const noopSubscribe = () => () => {};

type Props = {
  /** Extra classes on the trigger (e.g. hide below a breakpoint). */
  className?: string;
  /** Where the panel opens: below-right (header) or below-left (drawer). */
  align?: "right" | "left";
};

/**
 * Header country + language selector. UAE always listed first.
 * Selecting a market routes to its landing page; selecting Arabic drives the
 * existing Google Website Translator cookie flow (see googleTranslateShared).
 */
export function RegionSelector({ className = "", align = "right" }: Props) {
  const { region, setRegionCode } = useRegion();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Cookie value on first render (server: English); explicit picks override it.
  const cookieLang = useSyncExternalStore(
    noopSubscribe,
    () => (parseGoogtransTarget() === "ar" ? "ar" : ""),
    () => "",
  );
  const [picked, setLang] = useState<string | null>(null);
  const lang = picked ?? cookieLang;
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onExternal = (e: Event) => {
      const code = (e as CustomEvent<{ code: string }>).detail?.code;
      if (typeof code === "string") setLang(code === "ar" ? "ar" : "");
    };
    window.addEventListener(LANGUAGE_CHANGE_EVENT, onExternal);
    return () => window.removeEventListener(LANGUAGE_CHANGE_EVENT, onExternal);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectRegion = (code: string, path: string) => {
    setRegionCode(code);
    setOpen(false);
    router.push(path);
  };

  const selectLang = (code: string) => {
    setLang(code);
    setOpen(false);
    const combo = getGoogleCombo();
    if (combo && combo.options.length > 0) {
      syncComboToLang(combo, code);
      combo.dispatchEvent(new Event("change", { bubbles: true }));
      dispatchLanguageChange(code);
      return;
    }
    setGoogtransCookie(code);
    dispatchLanguageChange(code);
    window.location.reload();
  };

  return (
    <div ref={wrapRef} className="notranslate relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Region: ${region.name}. Language: ${lang === "ar" ? "Arabic" : "English"}. Change region or language`}
        className={`nc-region transition-colors hover:bg-[rgba(19,51,41,0.06)] ${className}`}
      >
        <GlobeIcon />
        <span>
          {region.nameShort} · {lang === "ar" ? "ع" : "EN"}
        </span>
      </button>

      {open ? (
        <div className={`absolute ${align === "left" ? "left-0" : "right-0"} top-full z-[90] mt-2 w-[280px] overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-[0_24px_64px_-16px_rgba(18,42,30,0.28)]`}>
          <p className="px-4 pb-1 pt-3.5 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-secondary-text">
            Choose your market
          </p>
          <ul role="listbox" aria-label="Country">
            {REGIONS.map((r) => {
              const active = r.code === region.code;
              return (
                <li key={r.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => selectRegion(r.code, r.path)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-bg-light ${
                      active ? "bg-primary/[0.07]" : ""
                    }`}
                  >
                    <span className="text-xl leading-none" aria-hidden>
                      {r.flag}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {r.name}
                      </span>
                      <span className="block text-xs text-secondary-text">
                        {r.status === "live"
                          ? `Delivering now · ${r.currency}`
                          : "Opening soon · Priority list"}
                      </span>
                    </span>
                    {active ? (
                      <svg
                        className="h-4 w-4 shrink-0 text-primary"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-border-subtle px-4 pb-1 pt-3 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-secondary-text">
            Language
          </p>
          <div className="flex gap-2 px-4 pb-4 pt-1">
            {LANGS.map((l) => {
              const active = lang === l.code;
              return (
                <button
                  key={l.code || "en"}
                  type="button"
                  onClick={() => selectLang(l.code)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border-subtle text-foreground hover:bg-bg-light"
                  }`}
                >
                  {l.native}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
