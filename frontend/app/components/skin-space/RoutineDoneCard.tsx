import { motion } from "motion/react";
import { Flame, Moon, Sun } from "lucide-react";
import { Card } from "@/app/base-components/Card";
import { NoFillAnimatedCheck } from "../initial-analysis/AnimatedCheck";
import { cn } from "@/lib/cn";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay, ease: "easeOut" as const },
});

export function RoutineCardDone({ isMorning }: { isMorning: boolean }) {
  const mutedText = isMorning ? "text-stone" : "text-offwhite/60";
  const chip = cn(
    "text-[11px] rounded-full flex items-center gap-1.5 px-2.5 py-1",
    isMorning ? "bg-offwhite text-stone" : "bg-white/[0.08] text-offwhite/85",
  );
  const NextIcon = isMorning ? Moon : Sun;

  return (
    <Card
      className={cn(
        "rounded-card p-4 pb-7 flex flex-col transition-colors duration-500",
        isMorning ? "shadow-sm" : "bg-white/[0.06] shadow-none",
      )}
    >
      <div className="flex justify-between items-center">
        <span className={chip}>
          <NextIcon size={12} className="shrink-0" />
          {isMorning ? "Evening · ~8 pm" : "Morning · ~7 am"}
        </span>
        <span className={chip} aria-label="4 day streak">
          <Flame size={12} className="shrink-0 text-honey" />4
        </span>
      </div>

      <div className="relative self-center mt-6 mb-5">
        <motion.span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full",
            isMorning ? "bg-ink" : "bg-offwhite",
          )}
          initial={{ scale: 1, opacity: 0.25 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 1.1, delay: 0.25, ease: "easeOut" }}
        />
        <motion.div
          className={cn(
            "relative size-16 rounded-full flex items-center justify-center",
            isMorning ? "bg-ink text-offwhite" : "bg-offwhite text-charcoal",
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 18 }}
        >
          <NoFillAnimatedCheck className="size-8" />
        </motion.div>
      </div>

      <motion.h2 {...fadeUp(0.15)} className="text-xl font-medium text-center">
        All done!
      </motion.h2>
      <motion.p
        {...fadeUp(0.3)}
        className={cn("text-sm text-center mt-1", mutedText)}
      >
        {isMorning ? "See you in the evening." : "See you tomorrow morning."}
      </motion.p>
    </Card>
  );
}
