"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import type { AnalysisStep } from "@/lib/initial-analysis/analysis-steps";
import type { Skin, SkinProblem } from "@/lib/initial-analysis/analysis-types";
import {
  sensitivityLabels,
  skinProblemLabels,
  skinTypeLabels,
} from "@/lib/initial-analysis/analysis-labels";
import { formatList } from "@/lib/format";
import { useSkinProfile } from "./SkinProfileContext";

type Row = {
  step: AnalysisStep;
  label: string;
  value: string | null;
  multiline?: boolean;
};

export function ProfileLedger({
  currentStep,
  concerns,
  skinType,
}: {
  currentStep: AnalysisStep;
  concerns: SkinProblem[];
  skinType: Skin | null;
}) {
  const { skinProfile } = useSkinProfile();
  const notes = skinProfile.other?.trim() ?? "";

  const rows: Row[] = [
    {
      step: "skin-concerns",
      label: "Concerns",
      value: concerns.length
        ? formatList(concerns.map((c) => skinProblemLabels[c]))
        : null,
    },
    {
      step: "skin-type",
      label: "Skin type",
      value: skinType ? skinTypeLabels[skinType] : null,
    },
    {
      step: "skin-sensitivity",
      label: "Sensitivity",
      value: skinProfile.sensitive
        ? sensitivityLabels[skinProfile.sensitive]
        : null,
    },
    {
      step: "additional-details",
      label: "In your words",
      value: notes || null,
      multiline: true,
    },
  ];

  return (
    <section
      aria-label="Your answers so far"
      className="rounded-[28px] bg-surface p-6"
    >
      <h2 className="text-[15px] font-semibold">Your answers</h2>
      <p className="mt-0.5 text-[13px] text-muted">
        Everything here shapes the routine.
      </p>

      <dl className="mt-6 flex flex-col">
        {rows.map((row, index) => {
          const active = row.step === currentStep;
          return (
            <div
              key={row.step}
              className={cn(
                "relative flex flex-col gap-1 py-3.5",
                index > 0 && "border-t border-line",
              )}
            >
              <dt
                className={cn(
                  "flex items-center gap-2 text-[13px] transition-colors duration-300",
                  active ? "font-medium text-ink" : "text-muted",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full transition-[background-color,transform] duration-300",
                    active ? "scale-100 bg-ink" : "scale-0 bg-transparent",
                  )}
                />
                <span className={cn("transition-transform duration-300", !active && "-translate-x-3.5")}>
                  {row.label}
                </span>
              </dt>
              <dd className="min-h-6 text-[15px] leading-snug">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={row.value ?? "empty"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className={cn(
                      "block",
                      row.value ? "text-ink" : "text-faint",
                      row.multiline && "line-clamp-3 whitespace-pre-line",
                    )}
                  >
                    {row.value ?? "Not answered yet"}
                  </motion.span>
                </AnimatePresence>
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
