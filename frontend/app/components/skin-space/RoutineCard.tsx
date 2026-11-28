import { motion } from "motion/react";
import { AnimatedCheck } from "../initial-analysis/AnimatedCheck";
import { cn } from "@/lib/cn";
import { Card } from "@/app/base-components/Card";
import type { RoutineStep } from "@/lib/skin-profile/routine";
import {
  categoryDisplay,
  concernLabels,
} from "@/lib/skin-profile/routine-labels";

type RoutineCardProps = {
  step: RoutineStep;
  stepNumber: number;
  totalSteps: number;
  applied: boolean;
  isMorning: boolean;
  onApply: () => void;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function RoutineCard({
  step,
  stepNumber,
  totalSteps,
  applied,
  isMorning,
  onApply,
}: RoutineCardProps) {
  const { label, icon: CategoryIcon } = categoryDisplay[step.category];
  const mutedText = isMorning ? "text-stone" : "text-offwhite/60";

  return (
    <Card
      className={cn(
        "rounded-card p-4 flex flex-col transition-colors duration-500",
        isMorning ? "shadow-sm" : "bg-white/[0.06] shadow-none",
      )}
    >
      <div className={cn("flex justify-between text-[11px]", mutedText)}>
        <span className="uppercase tracking-[0.12em]">{label}</span>
        <span>
          {pad(stepNumber)} / {pad(totalSteps)}
        </span>
      </div>

      <div
        className={cn(
          "h-40 rounded-2xl flex items-center justify-center mt-3 mb-4 transition-colors duration-500",
          isMorning
            ? "bg-sage/20 text-sage"
            : "bg-white/[0.06] text-offwhite/40",
        )}
      >
        <CategoryIcon size={56} strokeWidth={1.25} />
      </div>

      <p className={cn("text-xs", mutedText)}>{step.brand}</p>
      <h2 className="text-lg font-medium leading-snug mt-0.5">
        {step.productName}
      </h2>
      <p className={cn("text-xs leading-relaxed mt-1.5", mutedText)}>
        {step.howToUse}
      </p>

      <div className="flex justify-between items-end gap-3 mt-4">
        <div>
          <p className={cn("text-[11px] mb-1.5", mutedText)}>Helps with</p>
          <ul className="flex flex-wrap gap-1.5">
            {step.helpsWith.map((concern) => (
              <li
                key={concern}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-full",
                  isMorning
                    ? "bg-peach text-ink/80"
                    : "bg-white/[0.08] text-offwhite/85",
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
          aria-pressed={applied}
          aria-label={`Mark ${step.productName} as applied`}
          className="cursor-pointer shrink-0 flex items-center gap-2 text-xs"
        >
          <span className="font-semibold text-stone">Applied?</span>
          <motion.span
            animate={{ scale: applied ? [1, 1.15, 1] : 1 }}
            transition={{ duration: 0.35 }}
            className="inline-flex"
          >
            <AnimatedCheck
              checked={applied}
              className={cn(
                "size-10 border-[1.5px]",
                applied
                  ? "bg-olive border-olive"
                  : isMorning
                    ? "bg-transparent border-stone"
                    : "bg-transparent border-offwhite",
              )}
              iconClassName="size-5"
            />
          </motion.span>
        </button>
      </div>
    </Card>
  );
}
