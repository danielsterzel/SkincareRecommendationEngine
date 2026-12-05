import { z } from "zod";

export const skinTypeSchema = z.enum(["dry", "normal", "combination", "oily"]);

export const skinToneSchema = z.enum([
  "even",
  "slightly-even",
  "uneven",
  "redness",
  "discolored",
]);

export const skinTextureSchema = z.enum([
  "smooth",
  "slightly-rough",
  "rough",
  "bumpy",
  "pitted",
  "pimply",
]);

export const sensitivityLevelSchema = z.enum([
  "very_high",
  "high",
  "mild",
  "low",
  "unknown",
]);

export const skinConcernSchema = z.enum([
  "acne",
  "advanced_signs_of_aging",
  "blemishes",
  "clogged_pores",
  "crow's_feet",
  "dark_circles",
  "dark_spots",
  "dehydration",
  "dryness",
  "dullness",
  "early_signs_of_aging",
  "enlarged_pores",
  "excess_oil",
  "fine_lines",
  "hyperpigmentation",
  "itchiness",
  "loss_of_firmness",
  "puffiness",
  "redness",
  "signs_of_congestion",
  "texture_irregularities",
  "thin_lips",
  "transepidermal_water_loss",
  "uneven_skin_tone",
  "wrinkles",
]);

export const severitySchema = z.enum(["low", "moderate", "high", "unknown"]);

export const productReactionSchema = z.object({
  brand: z.string().nullable().optional(),
  product_name: z.string().nullable().optional(),
  concentration_ingredient: z.string().nullable().optional(),
  concentration: z.number().nullable().optional(),
  suited_for: z.string().nullable().optional(),
  ph: z.array(z.number()).nullable().optional(),
  source_url: z.string().nullable(),
  effect: z.string(),
  severity: severitySchema,
  original_text: z.string(),
});

export const skinProfileSchema = z.object({
  skinType: skinTypeSchema.nullable(),
  skinTone: skinToneSchema.nullable(),
  skinTexture: skinTextureSchema.nullable(),
  skinSensitivity: sensitivityLevelSchema,
  allergicTo: z.array(z.string()),
  skinConcerns: z.array(skinConcernSchema),
  skinGoals: z.array(z.string()),
  productReactions: z.array(productReactionSchema),
  summary: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type SkinType = z.infer<typeof skinTypeSchema>;
export type SkinTone = z.infer<typeof skinToneSchema>;
export type SkinTexture = z.infer<typeof skinTextureSchema>;
export type SensitivityLevel = z.infer<typeof sensitivityLevelSchema>;
export type SkinConcern = z.infer<typeof skinConcernSchema>;
export type ProductReaction = z.infer<typeof productReactionSchema>;
export type SkinProfile = z.infer<typeof skinProfileSchema>;
