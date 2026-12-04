"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useMe } from "@/lib/hooks/useMe";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/app/ui/Wordmark";
import { ButtonLink } from "@/app/ui/Button";
import { AccountMenu } from "./AccountMenu";
import { NAV_ITEMS, isActive } from "./nav-items";

export function SiteHeader({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const pathname = usePathname();
  const { data: user, isPending } = useMe();
  const dark = tone === "dark";

  return (
    <header
      className={cn(
        "relative z-30 transition-colors duration-500",
        dark ? "text-white [--mark-cutout:var(--night-canvas)]" : "text-ink",
        className,
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5 sm:px-8 lg:h-[72px] lg:px-12">
        <Link
          href={user ? "/skin-space" : "/"}
          aria-label="Aurelia home"
          className="-mx-1 rounded-lg px-1"
        >
          <Wordmark />
        </Link>

        {user && (
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-9 items-center rounded-full px-3.5 text-sm font-medium transition-colors duration-200",
                        active
                          ? dark
                            ? "text-white"
                            : "text-ink"
                          : dark
                            ? "text-white/55 hover:text-white"
                            : "text-muted hover:text-ink",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="site-nav-active"
                          transition={{ type: "spring", stiffness: 500, damping: 42 }}
                          className={cn(
                            "absolute inset-0 rounded-full",
                            dark ? "bg-white/10" : "bg-ink/[0.06]",
                          )}
                        />
                      )}
                      <span className="relative">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <AccountMenu user={user} tone={tone} />
          ) : (
            !isPending && (
              <>
                <ButtonLink href="/login" variant="ghost" size="sm">
                  Log in
                </ButtonLink>
                <ButtonLink href="/register" size="sm">
                  Get started
                </ButtonLink>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
