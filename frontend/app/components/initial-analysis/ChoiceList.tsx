"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";

export type Choice<T extends string> = {
  value: T;
  label: string;
  hint?: string;
  detail?: ReactNode;
};

export function ChoiceList<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Choice<T>[];
  value: T | null | undefined;
  onChange: (next: T | null) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <div
            key={option.value}
            className={cn(
              "overflow-hidden rounded-[20px] bg-surface transition-shadow duration-200",
              selected
                ? "shadow-[0_0_0_1.5px_var(--ink)]"
                : "hover:shadow-lift",
            )}
          >
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(selected ? null : option.value)}
              className="flex min-h-[64px] w-full items-center gap-4 rounded-[20px] px-5 py-3.5 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium leading-snug text-ink">
                  {option.label}
                </span>
                {option.hint && (
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted">
                    {option.hint}
                  </span>
                )}
              </span>
              <RadioMark selected={selected} />
            </button>

            <AnimatePresence initial={false}>
              {selected && option.detail && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="px-5 pb-5 text-sm leading-relaxed text-muted">
                    {option.detail}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function RadioMark({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-[22px] shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-200",
        selected ? "bg-ink" : "shadow-[inset_0_0_0_1.5px_rgb(23_22_21/0.2)]",
      )}
    >
      <motion.span
        initial={false}
        animate={{ scale: selected ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
        className="size-2 rounded-full bg-white"
      />
    </span>
  );
}
