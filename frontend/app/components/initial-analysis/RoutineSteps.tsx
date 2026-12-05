"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { toPercent } from "@/lib/format";
import type {
  AnalysisRoutine,
  RoutineEvent,
  RoutineProduct,
} from "@/lib/initial-analysis/analysis-schemas";
import { ProductDetail } from "./ProductDetail";

export type RoutineStepItem = {
  key: string;
  action: string;
  product: RoutineProduct;
};

export function routineSteps(routine: AnalysisRoutine): RoutineStepItem[] {
  const slots: [string, RoutineProduct[]][] = [
    ["Cleanse", [routine.cleanser]],
    ["Treat", routine.serum ?? []],
    ["Treat", routine.peptide ? [routine.peptide] : []],
    ["Treat", routine.retinol ? [routine.retinol] : []],
    ["Exfoliate", routine.exfoliants],
    ["Moisturize", routine.moisturizers],
    ["Protect", routine.spf ? [routine.spf] : []],
  ];
  return slots.flatMap(([action, products]) =>
    products.map((product, index) => ({
      key: `${action}-${product.id}-${index}`,
      action,
      product,
    })),
  );
}

export function stepEyebrow(step: RoutineStepItem, index: number) {
  return `Step ${index + 1} · ${step.action}`;
}

export function RoutineSteps({
  steps,
  event,
  selectedKey,
  onSelect,
}: {
  steps: RoutineStepItem[];
  event: RoutineEvent;
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
}) {
  return (
    <ol className="flex flex-col gap-1.5">
      {steps.map((step, index) => {
        const selected = step.key === selectedKey;
        const score = event.scores[step.product.id];
        return (
          <motion.li
            key={step.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: index * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              "rounded-[24px] transition-[background-color,box-shadow] duration-300",
              selected ? "bg-surface lg:shadow-lift" : "hover:bg-surface/60",
            )}
          >
            <button
              type="button"
              aria-expanded={selected}
              onClick={() => onSelect(selected ? null : step.key)}
              className="flex w-full items-center gap-4 rounded-[24px] px-4 py-4 text-left sm:px-5"
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums transition-colors duration-300",
                  selected ? "bg-ink text-white" : "bg-ink/[0.06] text-muted",
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-muted">
                  {step.action}
                </span>
                <span className="block truncate text-[16px] font-semibold leading-snug capitalize">
                  {step.product.name}
                </span>
                <span className="block truncate text-[14px] text-muted">
                  {step.product.brand}
                </span>
              </span>
              {score !== undefined && (
                <span className="shrink-0 text-right">
                  <span className="block text-[15px] font-semibold tabular-nums">
                    {toPercent(score)}%
                  </span>
                  <span className="block text-[12px] text-faint">match</span>
                </span>
              )}
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-4 shrink-0 text-faint transition-transform duration-300 lg:hidden",
                  selected && "rotate-180",
                )}
              />
              <ChevronRight
                aria-hidden
                className={cn(
                  "hidden size-4 shrink-0 transition-[color,transform] duration-300 lg:block",
                  selected ? "translate-x-0.5 text-ink" : "text-faint",
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {selected && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden lg:hidden"
                >
                  <div className="px-5 pb-6 pt-2">
                    <ProductDetail product={step.product} event={event} compact />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ol>
  );
}
