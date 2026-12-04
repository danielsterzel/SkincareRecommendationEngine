"use client";
import { motion, type Variants } from "motion/react";
import { useSkinProfile } from "./SkinProfileContext";
import { SensitivityLabelsArray } from "@/lib/initial-analysis/analysis-types";
import { AnimatedCheck } from "./AnimatedCheck";
import { cn } from "@/lib/cn";

const ContainerVariant: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { staggerChildren: 0.2, duration: 0.3, ease: "easeOut" },
  },
};

const ItemVariant: Variants = {
  initial: { opacity: 0, x: -10 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export function SkinSensitivity() {
  const { skinProfile, setFeature } = useSkinProfile();
  const chosenOption = skinProfile.sensitive;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-base cursor-default font-medium">
        Choose the one closest to you
      </p>
      <motion.ul
        initial="initial"
        animate="animate"
        variants={ContainerVariant}
        className="-mx-2 flex flex-col gap-2"
      >
        {SensitivityLabelsArray.map((sensitivity) => {
          return (
            <motion.li variants={ItemVariant} key={sensitivity.sensitivity}>
              <button
                onClick={() => setFeature("sensitive", sensitivity.sensitivity)}
                className={cn(
                  "hover:bg-stone-200 transition-colors duration-200 w-full cursor-pointer flex items-center justify-between rounded-2xl p-2",
                  chosenOption === sensitivity.sensitivity
                    ? "bg-stone-300"
                    : "bg-white",
                )}
              >
                <h4
                  className={cn(
                    "text-sm font-medium",
                    chosenOption === sensitivity.sensitivity
                      ? "text-primary"
                      : "text-secondary",
                  )}
                >
                  {sensitivity.label}
                </h4>
                <AnimatedCheck
                  className="w-5 h-5"
                  iconClassName="w-4 h-4"
                  checked={chosenOption === sensitivity.sensitivity}
                />
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}
