"use client";
import { type SkinProblem } from "@/lib/initial-analysis/analysis-types";
import { AnimatedCheck } from "./AnimatedCheck";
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
        <h2 className="tracking-tight text-2xl font-semibold cursor-default">
          What are you noticing?
        </h2>
        <p className="text-secondary text-sm cursor-default">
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
      className={`py-6 w-full min-w-0
      transition-colors duration-300 cursor-pointer rounded-3xl
      flex flex-col items-center justify-center bg-white
      text-primary hover:bg-stone-200
    `}
    >
      <div className="w-full px-5 flex items-center justify-between">
        <div className="flex flex-col items-start gap-1">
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
        <AnimatedCheck
          className={selected ? "w-6 h-6" : "w-6 h-6 bg-neutral-300 border-neutral-300"}
          iconClassName="w-3.5 h-3.5"
          checked={selected}
        />
      </div>
    </motion.button>
  );
}
