"use client";

import { motion } from "motion/react";
import { Check, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/app/ui/Button";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function RoutineCardDone({
  night,
  stepCount,
  onSwitch,
}: {
  night: boolean;
  stepCount: number;
  onSwitch: () => void;
}) {
  const NextIcon = night ? Sun : Moon;

  return (
    <article
      className={cn(
        "flex flex-col items-center rounded-[28px] px-6 pb-8 pt-12 text-center transition-colors duration-500 sm:pt-16",
        night ? "bg-night-surface" : "bg-surface",
      )}
    >
      <div className="relative">
        <motion.span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full",
            night ? "bg-white" : "bg-ink",
          )}
          initial={{ scale: 1, opacity: 0.2 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 1.1, delay: 0.2, ease: "easeOut" }}
        />
        <motion.div
          className={cn(
            "relative flex size-16 items-center justify-center rounded-full",
            night ? "bg-white text-ink" : "bg-ink text-white",
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
        >
          <Check className="size-7" strokeWidth={2.6} />
        </motion.div>
      </div>

      <motion.h2
        {...fadeUp(0.15)}
        className="mt-7 text-[22px] font-semibold tracking-[-0.01em]"
      >
        {night ? "Evening routine done" : "Morning routine done"}
      </motion.h2>
      <motion.p
        {...fadeUp(0.25)}
        className={cn("mt-1.5 text-[15px]", night ? "text-white/55" : "text-muted")}
      >
        All {stepCount} steps applied.{" "}
        {night ? "Your skin can rest now." : "Your skin is set for the day."}
      </motion.p>

      <motion.div {...fadeUp(0.35)} className="mt-8">
        <Button
          variant={night ? "inverse" : "secondary"}
          onClick={onSwitch}
        >
          <NextIcon className="size-4" strokeWidth={1.8} />
          {night ? "See morning routine" : "See evening routine"}
        </Button>
      </motion.div>
    </article>
  );
}
