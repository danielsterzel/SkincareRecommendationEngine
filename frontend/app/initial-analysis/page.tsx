"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { ProtectedRoute } from "../components/ProtectedRoute";
import type { Skin, SkinProblem } from "@/lib/initial-analysis/analysis-types";
import {
  AnalysisNavigation,
  getStepIndex,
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
import { ProfileLedger } from "../components/initial-analysis/ProfileLedger";
import { FlowHeader } from "../components/initial-analysis/FlowHeader";
import { Button } from "../ui/Button";

type QuestionStep = Exclude<AnalysisStep, "routine">;

const QUESTION_COUNT = getStepIndex("routine");

const STEP_COPY: Record<QuestionStep, { title: string; description: string }> =
  {
    "skin-concerns": {
      title: "What would you like to work on?",
      description:
        "Choose everything that applies. You can describe it in your own words later.",
    },
    "skin-type": {
      title: "How would you describe your skin?",
      description:
        "Pick the closest match. If you're unsure, we'll work it out from your other answers.",
    },
    "skin-sensitivity": {
      title: "How does your skin react to new products?",
      description: "This decides how gentle your routine needs to be.",
    },
    "additional-details": {
      title: "Anything else we should know?",
      description:
        "Allergies, products you already use, things that irritated your skin. Optional, but it helps.",
    },
    summary: {
      title: "Here's what we understood",
      description: "Check it over before we build your routine.",
    },
  };

const stepVariants = {
  enter: (direction: 1 | -1) => ({ opacity: 0, x: direction * 20 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: 1 | -1) => ({ opacity: 0, x: direction * -20 }),
};

export default function InitialAnalysis() {
  const [currentStep, setCurrentStep] = useState<AnalysisStep>("skin-concerns");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [concerns, setConcerns] = useState<SkinProblem[]>([]);
  const [choosenSkinType, setChoosenSkinType] = useState<Skin | null>(null);
  const { skinProfile } = useSkinProfile();
  const summary = useQuickSummary();
  const analysis = useInitialAnalysis();

  const { previous: previousStep, next: nextStep } =
    AnalysisNavigation[currentStep];
  const stepIndex = getStepIndex(currentStep);
  const hasNotes = Boolean(skinProfile.other?.trim());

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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const userInput = () => ({
    concerns,
    skinType: choosenSkinType,
    additional_detail: skinProfile.other ?? "",
  });

  const goNext = () => {
    if (!nextStep) return;
    if (currentStep === "skin-concerns" && concerns.length === 0) return;
    if (currentStep === "additional-details") {
      summary.mutate(userInput());
    }
    goToStep(nextStep, 1);
  };

  const buildRoutine = () => {
    analysis.mutate(userInput());
    goToStep("routine", 1);
  };

  const optionalAnswered: Partial<Record<AnalysisStep, boolean>> = {
    "skin-type": choosenSkinType !== null,
    "skin-sensitivity": skinProfile.sensitive !== undefined,
    "additional-details": hasNotes,
  };
  const canSkip = optionalAnswered[currentStep] === false;

  return (
    <ProtectedRoute>
      <div className="flex min-h-dvh flex-col bg-canvas">
        <FlowHeader completed={stepIndex} total={QUESTION_COUNT} />

        {currentStep === "routine" ? (
          <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-6 sm:px-8 lg:px-12 lg:pt-12"
          >
            <Routine
              analysis={analysis}
              onRetry={buildRoutine}
              onBack={() => goToStep("summary", -1)}
            />
          </motion.main>
        ) : (
          <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-36 pt-6 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-20 lg:px-12 lg:pb-20 lg:pt-12">
            <section className="max-w-[640px]">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={currentStep}
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="text-[13px] font-medium text-muted">
                    Step {stepIndex + 1} of {QUESTION_COUNT}
                  </p>
                  <h1 className="mt-2 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-balance sm:text-[34px]">
                    {STEP_COPY[currentStep].title}
                  </h1>
                  <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-muted">
                    {STEP_COPY[currentStep].description}
                  </p>

                  <div className="mt-8 sm:mt-10">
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
                        onRetry={() => summary.mutate(userInput())}
                      />
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="fixed inset-x-0 bottom-0 z-30 bg-linear-to-t from-canvas from-60% to-canvas/0 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-8 sm:px-8 lg:static lg:mt-12 lg:bg-none lg:p-0">
                <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3 lg:mx-0">
                  {previousStep ? (
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={() => goToStep(previousStep, -1)}
                      className="-ml-3 px-4"
                    >
                      <ArrowLeft className="size-[18px]" strokeWidth={1.8} />
                      {currentStep === "summary" ? "Edit answers" : "Back"}
                    </Button>
                  ) : (
                    <span />
                  )}

                  {currentStep === "summary" ? (
                    <Button
                      size="lg"
                      disabled={!summary.isSuccess || concerns.length === 0}
                      onClick={buildRoutine}
                      className="max-sm:flex-1"
                    >
                      Build my routine
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      variant={canSkip ? "secondary" : "primary"}
                      disabled={currentStep === "skin-concerns" && concerns.length === 0}
                      onClick={goNext}
                      className="min-w-32 max-sm:flex-1"
                    >
                      {canSkip ? "Skip" : "Continue"}
                    </Button>
                  )}
                </div>
              </div>
            </section>

            <aside className="hidden lg:sticky lg:top-8 lg:block">
              <ProfileLedger
                currentStep={currentStep}
                concerns={concerns}
                skinType={choosenSkinType}
              />
            </aside>
          </main>
        )}
      </div>
    </ProtectedRoute>
  );
}
