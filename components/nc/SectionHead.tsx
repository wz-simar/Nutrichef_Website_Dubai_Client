import type { ReactNode } from "react";
import { cx } from "./cx";
import { Eyebrow } from "./Eyebrow";

/**
 * Section heading block. Put the soft accent in <em>:
 *   <SectionHead eyebrow="This week's menu" title={<>Fresh from the pass, <em>every morning.</em></>} />
 * Pass `id` and use it for the section's aria-labelledby.
 */
export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  id,
  as: Tag = "h2",
  size = "h2",
  layout = "left",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** Right-hand action (split layout), e.g. a Button. */
  action?: ReactNode;
  /** id of the heading element. */
  id?: string;
  as?: "h1" | "h2" | "h3";
  size?: "display" | "h1" | "h2" | "h3";
  layout?: "left" | "center" | "split";
  className?: string;
}) {
  const heading = (
    <Tag id={id} className={`nc-${size}`}>
      {title}
    </Tag>
  );
  if (layout === "split") {
    return (
      <div className={cx("nc-section-head nc-section-head--split", className)}>
        <div className="nc-stack">
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          {heading}
          {lead ? <p className="nc-lead">{lead}</p> : null}
        </div>
        {action ? <div>{action}</div> : null}
      </div>
    );
  }
  return (
    <div className={cx("nc-section-head", layout === "center" && "nc-section-head--center", className)}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      {heading}
      {lead ? <p className="nc-lead">{lead}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}
