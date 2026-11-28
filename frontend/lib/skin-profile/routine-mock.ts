import type { Routine } from "./routine";

export const mockRoutine: Routine = {
  morning: [
    {
      id: "m-cleanser",
      brand: "CeraVe",
      productName: "Hydrating Facial Cleanser",
      category: "cleanser",
      howToUse: "Massage onto damp skin for 30s, rinse with lukewarm water",
      helpsWith: ["dryness", "barrier_support"],
    },
    {
      id: "m-serum",
      brand: "The Ordinary",
      productName: "Niacinamide 10% + Zinc 1%",
      category: "serum",
      howToUse: "2–3 drops on dry skin, press in gently",
      helpsWith: ["blemishes", "visible_shine"],
    },
    {
      id: "m-moisturizer",
      brand: "La Roche-Posay",
      productName: "Toleriane Double Repair Moisturizer",
      category: "moisturizer",
      howToUse: "One pump, spread evenly over face and neck",
      helpsWith: ["dehydration", "redness"],
    },
    {
      id: "m-spf",
      brand: "La Roche-Posay",
      productName: "Anthelios UVMune 400 Fluid SPF50+",
      category: "spf",
      howToUse: "Two finger lengths as the last step, reapply every 2h outdoors",
      helpsWith: ["uv_protection", "hyperpigmentation"],
    },
  ],
  night: [
    {
      id: "n-cleanser",
      brand: "CeraVe",
      productName: "Hydrating Facial Cleanser",
      category: "cleanser",
      howToUse: "Massage onto damp skin for 60s to remove SPF, rinse",
      helpsWith: ["cleansing", "dryness"],
    },
    {
      id: "n-peptide",
      brand: "The Ordinary",
      productName: "Multi-Peptide + HA Serum",
      category: "peptide serum",
      howToUse: "A few drops on clean skin, wait a minute before cream",
      helpsWith: ["early_signs_of_aging", "dehydration"],
    },
    {
      id: "n-cream",
      brand: "CeraVe",
      productName: "Moisturising Cream",
      category: "cream",
      howToUse: "Pea-sized amount, warm between fingers and press in",
      helpsWith: ["barrier_support", "dryness"],
    },
  ],
};
