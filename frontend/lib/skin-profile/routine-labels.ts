import type { LucideIcon } from "lucide-react";
import {
  CircleDot,
  Droplet,
  Droplets,
  FlaskConical,
  GlassWater,
  Layers,
  Sparkles,
  SunMedium,
} from "lucide-react";
import type { ProductCategory } from "../domain/products";
import type { SkinConcern } from "./skin-profile-schemas";

export const concernLabels: Record<SkinConcern, string> = {
  acne: "Acne",
  advanced_signs_of_aging: "Advanced aging",
  blemishes: "Blemishes",
  clogged_pores: "Clogged pores",
  "crow's_feet": "Crow's feet",
  dark_circles: "Dark circles",
  dark_spots: "Dark spots",
  dehydration: "Dehydration",
  dryness: "Dryness",
  dullness: "Dullness",
  early_signs_of_aging: "Early aging",
  enlarged_pores: "Enlarged pores",
  excess_oil: "Excess oil",
  fine_lines: "Fine lines",
  hyperpigmentation: "Hyperpigmentation",
  itchiness: "Itchiness",
  loss_of_firmness: "Loss of firmness",
  puffiness: "Puffiness",
  redness: "Redness",
  signs_of_congestion: "Congestion",
  texture_irregularities: "Texture",
  thin_lips: "Thin lips",
  transepidermal_water_loss: "Water loss",
  uneven_skin_tone: "Uneven tone",
  wrinkles: "Wrinkles",
};

export const categoryDisplay: Record<
  ProductCategory,
  { label: string; icon: LucideIcon }
> = {
  cleanser: { label: "Cleanser", icon: Droplets },
  moisturizer: { label: "Moisturizer", icon: CircleDot },
  spf: { label: "SPF", icon: SunMedium },
  serum: { label: "Serum", icon: Droplet },
  toner: { label: "Toner", icon: GlassWater },
  exfoliant: { label: "Exfoliant", icon: Sparkles },
  mask: { label: "Mask", icon: Layers },
  treatment: { label: "Treatment", icon: FlaskConical },
};
