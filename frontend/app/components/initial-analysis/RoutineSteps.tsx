"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { RecommendedProductCard } from "./RecommendedProductCard";
import type {
  AnalysisRoutine,
  Product,
  RoutineEvent,
  RoutineProduct,
} from "@/lib/initial-analysis/analysis-schemas";

type Category = RoutineProduct["category"];

type Step = { category: Category; product: RoutineProduct };

const categoryLabels: Record<Category, string> = {
  cleanser: "Cleanser",
  moisturizer: "Moisturizer",
  spf: "SPF",
  serum: "Serum",
  toner: "Toner",
  exfoliant: "Exfoliant",
  mask: "Mask",
  treatment: "Treatment",
};

const MAX_ALTERNATIVES = 2;

function routineSteps(routine: AnalysisRoutine): Step[] {
  const step = (product: RoutineProduct): Step => ({
    category: product.category,
    product,
  });
  return [
    step(routine.cleanser),
    ...(routine.serum ?? []).map(step),
    ...(routine.peptide ? [step(routine.peptide)] : []),
    ...(routine.retinol ? [step(routine.retinol)] : []),
    ...routine.exfoliants.map(step),
    ...routine.moisturizers.map(step),
    step(routine.spf),
  ];
}

function toCardProduct(product: RoutineProduct, event: RoutineEvent): Product {
  return {
    brand: product.brand,
    name: product.name,
    reasons: event.reasons[product.id] ?? [],
    wsmScore: event.scores[product.id] ?? 0,
  };
}

export function RoutineSteps({
  routine,
  event,
}: {
  routine: AnalysisRoutine;
  event: RoutineEvent;
}) {
  const steps = routineSteps(routine);

  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, index) => (
        <li key={step.product.id}>
          <RoutineStep step={step} number={index + 1} event={event} />
        </li>
      ))}
    </ol>
  );
}

function RoutineStep({
  step,
  number,
  event,
}: {
  step: Step;
  number: number;
  event: RoutineEvent;
}) {
  const [showAlternatives, setShowAlternatives] = useState(false);
  const alternatives = (event.candidates[step.category] ?? [])
    .filter((candidate) => candidate.id !== step.product.id)
    .slice(0, MAX_ALTERNATIVES);

  const eyebrow = `${String(number).padStart(2, "0")} · ${categoryLabels[step.category]}`;

  const action =
    alternatives.length > 0 ? (
      <div className="flex flex-col gap-3">
        <button
          type="button"
          aria-expanded={showAlternatives}
          onClick={() => setShowAlternatives((prev) => !prev)}
          className="flex h-8 w-fit cursor-pointer items-center gap-1 rounded-full border-[0.5px] border-neutral-300 bg-white px-3 text-xs font-medium transition-colors hover:bg-stone-50"
        >
          {showAlternatives ? "Hide alternatives" : "See alternatives"}
          <ChevronDown
            className={cn(
              "size-3 transition-transform duration-200",
              showAlternatives && "rotate-180",
            )}
          />
        </button>

        <AnimatePresence initial={false}>
          {showAlternatives && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="flex flex-col gap-2 overflow-hidden"
            >
              {alternatives.map((alternative) => (
                <li
                  key={alternative.id}
                  className="flex items-center justify-between gap-4 rounded-xl border-[0.5px] border-dashed border-neutral-300 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-secondary">
                      {alternative.brand}
                    </p>
                    <p className="truncate text-sm font-medium capitalize">
                      {alternative.name}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">
                    {Math.round((event.scores[alternative.id] ?? 0) * 100)}%
                  </span>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    ) : null;

  return (
    <RecommendedProductCard
      product={toCardProduct(step.product, event)}
      eyebrow={eyebrow}
      action={action}
    />
  );
}
