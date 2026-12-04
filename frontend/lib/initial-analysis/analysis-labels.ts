import type { SensitiveAnswer, Skin, SkinProblem } from "./analysis-types";

export const skinProblemLabels: Record<SkinProblem, string> = {
  redness: "Redness",
  dryness: "Dryness",
  acne: "Acne",
  "dark-spots": "Dark spots",
  "clogged-pores": "Clogged pores",
  other: "Something else",
};

export const skinTypeLabels: Record<Skin, string> = {
  dry: "Dry",
  normal: "Normal",
  combination: "Combination",
  oily: "Oily",
  "not-sure": "Not sure yet",
};

export const sensitivityLabels: Record<SensitiveAnswer, string> = {
  very_high: "Very reactive",
  high: "Reactive",
  mild: "Reacts to certain ingredients",
  low: "Resilient",
  unknown: "Not sure",
};

export const sensitivityNotes: Record<SensitiveAnswer, string> = {
  very_high:
    "We'll leave out fragrance and strong acids, and lean on soothing ingredients.",
  high: "We'll keep actives gentle and skip ingredients known to sting.",
  mild: "Name the ingredients in the next step and we'll keep them out.",
  low: "Your skin is resilient, so stronger actives are on the table.",
  unknown: "No problem. We'll start gentle and keep things safe.",
};
