import Link from "next/link";
import { prefetchFor } from "@/lib/redesign/routes";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { ArrowIcon } from "./icons";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "dark" | "light" | "gold" | "whatsapp";
export type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full width. */
  block?: boolean;
  /** Round icon-only button (give it an aria-label). */
  icon?: boolean;
  /** Light text/border for secondary/ghost on dark bands (outside .nc-section--dark). */
  onDark?: boolean;
  /** Append the kit's sliding arrow. */
  arrow?: boolean;
  className?: string;
  children?: ReactNode;
}

interface LinkProps extends BaseProps {
  href: string;
  /** Opens in a new tab with rel=noopener (auto for http(s) links to other hosts). */
  external?: boolean;
  prefetch?: boolean;
  "aria-label"?: string;
  onClick?: () => void;
}

type NativeButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };

export type ButtonProps = LinkProps | NativeButtonProps;

export function buttonClass({
  variant = "primary",
  size = "md",
  block,
  icon,
  onDark,
  className,
}: Pick<BaseProps, "variant" | "size" | "block" | "icon" | "onDark" | "className">): string {
  return cx(
    "nc-btn",
    `nc-btn-${variant}`,
    size === "sm" && "nc-btn-sm",
    size === "lg" && "nc-btn-lg",
    block && "nc-btn-block",
    icon && "nc-btn-icon",
    onDark && "nc-on-dark",
    className,
  );
}

/**
 * Kit pill button. Renders a Next <Link> when `href` is set, otherwise a
 * <button type="button">. Server-safe.
 */
export function Button(props: ButtonProps) {
  const { variant, size, block, icon, onDark, arrow, className, children } = props;
  const cls = buttonClass({ variant, size, block, icon, onDark, className });
  const content = (
    <>
      {children}
      {arrow ? <ArrowIcon className="nc-arrow" /> : null}
    </>
  );

  if (typeof props.href === "string") {
    const { href, external, prefetch, onClick } = props;
    const isExternal = external ?? /^(https?:)?\/\//.test(href);
    if (isExternal || /^(mailto|tel):/.test(href)) {
      return (
        <a
          href={href}
          className={cls}
          aria-label={props["aria-label"]}
          onClick={onClick}
          {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} prefetch={prefetch ?? prefetchFor(href)} aria-label={props["aria-label"]} onClick={onClick}>
        {content}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    block: _b,
    icon: _i,
    onDark: _o,
    arrow: _a,
    className: _c,
    children: _ch,
    href: _h,
    type = "button",
    ...rest
  } = props as NativeButtonProps;
  void [_v, _s, _b, _i, _o, _a, _c, _ch, _h];
  return (
    <button type={type} className={cls} {...rest}>
      {content}
    </button>
  );
}
