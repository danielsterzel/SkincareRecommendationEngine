"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { RoutineStep } from "@/lib/skin-profile/routine";
import { categoryDisplay } from "@/lib/skin-profile/routine-labels";

export function StepRail({
  steps,
  stepIndex,
  night,
}: {
  steps: RoutineStep[];
  stepIndex: number;
  night: boolean;
}) {
  return (
    <ol aria-label="Routine steps" className="relative flex flex-col">
      {steps.map((step, index) => {
        const done = index < stepIndex;
        const current = index === stepIndex;
        const last = index === steps.length - 1;
        return (
          <li key={step.id} className="relative flex gap-3.5 pb-6 last:pb-0">
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[11px] top-7 h-[calc(100%-28px)] w-px transition-colors duration-500",
                  done
                    ? night
                      ? "bg-white/60"
                      : "bg-ink/60"
                    : night
                      ? "bg-white/12"
                      : "bg-ink/12",
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "relative flex size-6 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-300",
                done && (night ? "bg-white text-ink" : "bg-ink text-white"),
                current &&
                  (night
                    ? "shadow-[inset_0_0_0_2px_white]"
                    : "shadow-[inset_0_0_0_2px_var(--ink)]"),
                !done &&
                  !current &&
                  (night
                    ? "shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.2)]"
                    : "shadow-[inset_0_0_0_1.5px_rgb(23_22_21/0.16)]"),
              )}
            >
              {done && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 26 }}
                  className="flex"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </motion.span>
              )}
              {current && (
                <span
                  className={cn(
                    "size-2 rounded-full",
                    night ? "bg-white" : "bg-ink",
                  )}
                />
              )}
            </span>
            <span className="min-w-0 pt-0.5">
              <span
                className={cn(
                  "block text-[13px] transition-colors duration-300",
                  night ? "text-white/50" : "text-muted",
                )}
              >
                {categoryDisplay[step.category].label}
                <span className="sr-only">
                  {done ? ", applied" : current ? ", current step" : ""}
                </span>
              </span>
              <span
                className={cn(
                  "block truncate text-[14px] font-medium transition-colors duration-300",
                  current
                    ? ""
                    : done
                      ? night
                        ? "text-white/60"
                        : "text-ink/55"
                      : night
                        ? "text-white/40"
                        : "text-faint",
                )}
              >
                {step.productName}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
