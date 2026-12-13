"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun, Undo2 } from "lucide-react";
import { cn } from "@/lib/cn";
import type { RoutineTime } from "@/lib/skin-profile/routine";
import { useRoutineQuery } from "@/lib/hooks/useRoutineQuery";
import { categoryDisplay } from "@/lib/skin-profile/routine-labels";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { SiteHeader } from "../components/shell/SiteHeader";
import { TabBar } from "../components/shell/TabBar";
import { RoutineCard } from "../components/skin-space/RoutineCard";
import { RoutineCardDone } from "../components/skin-space/RoutineDoneCard";
import { StepRail } from "../components/skin-space/StepRail";
import { SkinProfilePanel } from "../components/skin-space/SkinProfilePanel";
import { Segmented } from "../ui/Segmented";
import { ButtonLink } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
import { Vis } from "../components/skin-space/Vis";

const greetings: Record<RoutineTime, { title: string; subtitle: string }> = {
  morning: {
    title: "Good morning",
    subtitle: "Start with a clean base and finish with SPF.",
  },
  night: {
    title: "Good evening",
    subtitle: "Take the day off your skin, then let it repair.",
  },
};

const TIME_OPTIONS = [
  { value: "morning" as const, label: "Morning", icon: Sun },
  { value: "night" as const, label: "Evening", icon: Moon },
];

const APPLY_DELAY_MS = 1100;

const noopSubscribe = () => () => {};

function useTodayLabel() {
  return useSyncExternalStore(
    noopSubscribe,
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    () => null,
  );
}

export default function SkinSpace() {
  const [timeOfDay, setTimeOfDay] = useState<RoutineTime>("morning");
  const [stepIndex, setStepIndex] = useState(0);
  const [applied, setApplied] = useState(false);
  const today = useTodayLabel();
  const routine = useRoutineQuery();

  const steps = routine.data?.[timeOfDay] ?? [];
  const night = timeOfDay === "night";
  const currentStep = steps[stepIndex];
  const lastAppliedStep = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const isDone = stepIndex === steps.length;

  useEffect(() => {
    if (!applied) return;
    const timeout = setTimeout(() => {
      setStepIndex((prev) => prev + 1);
      setApplied(false);
    }, APPLY_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [applied]);

  function switchTime(next: RoutineTime) {
    setTimeOfDay(next);
    setStepIndex(0);
    setApplied(false);
  }

  function undo() {
    if (stepIndex === 0) return;
    setApplied(false);
    setStepIndex((prev) => prev - 1);
  }

  return (
    <ProtectedRoute>
      <div
        className={cn(
          "min-h-dvh transition-colors duration-500",
          night ? "bg-night text-white" : "bg-canvas text-ink",
        )}
      >
        <SiteHeader tone={night ? "dark" : "light"} />

        <main className="mx-auto max-w-6xl px-5 pb-36 pt-4 sm:px-8 md:pb-20 lg:px-12 lg:pt-10">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            <section aria-labelledby="todays-routine">
              <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p
                    className={cn(
                      "h-5 text-[13px] font-medium",
                      night ? "text-white/50" : "text-muted",
                    )}
                  >
                    {today}
                  </p>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={timeOfDay}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25 }}
                    >
                      <h1
                        id="todays-routine"
                        className="mt-1 text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[36px]"
                      >
                        {greetings[timeOfDay].title}
                      </h1>
                      <p
                        className={cn(
                          "mt-2 text-[15px]",
                          night ? "text-white/55" : "text-muted",
                        )}
                      >
                        {greetings[timeOfDay].subtitle}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <Segmented
                  label="Routine time"
                  layoutId="skin-space-time"
                  options={TIME_OPTIONS}
                  value={timeOfDay}
                  onChange={switchTime}
                  tone={night ? "dark" : "light"}
                  className="self-start sm:self-auto"
                />
              </header>

              <div className="mt-8 grid items-start gap-8 md:grid-cols-[190px_minmax(0,1fr)] lg:mt-10">
                <div className="hidden pt-2 md:block">
                  <StepRail steps={steps} stepIndex={stepIndex} night={night} />
                </div>

                {routine.isPending ? (
                  <div className="flex min-h-60 items-center justify-center">
                    <Spinner className="size-6" />
                  </div>
                ) : steps.length === 0 ? (
                  <div className="flex min-h-60 flex-col items-start justify-center gap-4">
                    <p className={cn("text-[15px]", night ? "text-white/70" : "text-muted")}>
                      {routine.isError
                        ? "We couldn't load your routine. Try again in a moment."
                        : "You don't have a routine yet. Run the analysis to build one."}
                    </p>
                    {!routine.isError && (
                      <ButtonLink href="/initial-analysis">Build my routine</ButtonLink>
                    )}
                  </div>
                ) : (
                <div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={isDone ? `${timeOfDay}-done` : `${timeOfDay}-${currentStep.id}`}
                      initial={{ x: 28, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -28, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {isDone ? (
                        <RoutineCardDone
                          night={night}
                          stepCount={steps.length}
                          onSwitch={() => switchTime(night ? "morning" : "night")}
                        />
                      ) : (
                        <RoutineCard
                          step={currentStep}
                          stepNumber={stepIndex + 1}
                          totalSteps={steps.length}
                          applied={applied}
                          night={night}
                          onApply={() => setApplied(true)}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-4 flex min-h-11 items-center justify-between gap-4">
                    <div className="flex gap-1.5 md:hidden" aria-hidden="true">
                      {steps.map((step, index) => (
                        <span
                          key={step.id}
                          className={cn(
                            "h-1.5 rounded-full transition-all duration-300",
                            index === stepIndex ? "w-5" : "w-1.5",
                            index <= stepIndex
                              ? night
                                ? "bg-white"
                                : "bg-ink"
                              : night
                                ? "bg-white/20"
                                : "bg-ink/15",
                          )}
                        />
                      ))}
                    </div>

                    <AnimatePresence>
                      {lastAppliedStep && (
                        <motion.button
                          key="undo"
                          type="button"
                          onClick={undo}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.2 }}
                          aria-label={`Undo ${lastAppliedStep.productName}`}
                          className={cn(
                            "ml-auto flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors duration-300",
                            night
                              ? "text-white/70 hover:bg-white/8 hover:text-white"
                              : "text-muted hover:bg-ink/5 hover:text-ink",
                          )}
                        >
                          <Undo2 className="size-4 shrink-0" strokeWidth={1.8} />
                          Undo {categoryDisplay[lastAppliedStep.category].label.toLowerCase()}
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                )}
              </div>
            </section>

            <aside className="flex flex-col gap-12 lg:sticky lg:top-8">
              <SkinProfilePanel night={night} />
              <Vis night={night}/>

            </aside>


          </div>
        </main>

        <TabBar tone={night ? "dark" : "light"} />
      </div>
    </ProtectedRoute>
  );
}
