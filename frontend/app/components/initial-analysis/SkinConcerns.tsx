"use client";
import { type SkinProblem } from "@/lib/initial-analysis/analysis-types";
import { NoFillAnimatedCheck } from "./AnimatedCheck";
import { motion } from "motion/react";
import { useSkinProfile } from "./SkinProfileContext";
export function SkinConcerns({
  concerns,
  updateConcerns,
}: {
  concerns: SkinProblem[];
  updateConcerns: (concern: SkinProblem) => void;
}) {
  const { skinProfile, toggleFeature, toggleArrayFeature } = useSkinProfile();

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <p className="text-base cursor-default font-medium">
          Select all that apply
        </p>
      </div>

      <div className="w-full flex items-center gap-3">
        <div className="w-full grid grid-rows-2 gap-3">
          <div className="grid grid-cols-3 gap-3">
            <SkinProblemBadge
              selected={concerns.includes("redness")}
              problem="Redness"
              skinTargets={["Skin", "Tone"]}
              includeProblem={() => {
                toggleArrayFeature("tone", "redness");
                updateConcerns("redness");
              }}
            />
            <SkinProblemBadge
              selected={concerns.includes("dryness")}
              problem="Dryness"
              skinTargets={["Hydration"]}
              includeProblem={() => {
                toggleFeature("hydration", "dry");
                updateConcerns("dryness");
              }}
            />
            <SkinProblemBadge
              selected={concerns.includes("acne")}
              problem="Acne"
              skinTargets={["Skin", "Texture"]}
              includeProblem={() => {
                toggleArrayFeature("texture", "pimply");
                updateConcerns("acne");
              }}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <SkinProblemBadge
              selected={concerns.includes("dark-spots")}
              problem="Dark Spots"
              skinTargets={["Skin", "Tone"]}
              includeProblem={() => {
                toggleArrayFeature("tone", "discolored");
                updateConcerns("dark-spots");
              }}
            />
            <SkinProblemBadge
              selected={concerns.includes("clogged-pores")}
              problem="Clogged Pores"
              skinTargets={["Skin", "Texture"]}
              includeProblem={() => {
                toggleArrayFeature("texture", "bumpy");
                updateConcerns("clogged-pores");
              }}
            />
            <SkinProblemBadge
              type="secondary"
              selected={concerns.includes("other")}
              problem="Something else"
              skinTargets={["Not listed here"]}
              includeProblem={() => {
                toggleFeature("other", "Other");
                updateConcerns("other");
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function SkinProblemBadge({
  problem,
  type,
  skinTargets,
  includeProblem,
  selected,
}: {
  problem: string;
  type?: "secondary";
  skinTargets: string[];
  includeProblem: () => void;
  selected: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={includeProblem}
      aria-pressed={selected}
      className={`relative py-6 w-full min-w-0
      transition-colors duration-300 cursor-pointer rounded-3xl
      flex flex-col items-center justify-center bg-stone-100
      text-primary hover:bg-stone-200
    `}
    >
      <div className="w-full px-5 flex flex-col items-center gap-1">
        <h3 className="text-base font-medium">{problem}</h3>
        <div className="flex items-center gap-1.5 text-secondary text-xs">
          {skinTargets.map((skinTargetPart, idx) => {
            if (idx === skinTargets.length - 1) {
              return <p key={idx}>{skinTargetPart}</p>;
            }
            return (
              <div key={idx} className="flex items-center gap-1.5">
                <p>{skinTargetPart}</p>
                <div className="w-[3px] h-[3px] rounded-full bg-neutral-500" />
              </div>
            );
          })}
        </div>
      </div>
      {selected && (
        <NoFillAnimatedCheck className="absolute top-3 right-3 w-4 h-4 text-primary" />
      )}
    </motion.button>
  );
}
