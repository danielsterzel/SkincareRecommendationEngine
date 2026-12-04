"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Moon, Sun } from "lucide-react";
import type { useInitialAnalysis } from "@/lib/hooks/useInitialAnalysis";
import type { RoutineTime } from "@/lib/skin-profile/routine";
import { Segmented } from "@/app/ui/Segmented";
import { Button, ButtonLink } from "@/app/ui/Button";
import { Spinner } from "@/app/ui/Spinner";
import { ProductDetail } from "./ProductDetail";
import { RoutineSteps, routineSteps, stepEyebrow } from "./RoutineSteps";

type InitialAnalysis = ReturnType<typeof useInitialAnalysis>;

const TIME_OPTIONS = [
  { value: "morning" as const, label: "Morning", icon: Sun },
  { value: "night" as const, label: "Evening", icon: Moon },
];

export function Routine({
  analysis,
  onRetry,
  onBack,
}: {
  analysis: InitialAnalysis;
  onRetry: () => void;
  onBack: () => void;
}) {
  if (analysis.isError) {
    return (
      <RoutineMessage
        title="We couldn't build your routine"
        description="Your answers are still here. Try again in a moment."
      >
        <Button onClick={onRetry}>Try again</Button>
        <Button variant="ghost" onClick={onBack}>
          Back to summary
        </Button>
      </RoutineMessage>
    );
  }

  if (analysis.isSuccess) {
    const event = analysis.data.routine;
    if (!event) {
      return (
        <RoutineMessage
          title="No routine came back"
          description="The analysis finished, but without a routine. Try running it again."
        >
          <Button onClick={onRetry}>Run again</Button>
        </RoutineMessage>
      );
    }
    return <RoutineResult event={event} />;
  }

  return <BuildingRoutine log={analysis.streamLog} />;
}

function RoutineResult({
  event,
}: {
  event: NonNullable<NonNullable<InitialAnalysis["data"]>["routine"]>;
}) {
  const [timeOfDay, setTimeOfDay] = useState<RoutineTime>("morning");
  const morning = routineSteps(event.morning);
  const night = routineSteps(event.night);
  const steps = timeOfDay === "morning" ? morning : night;
  const [selectedKey, setSelectedKey] = useState<string | null>(
    morning[0]?.key ?? null,
  );

  const selectedIndex = steps.findIndex((step) => step.key === selectedKey);
  const selected = selectedIndex >= 0 ? steps[selectedIndex] : null;

  function switchTime(next: RoutineTime) {
    setTimeOfDay(next);
    const nextSteps = next === "morning" ? morning : night;
    setSelectedKey(nextSteps[0]?.key ?? null);
  }

  return (
    <div className="flex flex-col">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[38px]">
            Your routine
          </h1>
          <p className="mt-2 text-[15px] text-muted">
            {morning.length} steps in the morning, {night.length} in the
            evening.
          </p>
        </div>
        <Segmented
          label="Time of day"
          layoutId="routine-time"
          options={TIME_OPTIONS}
          value={timeOfDay}
          onChange={switchTime}
          className="self-start sm:self-auto"
        />
      </header>

      <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={timeOfDay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="-mx-2 sm:mx-0"
          >
            <RoutineSteps
              steps={steps}
              event={event}
              selectedKey={selectedKey}
              onSelect={setSelectedKey}
            />
          </motion.div>
        </AnimatePresence>

        <aside className="sticky top-6 hidden max-h-[calc(100dvh-48px)] overflow-y-auto rounded-[28px] bg-surface p-7 scrollbar-none lg:block">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key={selected.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductDetail
                  product={selected.product}
                  event={event}
                  eyebrow={stepEyebrow(selected, selectedIndex)}
                />
              </motion.div>
            ) : (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-10 text-center text-[14px] text-muted"
              >
                Choose a step to see why it was picked.
              </motion.p>
            )}
          </AnimatePresence>
        </aside>
      </div>

      <div className="mt-10 flex justify-end border-t border-line pt-8">
        <ButtonLink href="/skin-space" size="lg" className="max-sm:w-full">
          Go to Skin Space
        </ButtonLink>
      </div>
    </div>
  );
}

function BuildingRoutine({ log }: { log: string[] }) {
  const entries = log.length > 0 ? log : ["Starting analysis"];

  return (
    <div className="flex max-w-xl flex-col">
      <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[38px]">
        Building your routine
      </h1>
      <p className="mt-2 text-[15px] text-muted">
        Matching products to your answers. This takes a few seconds.
      </p>

      <ol aria-live="polite" className="mt-10 flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {entries.map((message, index) => {
            const current = index === entries.length - 1;
            return (
              <motion.li
                key={`${index}-${message}`}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3.5"
              >
                <span className="flex size-6 shrink-0 items-center justify-center">
                  {current ? (
                    <Spinner className="size-[18px] text-ink" />
                  ) : (
                    <span className="flex size-5 items-center justify-center rounded-full bg-ink text-white">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span
                  className={
                    current
                      ? "text-[15px] font-medium text-ink"
                      : "text-[15px] text-muted"
                  }
                >
                  {message}
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
}

function RoutineMessage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex max-w-xl flex-col">
      <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[38px]">
        {title}
      </h1>
      <p className="mt-2 text-[15px] text-muted">{description}</p>
      <div className="mt-8 flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
