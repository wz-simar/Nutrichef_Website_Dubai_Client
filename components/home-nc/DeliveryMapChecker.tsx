"use client";

import { useId, useState, type FormEvent } from "react";
import { Tbc } from "@/components/nc/Tbc";
import { whatsappLink } from "@/lib/site-config";
import s from "./DeliveryMap.module.css";

export interface CheckerZone {
  emirate: string;
  /** Delivery window (sample), or null when samples are hidden. */
  window: string | null;
  areas: readonly string[];
  /** Shorthand → canonical area name (e.g. "DSO" → "Dubai Silicon Oasis"). */
  aliases?: Readonly<Record<string, string>>;
  freeDelivery?: boolean;
}

type Result =
  | { kind: "idle" }
  /** `place` is the canonical area/emirate name that matched, never the raw query. */
  | { kind: "hit"; place: string; zone: CheckerZone }
  | { kind: "miss"; query: string };

const norm = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9؀-ۿ]+/g, " ")
    .trim();

/** Leading words that don't identify an area on their own ("Al Barsha" → also matches "barsha"). */
const GENERIC_PREFIX = /^(?:al|dubai|the) /;
/** Prefix matches need this many characters, so "bay" or "cit" don't match half the list. */
const MIN_PREFIX = 4;
const MAX_ECHO = 48;

interface Candidate {
  key: string;
  place: string;
  zone: CheckerZone;
}

function candidates(zones: CheckerZone[]): Candidate[] {
  return zones.flatMap((zone) => [
    ...zone.areas.map((place) => ({ key: norm(place), place, zone })),
    ...Object.entries(zone.aliases ?? {}).map(([alias, place]) => ({ key: norm(alias), place, zone })),
    { key: norm(zone.emirate), place: zone.emirate, zone },
  ]);
}

/**
 * Match order: exact name → the query contains a whole name ("JLT cluster D",
 * longest name wins, so "Al Barsha, Dubai" is Al Barsha) → the query starts a
 * name, from the first word or after "Al"/"Dubai"/"The" ("marina", "reem isl").
 * Mid-word and mid-name fragments ("city", "bar") never match.
 */
function findZone(zones: CheckerZone[], query: string): { place: string; zone: CheckerZone } | undefined {
  const q = norm(query);
  if (!q) return undefined;
  const all = candidates(zones);

  const exact = all.find((c) => c.key === q);
  if (exact) return exact;

  const contained = all
    .filter((c) => c.key.length >= 3 && ` ${q} `.includes(` ${c.key} `))
    .sort((a, b) => b.key.length - a.key.length)[0];
  if (contained) return contained;

  if (q.length < MIN_PREFIX) return undefined;
  return all.find((c) => c.key.startsWith(q) || c.key.replace(GENERIC_PREFIX, "").startsWith(q));
}

const echo = (v: string) => (v.length > MAX_ECHO ? `${v.slice(0, MAX_ECHO - 1).trimEnd()}…` : v);

const PinIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
const TickIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5 9-10" />
  </svg>
);
const AskIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
    <path d="M12 7v6M12 17h.01" />
  </svg>
);

/**
 * "Do we deliver to you?" area checker. A simple match against the zone/area
 * list it is given (sample areas when samples are on, emirate names otherwise);
 * anything else points to WhatsApp so the concierge can check the building.
 */
export function DeliveryMapChecker({
  zones,
  popular,
  cutoff,
  showSamples,
  initialQuery,
}: {
  zones: CheckerZone[];
  popular: string[];
  cutoff: string | null;
  showSamples: boolean;
  /**
   * Area to show as an example on first paint (the mockup's "Dubai Marina"
   * result). Ignored unless it matches a zone, so the generic message shows instead.
   */
  initialQuery?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(() => (initialQuery && findZone(zones, initialQuery) ? initialQuery : ""));
  const [result, setResult] = useState<Result>(() => {
    const hit = initialQuery ? findZone(zones, initialQuery) : undefined;
    return hit ? { kind: "hit", place: hit.place, zone: hit.zone } : { kind: "idle" };
  });

  const check = (raw: string) => {
    const query = raw.trim();
    if (!query) {
      setResult({ kind: "idle" });
      return;
    }
    const hit = findZone(zones, query);
    setResult(hit ? { kind: "hit", place: hit.place, zone: hit.zone } : { kind: "miss", query });
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    check(value);
  };

  const emirates = zones.map((z) => z.emirate);
  const coverage = `${emirates.slice(0, -1).join(", ")} & ${emirates[emirates.length - 1]}`;

  return (
    <form className={s.checker} onSubmit={onSubmit} role="search" aria-label="Check delivery to your area">
      <div className={s.checkerLabel}>
        <label htmlFor={`${id}-area`}>Do we deliver to you?</label>
        <small id={`${id}-hint`}>Area, community or building</small>
      </div>
      <div className={s.field}>
        <PinIcon />
        <input
          id={`${id}-area`}
          type="text"
          name="area"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. JLT, Al Reem Island"
          aria-describedby={`${id}-hint ${id}-result`}
          autoComplete="address-level3"
          enterKeyHint="search"
        />
        <button className="nc-btn nc-btn-primary" type="submit">
          Check
        </button>
      </div>

      <p id={`${id}-result`} className={`${s.result} ${result.kind === "miss" ? s.isMiss : ""}`} role="status" aria-live="polite">
        <span className={s.tick}>{result.kind === "miss" ? <AskIcon /> : <TickIcon />}</span>
        {result.kind === "idle" ? (
          <span>
            <b>We deliver across {coverage}.</b> At your door before 10 AM, packed cold.
          </span>
        ) : null}
        {result.kind === "hit" ? (
          <span>
            <b>
              Yes, {result.place} is on our route
              {result.place === result.zone.emirate ? "" : ` (${result.zone.emirate})`}.
            </b>{" "}
            {showSamples && result.zone.window ? (
              <>
                Arrives <Tbc>{result.zone.window}</Tbc>
                {result.zone.freeDelivery ? (
                  <>
                    , delivery <Tbc>free</Tbc> in {result.zone.emirate}
                  </>
                ) : null}
                .{cutoff ? (
                  <>
                    {" "}
                    Order by <Tbc>{cutoff}</Tbc> for tomorrow.
                  </>
                ) : null}
              </>
            ) : (
              <>At your door before 10 AM on every delivery day.</>
            )}
          </span>
        ) : null}
        {result.kind === "miss" ? (
          <span>
            <b>We&apos;re not sure about {echo(result.query)} yet.</b>{" "}
            <a
              className={s.resultLink}
              href={whatsappLink(`Hi NutriChef, do you deliver to ${result.query}?`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Message us on WhatsApp
            </a>{" "}
            and we&apos;ll check your building.
          </span>
        ) : null}
      </p>

      <div className={s.popular}>
        <span id={`${id}-popular`}>Popular</span>
        <div className={s.chips} role="group" aria-labelledby={`${id}-popular`}>
          {popular.map((area) => (
            <button
              key={area}
              type="button"
              className="nc-chip"
              onClick={() => {
                setValue(area);
                check(area);
              }}
            >
              {area}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
