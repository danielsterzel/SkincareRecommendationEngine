import { cn } from "@/lib/cn";
import { type ComponentProps } from "react";

type CardProps = ComponentProps<"div">;

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div className={cn("rounded-[28px] bg-surface", className)} {...props}>
      {children}
    </div>
  );
}
