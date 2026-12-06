"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Cases", match: (path: string) => path === "/" || path.startsWith("/cases") },
  { href: "/new", label: "New comparison", match: (path: string) => path.startsWith("/new") },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="flex items-stretch" aria-label="Main">
      {LINKS.map((link) => {
        const current = link.match(path);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={clsx(
              "-mb-px flex items-center border-b px-3 text-sm transition-colors duration-150 ease-out",
              current ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
