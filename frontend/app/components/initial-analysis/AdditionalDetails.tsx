"use client";

import { useRef } from "react";
import { Plus } from "lucide-react";
import { useSkinProfile } from "./SkinProfileContext";

const STARTERS = [
  { label: "Allergies", text: "I'm allergic to " },
  { label: "Products I use", text: "I currently use " },
  { label: "Past reactions", text: "My skin reacted badly to " },
];

export function AdditionalDetails({
  onSubmitSummary,
}: {
  onSubmitSummary: () => void;
}) {
  const { skinProfile, setFeature } = useSkinProfile();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const value = skinProfile.other ?? "";

  function addStarter(text: string) {
    const trimmed = value.trimEnd();
    const next = trimmed ? `${trimmed}\n${text}` : text;
    setFeature("other", next);
    requestAnimationFrame(() => {
      const field = textareaRef.current;
      if (!field) return;
      field.focus();
      field.setSelectionRange(next.length, next.length);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-[24px] bg-surface p-1.5 transition-shadow duration-200 focus-within:shadow-[0_0_0_1.5px_var(--ink)]">
        <label htmlFor="additional-details" className="sr-only">
          Anything else about your skin
        </label>
        <textarea
          id="additional-details"
          ref={textareaRef}
          value={value}
          onChange={(e) => setFeature("other", e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              onSubmitSummary();
            }
          }}
          placeholder="For example: fragrance makes my cheeks sting, and I use retinol twice a week."
          className="field-sizing-content block max-h-72 min-h-40 w-full resize-none overflow-y-auto rounded-[18px] bg-transparent px-4 py-3.5 text-[15px] leading-relaxed text-ink outline-none scrollbar-none placeholder:text-faint focus-visible:outline-none"
        />
        <div className="flex items-center justify-between gap-3 px-3 pb-1.5 pt-1">
          <span className="text-[12px] tabular-nums text-faint">
            {value.length > 0 ? `${value.length} characters` : "Optional"}
          </span>
          <span className="hidden text-[12px] text-faint sm:inline">
            ⌘ Enter to continue
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STARTERS.map((starter) => (
          <button
            key={starter.label}
            type="button"
            onClick={() => addStarter(starter.text)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink/[0.055] pl-3 pr-3.5 text-[13px] font-medium text-ink transition-colors duration-200 hover:bg-ink/10 active:scale-[0.98]"
          >
            <Plus className="size-3.5 text-muted" strokeWidth={2.2} />
            {starter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
