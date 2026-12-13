import { cn } from "@/lib/cn";
import { CameraIcon } from "lucide-react";

export function Vis({ night }: { night: boolean }) {
  const muted = night ? "text-white/55" : "text-muted";
  const surface = cn(
    "transition-colors duration-500",
    night ? "bg-night-surface" : "bg-surface",
  );
  const corner = cn(
    surface,
    "absolute size-5 [mask-image:radial-gradient(circle_at_0_0,transparent_20px,black_20.5px)]",
  );

  return (
    <section
      aria-labelledby="vis"
      className={cn("rounded-[28px] p-6 sm:p-7", surface)}
    >
      <h2 id="vis" className="text-[17px] font-semibold">
        Vis
      </h2>
      <p className={cn("mt-3 text-[15px] leading-relaxed", muted)}>
        Take a picture to analyze your skin and help you achieve all your skin
        goals.
      </p>

      <div className="relative mt-5">
        <img
          src="/aurelia-landing.webp"
          alt=""
          className={cn(
            "block aspect-[4/3] w-full rounded-[22px] object-cover transition-[filter] duration-500",
            night && "brightness-[0.85]",
          )}
        />
        <div className={cn(corner, "bottom-20 right-0")} />
        <div className={cn(corner, "bottom-0 right-20")} />
        <div
          className={cn(
            "absolute bottom-0 right-0 flex size-20 items-center justify-center rounded-tl-[22px] pl-2 pt-2",
            surface,
          )}
        >
          <button
            type="button"
            aria-label="Take a picture"
            className={cn(
              "flex size-14 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 active:scale-[0.96]",
              night
                ? "text-white/70 hover:bg-white/8 hover:text-white"
                : "text-ink/70 hover:bg-ink/5 hover:text-ink",
            )}
          >
            <CameraIcon className="size-8" strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </section>
  );
}
