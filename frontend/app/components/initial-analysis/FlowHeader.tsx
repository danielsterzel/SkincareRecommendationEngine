"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { Wordmark } from "@/app/ui/Wordmark";

export function FlowHeader({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  return (
    <header className="relative z-20">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8 lg:h-[72px] lg:px-12">
        <Link
          href="/skin-space"
          aria-label="Aurelia home"
          className="-mx-1 justify-self-start rounded-lg px-1"
        >
          <Wordmark />
        </Link>

        <div
          role="progressbar"
          aria-label="Analysis progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completed}
          className="flex w-40 gap-1.5 sm:w-56"
        >
          {Array.from({ length: total }, (_, index) => (
            <span
              key={index}
              className="relative h-1 flex-1 overflow-hidden rounded-full bg-ink/10"
            >
              <motion.span
                initial={false}
                animate={{ scaleX: index < completed ? 1 : 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 origin-left rounded-full bg-ink"
              />
            </span>
          ))}
        </div>

        <Link
          href="/skin-space"
          aria-label="Leave analysis"
          className="flex size-10 items-center justify-center justify-self-end rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
        >
          <X className="size-5" strokeWidth={1.8} />
        </Link>
      </div>
    </header>
  );
}
