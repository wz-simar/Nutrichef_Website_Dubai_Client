import type { ReactNode } from "react";
import { cx } from "./cx";

export interface AccordionItemData {
  id?: string;
  question: ReactNode;
  answer: ReactNode;
}

/**
 * Native <details>/<summary> accordion (answers stay in the server HTML for
 * SEO/FAQ schema). `exclusive` uses the native `name` attribute so only one
 * item is open at a time (no JS).
 */
export function Accordion({
  items,
  defaultOpen,
  exclusive = true,
  name = "nc-acc",
  className,
}: {
  items: AccordionItemData[];
  /** Index opened on first render. */
  defaultOpen?: number;
  exclusive?: boolean;
  /** Group name when several exclusive accordions share a page. */
  name?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {items.map((it, i) => (
        <AccordionItem key={it.id ?? i} id={it.id} question={it.question} open={i === defaultOpen} name={exclusive ? name : undefined}>
          {it.answer}
        </AccordionItem>
      ))}
    </div>
  );
}

export function AccordionItem({
  id,
  question,
  open,
  name,
  className,
  children,
}: {
  id?: string;
  question: ReactNode;
  open?: boolean;
  name?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details id={id} className={cx("nc-acc", className)} open={open} name={name}>
      <summary>{question}</summary>
      <div className="nc-acc__body">{children}</div>
    </details>
  );
}
