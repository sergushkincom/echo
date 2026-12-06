import clsx from "clsx";
import type { ReactNode } from "react";

/**
 * A numbered section. The index sits in the margin, on the first baseline,
 * and the heading text stays free of the number.
 */
export function Folio({
  n,
  title,
  titleAs: Tag = "h2",
  titleId,
  className,
  children,
}: {
  n: string;
  title: ReactNode;
  titleAs?: "h1" | "h2";
  titleId?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={clsx("grid grid-cols-[1.75rem_minmax(0,1fr)] items-baseline gap-x-3", className)}>
      <span aria-hidden className="font-mono text-[13px] tabular-nums text-muted">
        {n}
      </span>
      <Tag id={titleId} className={Tag === "h1" ? "type-display" : "type-section"}>
        <span className="sr-only">Section {Number(n)}. </span>
        {title}
      </Tag>
      {children ? <div className="col-start-2 min-w-0">{children}</div> : null}
    </div>
  );
}
