"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SkinProblem } from "@/lib/initial-analysis/analysis-types";
import { skinProblemLabels } from "@/lib/initial-analysis/analysis-labels";
import { useSkinProfile } from "./SkinProfileContext";

type ConcernOption = {
  id: SkinProblem;
  hint: string;
};

const CONCERNS: ConcernOption[] = [
  { id: "redness", hint: "Flushing, irritation" },
  { id: "dryness", hint: "Tightness, flaking" },
  { id: "acne", hint: "Breakouts, blemishes" },
  { id: "dark-spots", hint: "Marks, uneven tone" },
  { id: "clogged-pores", hint: "Blackheads, congestion" },
  { id: "other", hint: "Describe it in step 4" },
];

export function SkinConcerns({
  concerns,
  updateConcerns,
}: {
  concerns: SkinProblem[];
  updateConcerns: (concern: SkinProblem) => void;
}) {
  const { toggleFeature, toggleArrayFeature } = useSkinProfile();

  function toggle(concern: SkinProblem) {
    if (concern === "redness") toggleArrayFeature("tone", "redness");
    if (concern === "dryness") toggleFeature("hydration", "dry");
    if (concern === "acne") toggleArrayFeature("texture", "pimply");
    if (concern === "dark-spots") toggleArrayFeature("tone", "discolored");
    if (concern === "clogged-pores") toggleArrayFeature("texture", "bumpy");
    updateConcerns(concern);
  }

  return (
    <div className="flex flex-col gap-4">
      <ul
        aria-label="Skin concerns"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3"
      >
        {CONCERNS.map(({ id, hint }) => (
          <li key={id}>
            <ConcernTile
              label={skinProblemLabels[id]}
              hint={hint}
              selected={concerns.includes(id)}
              onToggle={() => toggle(id)}
            />
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="h-5 text-[13px] text-muted">
        {concerns.length === 0
          ? "Choose at least one to continue"
          : `${concerns.length} selected`}
      </p>
    </div>
  );
}

function ConcernTile({
  label,
  hint,
  selected,
  onToggle,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 600, damping: 32 }}
      className={cn(
        "flex h-[118px] w-full flex-col justify-between rounded-[22px] p-4 text-left transition-[background-color,color,box-shadow] duration-200 sm:h-[128px] sm:p-5",
        selected
          ? "bg-ink text-white"
          : "bg-surface text-ink hover:shadow-lift",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-6 items-center justify-center self-end rounded-full transition-[background-color,box-shadow] duration-200",
          selected
            ? "bg-white text-ink"
            : "shadow-[inset_0_0_0_1.5px_rgb(23_22_21/0.16)]",
        )}
      >
        <motion.span
          initial={false}
          animate={{ scale: selected ? 1 : 0, opacity: selected ? 1 : 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 30 }}
          className="flex"
        >
          <Check className="size-3.5" strokeWidth={3} />
        </motion.span>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[16px] font-semibold leading-tight">{label}</span>
        <span
          className={cn(
            "text-[13px] leading-snug transition-colors duration-200",
            selected ? "text-white/60" : "text-muted",
          )}
        >
          {hint}
        </span>
      </span>
    </motion.button>
  );
}
