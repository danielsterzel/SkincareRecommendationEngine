"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { RoutineStep } from "@/lib/skin-profile/routine";
import { BRAND_DISPLAY_NAMES } from "@/lib/domain/brand_name";
import {
  categoryDisplay,
  concernLabels,
} from "@/lib/skin-profile/routine-labels";

export function RoutineCard({
  step,
  stepNumber,
  totalSteps,
  applied,
  night,
  onApply,
}: {
  step: RoutineStep;
  stepNumber: number;
  totalSteps: number;
  applied: boolean;
  night: boolean;
  onApply: () => void;
}) {
  const { label, icon: CategoryIcon } = categoryDisplay[step.category];
  const muted = night ? "text-white/55" : "text-muted";

  return (
    <article
      aria-label={`${label}: ${step.productName}`}
      className={cn(
        "flex flex-col rounded-[28px] p-4 transition-colors duration-500 sm:p-5",
        night ? "bg-night-surface" : "bg-surface",
      )}
    >
      <div
        className={cn(
          "relative flex h-44 items-center justify-center rounded-[22px] transition-colors duration-500 sm:h-56",
          night ? "bg-night-sunken text-white/30" : "bg-sunken text-ink/25",
        )}
      >
        <CategoryIcon className="size-14" strokeWidth={1.1} />
        <span
          className={cn(
            "absolute left-4 top-4 rounded-full px-3 py-1 text-[13px] font-medium",
            night ? "bg-white/8 text-white" : "bg-surface text-ink",
          )}
        >
          {label}
        </span>
        <span className={cn("absolute right-4 top-4 py-1 text-[13px] tabular-nums", muted)}>
          {stepNumber} of {totalSteps}
        </span>
      </div>

      <div className="px-1 pt-5">
        <p className={cn("text-[14px]", muted)}> {BRAND_DISPLAY_NAMES[step.brand]}</p>
        <h2 className="capitalize mt-0.5 text-[20px] font-semibold leading-snug tracking-[-0.01em]">
          {step.productName} 
        </h2>
        <p className={cn("mt-2 text-[15px] leading-relaxed", muted)}>
          {step.howToUse}
        </p>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 px-1 pb-1">
        <div className="min-w-0">
          <p className={cn("mb-2 text-[13px]", muted)}>Helps with</p>
          <ul className="flex flex-wrap gap-1.5">
            {step.helpsWith.map((concern) => (
              <li
                key={concern}
                className={cn(
                  "rounded-full px-3 py-1 text-[13px]",
                  night ? "bg-white/8 text-white/85" : "bg-ink/[0.055] text-ink",
                )}
              >
                {concernLabels[concern]}
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onApply}
          disabled={applied}
          aria-pressed={applied}
          aria-label={`Mark ${step.productName} as applied`}
          className="group flex shrink-0 flex-col items-center gap-1.5"
        >
          <motion.span
            animate={{ scale: applied ? [1, 1.12, 1] : 1 }}
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.35 }}
            className={cn(
              "flex size-14 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-300",
              applied
                ? night
                  ? "bg-white text-ink"
                  : "bg-ink text-white"
                : night
                  ? "shadow-[inset_0_0_0_2px_rgb(255_255_255/0.5)] group-hover:shadow-[inset_0_0_0_2px_rgb(255_255_255/0.9)]"
                  : "shadow-[inset_0_0_0_2px_rgb(23_22_21/0.25)] group-hover:shadow-[inset_0_0_0_2px_rgb(23_22_21/0.6)]",
            )}
          >
            <motion.span
              initial={false}
              animate={{ scale: applied ? 1 : 0, opacity: applied ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="flex"
            >
              <Check className="size-6" strokeWidth={2.6} />
            </motion.span>
          </motion.span>
          <span className={cn("text-[12px] font-medium", applied ? "" : muted)}>
            {applied ? "Applied" : "Done?"}
          </span>
        </button>
      </div>
    </article>
  );
}
