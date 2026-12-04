"use client";

import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type Option<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  label,
  tone = "light",
  className,
}: {
  options: Option<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  label: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex rounded-full p-1 transition-colors duration-500",
        dark ? "bg-white/8" : "bg-ink/[0.055]",
        className,
      )}
    >
      {options.map(({ value: optionValue, label: optionLabel, icon: Icon }) => {
        const selected = optionValue === value;
        return (
          <button
            key={optionValue}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(optionValue)}
            className={cn(
              "relative flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors duration-300",
              selected
                ? "text-ink"
                : dark
                  ? "text-white/55 hover:text-white/85"
                  : "text-muted hover:text-ink",
            )}
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                className={cn(
                  "absolute inset-0 rounded-full",
                  dark ? "bg-white" : "bg-surface shadow-lift",
                )}
              />
            )}
            {Icon && <Icon className="relative size-4" strokeWidth={1.8} />}
            <span className="relative">{optionLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
