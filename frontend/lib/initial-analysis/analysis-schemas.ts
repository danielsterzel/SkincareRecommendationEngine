import z from "zod";

import { SkinProblem, Skin } from "./analysis-types";

export const userSkinInformationInput = z.object({
  concerns: z.array(z.custom<SkinProblem>()),
  skinType: z.custom<Skin | null>(),
  additional_detail: z.string(),
});

export const productReasonSchema = z.object({
  label: z.string(),
  matchesProfile: z.boolean(),
});

export const productSchema = z.object({
  brand: z.string(),
  name: z.string(),
  reasons: z.array(productReasonSchema),
  wsmScore: z.number().gt(0).max(1),
});

export const timeOfDaySchema = z.enum([
  "morning",
  "evening",
  "both",
  "unknown",
]);
export type TimeOfDay = z.infer<typeof timeOfDaySchema>;

export const currentRoutineItemSchema = z.object({
  brand: z.nullable(z.string()),
  productName: z.nullable(z.string()),
  activeIngredient: z.nullable(z.string()),
  timeOfDay: timeOfDaySchema,
});

export const skinSensitivitySchema = z.enum([
  "very_high",
  "high",
  "mild",
  "low",
  "unknown",
]);
export type SkinSensitivity = z.infer<typeof skinSensitivitySchema>;

export const quickSummarySchema = z.object({
  identifiedConcerns: z.array(z.string()),
  goals: z.array(z.string()),
  avoid: z.array(z.string()),
  currentRoutine: z.array(currentRoutineItemSchema),
  skinSensitivity: z.enum(["very_high", "high", "mild", "low", "unknown"]),
  note: z.string(),
});

export const productCategorySchema = z.enum([
  "cleanser",
  "moisturizer",
  "spf",
  "serum",
  "toner",
  "exfoliant",
  "mask",
  "treatment",
]);

export const routineProductSchema = z.object({
  id: z.string(),
  brand: z.string(),
  name: z.string(),
  category: productCategorySchema,
  subCategory: z.string().nullable(),
  ingredients: z.array(z.string()),
  targets: z.array(z.string()),
  suitedFor: z.array(z.string()),
  forSensitiveSkin: z.boolean(),
  applicationArea: z.array(z.string()),
});

export const routineSchema = z.object({
  timeOfDay: z.enum(["morning", "night"]),
  cleanser: routineProductSchema,
  moisturizers: z.array(routineProductSchema).min(1),
  spf: routineProductSchema.nullable(),
  serum: z.array(routineProductSchema).nullable(),
  peptide: routineProductSchema.nullable(),
  retinol: routineProductSchema.nullable(),
  exfoliants: z.array(routineProductSchema),
});

export const routineEventSchema = z.object({
  type: z.literal("routine"),
  morning: routineSchema,
  night: routineSchema,
  candidates: z.partialRecord(productCategorySchema, z.array(routineProductSchema)),
  reasons: z.record(z.string(), z.array(productReasonSchema)),
  scores: z.record(z.string(), z.number()),
});

export const analysisEvent = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("status"),
    message: z.string(),
  }),
  z.object({
    type: z.literal("completed"),
    message: z.string(),
    data: z.array(productSchema),
  }),
  z.object({
    type: z.literal("negative_effects"),
    message: z.string(),
  }),
  z.object({
    type: z.literal("context"),
    message: z.string(),
  }),
  routineEventSchema,
]);

export type UserSkinInformationInput = z.infer<typeof userSkinInformationInput>;
export type QuickSummary = z.infer<typeof quickSummarySchema>;

export type AnalysisEvent = z.infer<typeof analysisEvent>;
export type Product = z.infer<typeof productSchema>;
export type ProductReason = z.infer<typeof productReasonSchema>;
export type RoutineProduct = z.infer<typeof routineProductSchema>;
export type AnalysisRoutine = z.infer<typeof routineSchema>;
export type RoutineEvent = z.infer<typeof routineEventSchema>;
