"use client";
import { AnimatePresence, motion } from "motion/react";
import { useSkinProfileQuery } from "@/lib/hooks/useSkinProfileQuery";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun, Undo2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { RoutineTime } from "@/lib/skin-profile/routine";
// TODO rutyna: kategorie (cleanser, serum, moisturizer, spf...), w kazdej 3 propozycje produktow
// z podpisem "wybierz jesli chcesz delikatniej / skuteczniej / ...", przy produkcie: jak uzywac i dlaczego ten
// zalecana opcja w delikatnej zielonej/czarnej ramce z checkmarkiem "verified for you" i od razu wybrana, zeby rutyna byla gotowa bez klikania

import { mockRoutine } from "@/lib/skin-profile/routine-mock";
import { RoutineCard } from "../components/skin-space/RoutineCard";
import { categoryDisplay } from "@/lib/skin-profile/routine-labels";
import { RoutineCardDone } from "../components/skin-space/RoutineDoneCard";

const greetings: Record<
  RoutineTime,
  { title: string; subtitle: string; doneSubtitle: string }
> = {
  morning: {
    title: "Good morning.",
    subtitle: "Let's wake your skin up.",
    doneSubtitle: "Your skin is ready for the day.",
  },
  night: {
    title: "Good evening.",
    subtitle: "Time to unwind.",
    doneSubtitle: "Your skin can rest now.",
  },
};

const APPLY_DELAY_MS = 1200;

function swapTime(time: RoutineTime): RoutineTime {
  if (time === "morning") {
    return "night";
  } else return "morning";
}

export default function SkinSpace() {
  const {
    data: fetchedSkinProfile,
    isPending,
    isError,
  } = useSkinProfileQuery();

  const [timeOfDay, setTimeOfDay] = useState<RoutineTime>("morning");
  const [stepIndex, setStepIndex] = useState(0);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [applied, setApplied] = useState(false);

  const steps = mockRoutine[timeOfDay];

  useEffect(() => {
    if (!applied) return;
    const appliedId = steps[stepIndex].id;
    const timeout = setTimeout(() => {
      setAppliedIds((prev) => [...prev, appliedId]);
      setStepIndex((prev) => prev + 1);
      setApplied(false);
    }, APPLY_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [applied, steps, stepIndex]);

  function handleSwitchTime() {
    setTimeOfDay((prev) => swapTime(prev));
    setStepIndex(0);
    setApplied(false);
    setAppliedIds([]);
  }

  const handleUndo = () => {
    if (stepIndex === 0) return;
    setApplied(false);
    setStepIndex((prev) => prev - 1);
    setAppliedIds((prev) => prev.slice(0, -1));
  };

  if (isPending) {
    return <div></div>;
  }
  if (isError) {
    return <div></div>;
  }
  const isMorning = timeOfDay === "morning";
  const currentStep = steps[stepIndex];
  const lastAppliedStep = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const isDone = stepIndex === steps.length;

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col transition-colors duration-500",
        isMorning ? "bg-offwhite text-ink" : "bg-charcoal text-offwhite",
      )}
    >
      <header className="grid grid-cols-3 items-start px-5 pt-6">
        <Link
          href="/"
          aria-label="Return to home"
          className={cn(
            "justify-self-start size-10 rounded-full flex items-center justify-center transition-colors duration-500",
            isMorning
              ? "bg-white text-ink shadow-sm hover:bg-white/70"
              : "bg-white/10 text-offwhite hover:bg-white/20",
          )}
        >
          <ArrowLeft size={18} />
        </Link>

        <div className="justify-self-center flex flex-col items-center gap-2">
          <button
            aria-label={
              isMorning
                ? "Switch to night routine"
                : "Switch to morning routine"
            }
            type="button"
            role="switch"
            aria-checked={!isMorning}
            onClick={handleSwitchTime}
            className={cn(
              "cursor-pointer flex items-center w-14 h-7 p-1 rounded-full transition-colors duration-500",
              isMorning
                ? "justify-start bg-champagne"
                : "justify-end bg-white/15",
            )}
          >
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
              className={cn(
                "w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-sm",
                isMorning ? "text-honey" : "text-charcoal",
              )}
            >
              {isMorning ? <Sun size={12} /> : <Moon size={12} />}
            </motion.div>
          </button>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={timeOfDay}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "text-[11px] uppercase tracking-[0.2em]",
                isMorning ? "text-stone" : "text-offwhite/60",
              )}
            >
              {isMorning ? "Morning" : "Night"}
            </motion.span>
          </AnimatePresence>
        </div>

        <div />
      </header>

      <main className="px-5 pb-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={timeOfDay}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="mt-7 mb-5"
          >
            <h1 className="text-2xl font-medium leading-tight">
              {greetings[timeOfDay].title}
            </h1>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={isDone ? "done" : "active"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "text-sm mt-1",
                  isMorning ? "text-stone" : "text-offwhite/60",
                )}
              >
                {isDone
                  ? greetings[timeOfDay].doneSubtitle
                  : greetings[timeOfDay].subtitle}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={
              isDone ? `${timeOfDay}-done` : `${timeOfDay}-${currentStep.id}`
            }
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -24, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {isDone ? (
              <RoutineCardDone isMorning={isMorning} />
            ) : (
              <RoutineCard
                step={currentStep}
                stepNumber={stepIndex + 1}
                totalSteps={steps.length}
                applied={applied}
                isMorning={isMorning}
                onApply={() => setApplied(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center gap-1.5 mt-4" aria-hidden="true">
          {steps.map((step, index) => (
            <span
              key={step.id}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                index === stepIndex ? "w-[18px]" : "w-1.5",
                index <= stepIndex
                  ? isMorning
                    ? "bg-ink"
                    : "bg-offwhite"
                  : isMorning
                    ? "bg-ink/15"
                    : "bg-white/20",
              )}
            />
          ))}
        </div>
        <div className="mt-6 flex justify-center min-h-11">
          <AnimatePresence>
            {lastAppliedStep && (
              <motion.button
                key="undo"
                type="button"
                onClick={handleUndo}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
                aria-label={`Undo ${lastAppliedStep.productName}`}
                className={cn(
                  "h-11 px-5 rounded-full flex items-center gap-2 text-sm cursor-pointer transition-colors duration-300",
                  isMorning
                    ? "bg-white text-ink shadow-sm hover:bg-white/70"
                    : "bg-white/10 text-offwhite hover:bg-white/20",
                )}
              >
                <Undo2 size={16} className="shrink-0" />
                <span>Undo</span>
                <span className={isMorning ? "text-stone" : "text-offwhite/60"}>
                  · {categoryDisplay[lastAppliedStep.category].label}
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
