"use client";

import type { UseMutationResult } from "@tanstack/react-query";
import { motion } from "motion/react";
import type {
  QuickSummary,
  UserSkinInformationInput,
} from "@/lib/initial-analysis/analysis-schemas";
import { sensitivityLabels } from "@/lib/initial-analysis/analysis-labels";
import { humanize } from "@/lib/format";
import { Button } from "@/app/ui/Button";
import { cn } from "@/lib/cn";

type SummaryRow = { label: string; items: string[] };

export function QuickSummaryStep({
  summary,
  onRetry,
}: {
  summary: UseMutationResult<QuickSummary, Error, UserSkinInformationInput>;
  onRetry: () => void;
}) {
  if (summary.isError) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[24px] bg-surface p-6">
        <div>
          <p className="text-[15px] font-medium">
            We couldn&apos;t read your answers just now.
          </p>
          <p className="mt-1 text-sm text-muted">
            Nothing is lost. Try again, or go back and edit them.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (!summary.isSuccess) return <SummarySkeleton />;

  return <Summary quickSummary={summary.data} />;
}

function Summary({ quickSummary }: { quickSummary: QuickSummary }) {
  const rows: SummaryRow[] = [
    { label: "Concerns", items: quickSummary.identifiedConcerns },
    { label: "Goals", items: quickSummary.goals },
    { label: "Keep away from", items: quickSummary.avoid },
    {
      label: "Sensitivity",
      items:
        quickSummary.skinSensitivity === "unknown"
          ? []
          : [sensitivityLabels[quickSummary.skinSensitivity]],
    },
    {
      label: "You use now",
      items: quickSummary.currentRoutine.map(routineLabel),
    },
  ].filter((row) => row.items.length > 0);

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
      className="flex flex-col gap-6"
    >
      {quickSummary.note && (
        <motion.p
          variants={fadeUp}
          className="max-w-[60ch] text-[17px] leading-[1.6] text-ink sm:text-[18px]"
        >
          {quickSummary.note}
        </motion.p>
      )}

      <dl className="rounded-[24px] bg-surface px-5 sm:px-6">
        {rows.map((row, index) => (
          <motion.div
            key={row.label}
            variants={fadeUp}
            className={cn(
              "grid gap-2 py-4 sm:grid-cols-[150px_1fr] sm:gap-6",
              index > 0 && "border-t border-line",
            )}
          >
            <dt className="pt-1 text-[13px] text-muted">{row.label}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {row.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-ink/[0.055] px-3 py-1 text-[14px] leading-6 text-ink"
                >
                  {humanize(item)}
                </span>
              ))}
            </dd>
          </motion.div>
        ))}
      </dl>
    </motion.div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

function SummarySkeleton() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Reading your answers</span>
      <div className="flex flex-col gap-2.5">
        <span className="skeleton h-4 w-full rounded-full" />
        <span className="skeleton h-4 w-[92%] rounded-full" />
        <span className="skeleton h-4 w-[64%] rounded-full" />
      </div>
      <div className="flex flex-col rounded-[24px] bg-surface px-5 sm:px-6">
        {[0.5, 0.35, 0.42].map((width, index) => (
          <div
            key={index}
            className={cn(
              "grid items-center gap-3 py-4 sm:grid-cols-[150px_1fr] sm:gap-6",
              index > 0 && "border-t border-line",
            )}
          >
            <span className="skeleton h-3 w-20 rounded-full" />
            <span
              className="skeleton h-7 rounded-full"
              style={{ width: `${width * 100}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function routineLabel(item: QuickSummary["currentRoutine"][number]): string {
  const name =
    item.productName ?? item.activeIngredient ?? item.brand ?? "Product";
  return item.timeOfDay === "unknown" || item.timeOfDay === "both"
    ? name
    : `${name}, ${item.timeOfDay}`;
}
