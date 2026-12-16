import Image from "next/image";
import Link from "next/link";
import { cx } from "./cx";
import { NS } from "@/lib/redesign/routes";

/** NutriChef wordmark link (kit `.nc-logo`). `invert` for dark bands. */
export function Logo({
  invert,
  height,
  className,
  onClick,
}: {
  invert?: boolean;
  /** Rendered height in px (CSS default: 30 desktop / 24 mobile). */
  height?: number;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link href={NS.home} className={cx("nc-logo", invert && "nc-logo--invert", className)} aria-label="NutriChef home" onClick={onClick}>
      <Image
        src="/brand/logo.webp"
        alt="NutriChef"
        width={480}
        height={115}
        sizes="200px"
        style={height ? { height, width: "auto" } : undefined}
      />
    </Link>
  );
}
