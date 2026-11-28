import { type ProductCategory } from "../domain/products"
import { type SkinConcern } from "./skin-profile-schemas"


export type RoutineStep = {
    id: string,
    brand: string,
    productName: string,
    category: ProductCategory,
    howToUse: string,
    helpsWith: SkinConcern[]
}
export type RoutineTime = "morning" | "night";
export type Routine = Record<RoutineTime, RoutineStep[]>;
