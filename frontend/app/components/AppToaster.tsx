"use client";

import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      icons={{
        success: <CircleCheck className="size-[18px] text-ink" strokeWidth={2} />,
        error: <CircleAlert className="size-[18px] text-ink" strokeWidth={2} />,
        info: <Info className="size-[18px] text-muted" strokeWidth={2} />,
      }}
      toastOptions={{
        duration: 4000,
        classNames: {
          toast:
            "rounded-[18px]! border-0! bg-surface! px-4! py-3.5! text-ink! shadow-float! gap-3!",
          title: "text-[14px]! font-medium!",
          description: "text-[13px]! text-muted!",
        },
      }}
    />
  );
}
