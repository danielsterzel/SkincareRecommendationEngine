"use client";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { RoutineTime } from "@/lib/skin-profile/routine";

function swapTime(time: RoutineTime): RoutineTime {
  return time === "morning" ? "night" : "morning";
}

export function TimeOfDaySwitch({
  value,
  onChange,
  onDarkBackground = false,
  className,
}: {
  value: RoutineTime;
  onChange: (next: RoutineTime) => void;
  onDarkBackground?: boolean;
  className?: string;
}) {
  const isMorning = value === "morning";

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <button
        aria-label={
          isMorning ? "Switch to night routine" : "Switch to morning routine"
        }
        type="button"
        role="switch"
        aria-checked={!isMorning}
        onClick={() => onChange(swapTime(value))}
        className={cn(
          "cursor-pointer flex items-center w-14 h-7 p-1 rounded-full transition-colors duration-500",
          isMorning && "justify-start bg-champagne",
          !isMorning && onDarkBackground && "justify-end bg-white/15",
          !isMorning && !onDarkBackground && "justify-end bg-charcoal",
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
          key={value}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "text-[11px] uppercase tracking-wider",
            onDarkBackground ? "text-offwhite/60" : "text-stone",
          )}
        >
          {isMorning ? "Morning" : "Night"}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
