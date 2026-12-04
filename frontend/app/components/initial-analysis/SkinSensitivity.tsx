"use client";

import { SensitivityLabelsArray } from "@/lib/initial-analysis/analysis-types";
import { sensitivityNotes } from "@/lib/initial-analysis/analysis-labels";
import { useSkinProfile } from "./SkinProfileContext";
import { ChoiceList } from "./ChoiceList";

const OPTIONS = SensitivityLabelsArray.map(({ sensitivity, label }) => ({
  value: sensitivity,
  label,
  detail: sensitivityNotes[sensitivity],
}));

export function SkinSensitivity() {
  const { skinProfile, setFeature, clearFeature } = useSkinProfile();

  return (
    <ChoiceList
      label="Skin sensitivity"
      options={OPTIONS}
      value={skinProfile.sensitive}
      onChange={(next) => {
        if (next) setFeature("sensitive", next);
        else clearFeature("sensitive");
      }}
    />
  );
}
