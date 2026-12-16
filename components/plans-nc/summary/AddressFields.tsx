"use client";
/**
 * Delivery address fields bound to the builder's single `address` object. Rendered twice on /plans
 * (Taste Trial panel and step 5) with different id prefixes; both edit the same draft, which the
 * hook restores from the last saved address and saves at checkout.
 */
import type { ReactNode } from "react";
import { incompleteAddressMessage, UAE_EMIRATES, type DeliveryAddressDraft, type Emirate } from "@/lib/orderDraft";
import { cx } from "@/components/nc/cx";
import f from "./Form.module.css";

const FIELDS = [
  { key: "area", label: "Area / community", placeholder: "e.g. JLT, Al Nahda", auto: "address-level2", optional: false },
  { key: "building", label: "Building / villa name", placeholder: "e.g. Lake Tower 2", auto: "address-line2", optional: false },
  { key: "line1", label: "Flat, villa or street", placeholder: "e.g. Flat 1204, Cluster D", auto: "address-line1", optional: false },
  { key: "postalCode", label: "PIN / postal code", placeholder: "e.g. 00000", auto: "postal-code", optional: false },
  { key: "landmark", label: "Landmark", placeholder: "e.g. Next to Carrefour", auto: "off", optional: true },
] as const;

/** Required fields, in the order lib/orderDraft checks them (its message names the first one that fails). */
const REQUIRED = ["line1", "area", "building", "postalCode"] as const;
type RequiredKey = (typeof REQUIRED)[number];
const FILLED: Record<RequiredKey, string> = { line1: "filled", area: "filled", building: "filled", postalCode: "filled" };

/** True when `message` is one of lib/orderDraft's incomplete-address messages (derived, not copied). */
function isAddressMessage(address: DeliveryAddressDraft, message: string | null | undefined): boolean {
  if (!message) return false;
  return REQUIRED.some((k) => incompleteAddressMessage({ ...address, ...FILLED, [k]: "" }) === message);
}

/**
 * Required fields that are still invalid, while `message` (the form's error) is an address error;
 * otherwise none. Each field is tested on its own with lib/orderDraft's rule, so nothing is duplicated.
 */
export function invalidAddressFields(address: DeliveryAddressDraft, message: string | null | undefined): RequiredKey[] {
  if (!isAddressMessage(address, message)) return [];
  return REQUIRED.filter((k) => incompleteAddressMessage({ ...address, ...FILLED, [k]: address[k] }) !== null);
}

/** Moves focus to the first invalid address field (scrolled to the middle of the screen). */
export function focusFirstInvalidAddressField(idPrefix: string, address: DeliveryAddressDraft, message: string | null | undefined): boolean {
  const k = invalidAddressFields(address, message)[0];
  const el = k ? document.getElementById(`${idPrefix}-${k}`) : null;
  if (!el) return false;
  focusField(el);
  return true;
}

/** Focus without the browser's instant jump, then bring the field to the middle of the screen. */
export function focusField(el: HTMLElement) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
}

export function AddressFields({
  idPrefix,
  address,
  onChange,
  emirateHint,
  invalid = [],
  errorId,
}: {
  idPrefix: string;
  address: DeliveryAddressDraft;
  onChange: (patch: Partial<DeliveryAddressDraft>) => void;
  /** Line under the emirate select (delivery fee for the chosen emirate). */
  emirateHint?: ReactNode;
  /** Fields to mark invalid (aria-invalid + red border), e.g. from invalidAddressFields(). */
  invalid?: readonly string[];
  /** id of the visible error message, linked from each invalid field. */
  errorId?: string;
}) {
  const id = (k: string) => `${idPrefix}-${k}`;
  return (
    <div className={f.grid}>
      <div className={f.field}>
        <label className={f.label} htmlFor={id("emirate")}>
          Emirate
        </label>
        <select
          id={id("emirate")}
          className={f.input}
          value={address.emirate}
          autoComplete="address-level1"
          aria-describedby={emirateHint ? id("emirate-hint") : undefined}
          onChange={(e) => onChange({ emirate: e.target.value as Emirate })}
        >
          {UAE_EMIRATES.map((em) => (
            <option key={em} value={em}>
              {em}
            </option>
          ))}
        </select>
        {emirateHint ? (
          <span className={f.hint} id={id("emirate-hint")}>
            {emirateHint}
          </span>
        ) : null}
      </div>
      {FIELDS.map((fd) => {
        const bad = invalid.includes(fd.key);
        return (
          <div key={fd.key} className={f.field}>
            <label className={f.label} htmlFor={id(fd.key)}>
              {fd.label}
              {fd.optional ? <small>(optional)</small> : null}
            </label>
            <input
              id={id(fd.key)}
              className={f.input}
              type="text"
              value={address[fd.key]}
              autoComplete={fd.auto}
              placeholder={fd.placeholder}
              required={!fd.optional}
              aria-required={!fd.optional}
              aria-invalid={bad || undefined}
              aria-describedby={bad && errorId ? errorId : undefined}
              onChange={(e) => onChange({ [fd.key]: e.target.value })}
            />
          </div>
        );
      })}
      <div className={cx(f.field, f.full)}>
        <label className={f.label} htmlFor={id("maps")}>
          Google Maps link <small>(optional)</small>
        </label>
        <input
          id={id("maps")}
          className={f.input}
          type="url"
          inputMode="url"
          value={address.mapsUrl}
          placeholder="Paste a pin link to help our driver"
          onChange={(e) => onChange({ mapsUrl: e.target.value })}
        />
      </div>
    </div>
  );
}
