"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "List" },
  { href: "/calendar", label: "Calendar" },
] as const;

export function NavTabs() {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-1 rounded-xl bg-[var(--surface)] p-1"
      aria-label="Views"
    >
      {TABS.map((tab) => {
        const active =
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-medium transition ${
              active
                ? "bg-white text-[var(--foreground)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
