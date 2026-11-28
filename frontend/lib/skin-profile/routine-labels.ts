import type { LucideIcon } from "lucide-react";
import {
  CircleDot,
  Droplet,
  Droplets,
  FlaskConical,
  Sparkles,
  SunMedium,
} from "lucide-react";
import type { ProductCategory } from "../domain/products";
import type { SkinConcern } from "./skin-profile-schemas";

export const concernLabels: Record<SkinConcern, string> = {
  redness: "Redness",
  dryness: "Dryness",
  barrier_support: "Barrier support",
  blemishes: "Blemishes",
  hyperpigmentation: "Dark spots",
  uneven_skin_tone: "Uneven tone",
  uv_protection: "UV protection",
  signs_of_congestion: "Congestion",
  visible_shine: "Visible shine",
  "crow's_feet": "Crow's feet",
  dehydration: "Dehydration",
  early_signs_of_aging: "Early aging",
  advanced_signs_of_aging: "Advanced aging",
  dark_circles: "Dark circles",
  puffiness: "Puffiness",
  dullness: "Dullness",
  texture_irregularities: "Texture",
  antioxidant_support: "Antioxidant support",
  cleansing: "Cleansing",
  wrinkles: "Wrinkles",
  lip_plumpness: "Lip plumpness",
  hair: "Hair",
};

export const categoryDisplay: Record<
  ProductCategory,
  { label: string; icon: LucideIcon }
> = {
  cleanser: { label: "Cleanser", icon: Droplets },
  spf: { label: "SPF", icon: SunMedium },
  moisturizer: { label: "Moisturizer", icon: CircleDot },
  serum: { label: "Serum", icon: Droplet },
  "peptide serum": { label: "Peptide serum", icon: Droplet },
  "retinol serum": { label: "Retinol serum", icon: Droplet },
  niacinamide: { label: "Niacinamide", icon: FlaskConical },
  "AHA acid": { label: "AHA acid", icon: Sparkles },
  "BHA acid": { label: "BHA acid", icon: Sparkles },
  cream: { label: "Cream", icon: CircleDot },
};
