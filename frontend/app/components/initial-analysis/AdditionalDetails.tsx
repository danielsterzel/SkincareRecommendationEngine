"use client";
import { useState } from "react";
import { useSkinProfile } from "./SkinProfileContext";
import { cn } from "@/lib/cn";

export function AdditionalDetails({
  onSubmitSummary,
}: {
  onSubmitSummary: () => void;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const { skinProfile, setFeature } = useSkinProfile();
  const value = skinProfile.other ?? "";
  const isExpanded = isFocused || value.length > 0;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-base cursor-default font-medium">
        Totally optional, share only if you&apos;d like
      </p>
      <div className="flex flex-col gap-3">
        <textarea
          rows={1}
          value={value}
          onChange={(e) => setFeature("other", e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              onSubmitSummary();
            }
          }}
          placeholder="I'm allergic to fragrance and use retinol at night"
          spellCheck={false}
          className={cn(
            "block w-full resize-none bg-stone-100 px-5 text-sm leading-6 text-primary placeholder:text-neutral-400",
            "field-sizing-content max-h-48 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "outline-none ring-1 ring-transparent focus:ring-neutral-300",
            "transition-[min-height,border-radius,box-shadow] duration-300 ease-out",
            isExpanded
              ? "min-h-32 rounded-3xl py-4"
              : "min-h-12 rounded-[24px] py-3",
          )}
        />
        <p className="px-1 text-sm text-secondary">
          Allergies, products you already use, or anything else we should know.
        </p>
      </div>
    </div>
  );
}
