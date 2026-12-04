"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ProtectedRoute } from "../components/ProtectedRoute";
import type {
  SensitiveAnswer,
  Skin,
  SkinProblem,
} from "@/lib/initial-analysis/analysis-types";
import {
  AnalysisNavigation,
  type AnalysisStep,
} from "@/lib/initial-analysis/analysis-steps";
import { useSkinProfile } from "../components/initial-analysis/SkinProfileContext";
import { useQuickSummary } from "@/lib/hooks/useQuickSummary";
import { useInitialAnalysis } from "@/lib/hooks/useInitialAnalysis";
import { SkinConcerns } from "../components/initial-analysis/SkinConcerns";
import { SkinType } from "../components/initial-analysis/SkinType";
import { SkinSensitivity } from "../components/initial-analysis/SkinSensitivity";
import { AdditionalDetails } from "../components/initial-analysis/AdditionalDetails";
import { QuickSummaryStep } from "../components/initial-analysis/QuickSummaryStep";
import { Routine } from "../components/initial-analysis/Routine";
import { ProfileCompletionProgress } from "../components/initial-analysis/SkinProfileCard";
import { Card } from "../base-components/Card";

const STEP_COPY: Record<AnalysisStep, { title: string; description: string }> =
  {
    "skin-concerns": {
      title: "What are you noticing?",
      description:
        "Share with us any concerns you might have with your skin, later on you can type in additional details about what troubles you.",
    },
    "skin-type": {
      title: "What's your skin type?",
      description:
        "Your skin type decides which cleansers, moisturizers, serums and sunscreens will work for you. Pick what feels closest. Not sure? That's fine, we'll still build a great routine.",
    },
    "skin-sensitivity": {
      title: "How sensitive is your skin?",
      description:
        "Tell us how your skin reacts to new products. We'll skip ingredients that could irritate it.",
    },
    "additional-details": {
      title: "Anything else we should know?",
      description:
        "Your own words help us catch what the questions missed. Skip it if nothing comes to mind.",
    },
    summary: {
      title: "Here's what we understood",
      description: "Check it before we build your routine.",
    },
    routine: {
      title: "Your routine",
      description: "Built around your skin, step by step.",
    },
  };

const SENSITIVITY_NOTES: Record<SensitiveAnswer, string> = {
  very_high:
    "We'll leave out fragrance and strong acids, and lean on soothing ingredients.",
  high: "We'll keep actives gentle and skip ingredients known to sting.",
  mild: "Tell us which ingredients in the next step and we'll keep them out.",
  low: "Your skin is resilient, so stronger actives are on the table.",
  unknown: "No problem, we'll start gentle and keep things safe.",
};

const stepVariants = {
  enter: (direction: 1 | -1) => ({ opacity: 0, x: direction * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: 1 | -1) => ({ opacity: 0, x: direction * -24 }),
};

export default function InitialAnalysis() {
  const [currentStep, setCurrentStep] = useState<AnalysisStep>("skin-concerns");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [concerns, setConcerns] = useState<SkinProblem[]>([]);
  const [choosenSkinType, setChoosenSkinType] = useState<Skin | null>(null);
  const [summaryConfirmed, setSummaryConfirmed] = useState(false);
  const { skinProfile } = useSkinProfile();
  const summary = useQuickSummary();
  const analysis = useInitialAnalysis();

  const { previous: previousStep, next: nextStep } =
    AnalysisNavigation[currentStep];
  const continueBlocked =
    currentStep === "skin-concerns" && concerns.length === 0;
  const canBuildRoutine =
    concerns.length > 0 && summary.isSuccess && summaryConfirmed;

  const updateConcerns = (concern: SkinProblem) => {
    setConcerns((prev) =>
      prev.includes(concern)
        ? prev.filter((item) => item !== concern)
        : [...prev, concern],
    );
  };

  const goToStep = (step: AnalysisStep, dir: 1 | -1) => {
    setDirection(dir);
    setCurrentStep(step);
  };

  const userInput = () => ({
    concerns,
    skinType: choosenSkinType,
    additional_detail: skinProfile.other ?? "",
  });

  const goNext = () => {
    if (!nextStep) return;
    if (currentStep === "additional-details") {
      setSummaryConfirmed(false);
      summary.mutate(userInput());
    }
    goToStep(nextStep, 1);
  };

  const buildRoutine = () => {
    analysis.mutate(userInput());
    goToStep("routine", 1);
  };

  return (
    <ProtectedRoute>
      <main className="min-h-screen flex items-center justify-center px-6 py-12 bg-slate-100">
        <Card className="w-full max-w-5xl h-[640px] grid grid-cols-[400px_1fr] overflow-hidden">
          <div className="flex flex-col gap-8 p-12">
            <span className="tracking-tight text-2xl font-medium text-neutral-400">
              Aurelia
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="flex flex-col"
              >
                <h1 className="mt-8 text-2xl font-medium">
                  {STEP_COPY[currentStep].title}
                </h1>
                <p className="mt-3 text-sm text-neutral-600 max-w-md">
                  {STEP_COPY[currentStep].description}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="min-h-16">
              <AnimatePresence mode="wait" initial={false}>
                {currentStep === "skin-sensitivity" &&
                  skinProfile.sensitive && (
                    <motion.p
                      key={skinProfile.sensitive}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="text-sm font-medium text-primary max-w-xs"
                    >
                      {SENSITIVITY_NOTES[skinProfile.sensitive]}
                    </motion.p>
                  )}
              </AnimatePresence>
            </div>

            <div className="mt-auto">
              <ProfileCompletionProgress currentStep={currentStep} />
            </div>
          </div>
          <div className="min-h-0 border-l border-neutral-200 px-12 pb-12 pt-36 flex flex-col">
            <div className="-mx-3 px-3 flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={currentStep}
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                >
                  {currentStep === "skin-concerns" && (
                    <SkinConcerns
                      concerns={concerns}
                      updateConcerns={updateConcerns}
                    />
                  )}
                  {currentStep === "skin-type" && (
                    <SkinType
                      choosenSkinType={choosenSkinType}
                      setChoosenSkinType={setChoosenSkinType}
                    />
                  )}
                  {currentStep === "skin-sensitivity" && <SkinSensitivity />}
                  {currentStep === "additional-details" && (
                    <AdditionalDetails onSubmitSummary={goNext} />
                  )}
                  {currentStep === "summary" && (
                    <QuickSummaryStep
                      summary={summary}
                      confirmed={summaryConfirmed}
                      onConfirm={() => setSummaryConfirmed(true)}
                      onEdit={() => goToStep("additional-details", -1)}
                    />
                  )}
                  {currentStep === "routine" && <Routine analysis={analysis} />}
                </motion.div>
              </AnimatePresence>
            </div>

            <nav className="mt-6 shrink-0 flex items-center justify-between">
              {previousStep ? (
                <button
                  type="button"
                  onClick={() => goToStep(previousStep, -1)}
                  className="cursor-pointer flex items-center gap-2 h-12 px-4 -ml-4 rounded-full text-secondary font-medium hover:text-primary hover:bg-black/5"
                >
                  <ArrowLeft size={18} />
                  Back
                </button>
              ) : (
                <span />
              )}

              {currentStep === "summary" ? (
                <button
                  type="button"
                  disabled={!canBuildRoutine}
                  onClick={buildRoutine}
                  className="cursor-pointer flex items-center gap-2 h-12 px-7 rounded-full bg-primary text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Build my Routine
                  <ArrowRight size={18} />
                </button>
              ) : (
                nextStep && (
                  <button
                    type="button"
                    disabled={continueBlocked}
                    onClick={goNext}
                    className="cursor-pointer flex items-center gap-2 h-12 px-7 rounded-full bg-primary text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Continue
                    <ArrowRight size={18} />
                  </button>
                )
              )}
            </nav>
          </div>
        </Card>
      </main>
    </ProtectedRoute>
  );
}
