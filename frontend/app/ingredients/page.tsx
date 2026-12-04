"use client";
import { motion, AnimatePresence } from "motion/react";
import { MockIngredient, mockIngredients } from "./mock-ingredients";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { IngredientCard } from "./IngredientCard";
import { SiteHeader } from "../components/shell/SiteHeader";
import { TabBar } from "../components/shell/TabBar";

export default function Ingredients() {
  const [selected, setSelected] = useState<MockIngredient | null>(null);
  function toggle(val: MockIngredient) {
    if (selected === val) {
      setSelected(null);
      return;
    }
    setSelected(val);
  }
  function selectById(id: string) {
    const ingredient = mockIngredients.find((i) => i.id === id);
    if (ingredient) setSelected(ingredient);
  }
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-6xl flex-col px-5 pb-36 pt-4 sm:px-8 md:pb-24 lg:px-12 lg:pt-10">
      <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[36px]">
        Ingredients
      </h1>
      <p className="mt-2 text-[15px] text-muted">
        Tap an ingredient to see what it does and what it pairs with.
      </p>
      <div className="mt-12 w-full flex gap-12 justify-center items-start">
        <motion.div
          layout
          className="flex-1 min-w-0 flex flex-wrap justify-center items-center gap-4"
        >
          {mockIngredients.map((ing, idx) => {
            const isSelected = selected?.id === ing.id;
            return (
              <motion.div
                key={ing.id}
                layout="position"
                transition={{ layout: { duration: 0.4, ease: "easeInOut" } }}
                style={{ marginTop: (idx % 2) * 128 }}
              >
                <motion.button
                  onClick={() => toggle(ing)}
                  animate={{ rotate: isSelected ? 0 : [-3, 3, -3] }}
                  transition={{
                    rotate: isSelected
                      ? { duration: 0.4, ease: "easeOut" }
                      : { repeat: Infinity, duration: 2.5, ease: "easeInOut" },
                  }}
                  style={{ transformOrigin: "top center" }}
                  className={cn(
                    "h-10 rounded-full bg-surface px-4 text-[15px] font-medium text-ink transition-[background-color,color,box-shadow] duration-200 hover:shadow-lift",
                    isSelected && "bg-ink text-white",
                  )}
                >
                  {ing.name}
                </motion.button>
              </motion.div>
            );
          })}
        </motion.div>
        <AnimatePresence mode="popLayout">
          {selected && (
            <motion.aside
              key="ingredient-card"
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 25 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="sticky top-8 w-lg max-w-full shrink-0 rounded-[28px] bg-surface"
            >
              <IngredientCard
                ingredient={selected}
                onClose={() => setSelected(null)}
                onSelect={selectById}
              />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      </div>
      <TabBar />
    </div>
  );
}
