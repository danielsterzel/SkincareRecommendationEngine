"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useMe } from "@/lib/hooks/useMe";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "./nav-items";

export function TabBar({ tone = "light" }: { tone?: "light" | "dark" }) {
  const pathname = usePathname();
  const { data: user } = useMe();
  const dark = tone === "dark";

  if (!user) return null;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(14px,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul
        className={cn(
          "mx-auto grid max-w-sm grid-cols-3 rounded-[26px] p-1.5 transition-colors duration-500",
          dark
            ? "bg-night-sunken shadow-[0_12px_32px_rgb(0_0_0/0.4)]"
            : "bg-surface shadow-float",
        )}
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-medium transition-colors duration-200",
                  active
                    ? dark
                      ? "text-white"
                      : "text-ink"
                    : dark
                      ? "text-white/45"
                      : "text-faint",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="tab-bar-active"
                    transition={{ type: "spring", stiffness: 500, damping: 42 }}
                    className={cn(
                      "absolute inset-0 rounded-[20px]",
                      dark ? "bg-white/8" : "bg-ink/[0.05]",
                    )}
                  />
                )}
                <Icon
                  className="relative size-[22px]"
                  strokeWidth={active ? 2 : 1.7}
                />
                <span className="relative">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
