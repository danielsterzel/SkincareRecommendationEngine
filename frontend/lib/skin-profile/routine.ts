import { z } from "zod";
import { productCategorySchema } from "../initial-analysis/analysis-schemas";
import { skinConcernSchema } from "./skin-profile-schemas";

export const routineStepSchema = z.object({
  id: z.string(),
  brand: z.string(),
  productName: z.string(),
  category: productCategorySchema,
  howToUse: z.string(),
  helpsWith: z.array(skinConcernSchema),
});

export const routineSchema = z.object({
  morning: z.array(routineStepSchema),
  night: z.array(routineStepSchema),
});

export type RoutineStep = z.infer<typeof routineStepSchema>;
export type RoutineTime = "morning" | "night";
export type Routine = z.infer<typeof routineSchema>;
