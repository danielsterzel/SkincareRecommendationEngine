"use client";

import { ArrowUpRight } from "lucide-react";
import type { Skin } from "@/lib/initial-analysis/analysis-types";
import { skinTypeLabels } from "@/lib/initial-analysis/analysis-labels";
import { useSkinProfile } from "./SkinProfileContext";
import { ChoiceList, type Choice } from "./ChoiceList";

const HOW_TO_TELL_URL =
  "https://www.britishskinfoundation.org.uk/resources/identifying-your-skin-type-a-guide-by-dr-jonathan-kentley";

const QUICK_TEST = [
  "Wash with a gentle cleanser",
  "Leave your skin bare for an hour",
  "Check how it looks and feels",
];

const OPTIONS: Choice<Skin>[] = [
  {
    value: "dry",
    label: skinTypeLabels.dry,
    hint: "Tight after washing, flaky patches",
    detail:
      "Your skin produces less oil than it needs, so it struggles to hold on to moisture.",
  },
  {
    value: "normal",
    label: skinTypeLabels.normal,
    hint: "Comfortable most of the day",
    detail:
      "Oil and moisture are in balance. Breakouts are rare and texture stays even.",
  },
  {
    value: "combination",
    label: skinTypeLabels.combination,
    hint: "Oily T-zone, drier cheeks",
    detail:
      "Different zones behave differently: oily through the middle, drier on the sides.",
  },
  {
    value: "oily",
    label: skinTypeLabels.oily,
    hint: "Shiny within hours, visible pores",
    detail:
      "Your skin produces extra sebum, which keeps it supple but prone to shine and congestion.",
  },
  {
    value: "not-sure",
    label: skinTypeLabels["not-sure"],
    hint: "We'll infer it from your other answers",
    detail: (
      <div className="flex flex-col gap-3">
        <p>Want to find out? Try this at home:</p>
        <ol className="flex flex-col gap-1.5">
          {QUICK_TEST.map((step, index) => (
            <li key={step} className="flex items-baseline gap-3 text-ink">
              <span className="w-3 shrink-0 text-[13px] tabular-nums text-faint">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={HOW_TO_TELL_URL}
          className="inline-flex w-fit items-center gap-1 rounded text-[13px] font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
        >
          Read the British Skin Foundation guide
          <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    ),
  },
];

export function SkinType({
  choosenSkinType,
  setChoosenSkinType,
}: {
  choosenSkinType: Skin | null;
  setChoosenSkinType: (skinType: Skin | null) => void;
}) {
  const { setFeature, clearFeature } = useSkinProfile();

  return (
    <ChoiceList
      label="Skin type"
      options={OPTIONS}
      value={choosenSkinType}
      onChange={(next) => {
        setChoosenSkinType(next);
        if (next) setFeature("skinType", next);
        else clearFeature("skinType");
      }}
    />
  );
}
