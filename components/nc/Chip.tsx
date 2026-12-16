import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

interface ChipBase {
  /** Selected state (also sets aria-pressed on buttons). */
  active?: boolean;
  /** Small trailing count, e.g. 142. */
  count?: number | string;
  /** Stone background variant. */
  stone?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

type ChipButtonProps = ChipBase &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };
type ChipLinkProps = ChipBase & { href: string; "aria-label"?: string };
export type ChipProps = ChipButtonProps | ChipLinkProps;

/** Kit chip: a toggle <button> (aria-pressed) or, with href, a <Link>. */
export function Chip(props: ChipProps) {
  const { active, count, stone, icon, className, children } = props;
  const cls = cx("nc-chip", stone && "nc-chip--stone", active && "nc-is-active", className);
  const inner = (
    <>
      {icon}
      {children}
      {count !== undefined ? <span className="nc-count">{count}</span> : null}
    </>
  );
  if (typeof props.href === "string") {
    return (
      <Link href={props.href} className={cls} aria-current={active ? "page" : undefined} aria-label={props["aria-label"]}>
        {inner}
      </Link>
    );
  }
  const {
    active: _a,
    count: _c,
    stone: _s,
    icon: _i,
    className: _cl,
    children: _ch,
    href: _h,
    type = "button",
    ...rest
  } = props as ChipButtonProps;
  void [_a, _c, _s, _i, _cl, _ch, _h];
  return (
    <button type={type} className={cls} aria-pressed={active ?? false} {...rest}>
      {inner}
    </button>
  );
}

/** Wraps chips. `scroll` = single scrolling row (mobile filters). */
export function ChipGroup({
  label,
  scroll,
  className,
  children,
}: {
  /** Accessible name for the group, e.g. "Filter dishes". */
  label: string;
  scroll?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className={cx("nc-chips", scroll && "nc-chips--scroll", className)}>
      {children}
    </div>
  );
}
