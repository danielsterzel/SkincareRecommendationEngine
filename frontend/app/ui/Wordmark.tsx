import { cn } from "@/lib/cn";

export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={cn("size-5 shrink-0", className)}
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <circle cx="13.2" cy="7.4" r="5.6" fill="var(--mark-cutout, var(--canvas))" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.01em]",
        className,
      )}
    >
      <Mark />
      Aurelia
    </span>
  );
}
