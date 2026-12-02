"use client";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { RoutineSteps } from "./RoutineSteps";
import type { useInitialAnalysis } from "@/lib/hooks/useInitialAnalysis";
import { useState } from "react";
import { TimeOfDaySwitch } from "../TimeOfDaySwitch";
import { RoutineTime } from "@/lib/skin-profile/routine";

type InitialAnalysis = ReturnType<typeof useInitialAnalysis>;

// TEMP: raw view of the analysis stream and product results, style later
export function Routine({ analysis }: { analysis: InitialAnalysis }) {
  const [timeOfDay, setTimeOfDay] = useState<RoutineTime>("morning");

  if (analysis.isError) {
    return (
      <p className="text-sm text-secondary">
        We couldn&apos;t build your routine. Please try again.
      </p>
    );
  }
  
  if (analysis.isSuccess) {
    const routine = analysis.data.routine?.[timeOfDay];
    return (
      <div className="w-full flex-1 min-h-0 grid grid-cols-[1fr_220px] gap-6">


        <motion.main
        layoutId="routine-panel"
        transition={{duration: 0.5, ease: "easeInOut"}}
         className="min-h-0 overflow-y-auto flex flex-col gap-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {analysis.data.routine && routine && (
            <motion.div
            layout="position"
             className="flex flex-col gap-5 pb-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold">
                    Your {timeOfDay} routine
                  </h3>
                  <p className="text-sm text-secondary">
                    Ready to use, nothing to pick.
                  </p>
                </div>
                <TimeOfDaySwitch value={timeOfDay} onChange={setTimeOfDay} />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={timeOfDay}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  <RoutineSteps
                    routine={routine}
                    event={analysis.data.routine}
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div >
          )}
          {!analysis.data.routine && (
            <p className="text-sm text-secondary">
              We couldn&apos;t build your routine. Please try again.
            </p>
          )}
        </motion.main>
        <aside>
          <h3 className="text-lg font-medium">Why those products?</h3>
          <p className="text-xs text-stone"></p>
        </aside>
      </div>
    );
  }


  return (
    <motion.div 
    layoutId="routine-panel"
    className="w-full flex items-center justify-center gap-3">
      <LoaderCircle className="size-5 animate-spin text-primary" />
      <motion.p
        key={analysis.streamMessage}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-sm text-secondary"
      >
        {analysis.streamMessage || "Starting analysis..."}
      </motion.p>
    </motion.div>
  );
}
