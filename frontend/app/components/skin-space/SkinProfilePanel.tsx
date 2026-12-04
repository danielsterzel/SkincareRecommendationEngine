"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { capitalize, humanize } from "@/lib/format";
import { useSkinProfileQuery } from "@/lib/hooks/useSkinProfileQuery";
import { concernLabels } from "@/lib/skin-profile/routine-labels";
import { sensitivityLabels } from "@/lib/initial-analysis/analysis-labels";
import type { SkinProfile } from "@/lib/skin-profile/skin-profile-schemas";
import { Button, ButtonLink } from "@/app/ui/Button";

export function SkinProfilePanel({ night }: { night: boolean }) {
  const { data: profile, isPending, isError, refetch, isRefetching } =
    useSkinProfileQuery();
  const muted = night ? "text-white/55" : "text-muted";

  return (
    <section
      aria-labelledby="your-skin"
      className={cn(
        "rounded-[28px] p-6 transition-colors duration-500 sm:p-7",
        night ? "bg-night-surface" : "bg-surface",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="your-skin" className="text-[17px] font-semibold">
          Your skin
        </h2>
        {profile && (
          <Link
            href="/initial-analysis"
            className={cn(
              "-mr-2 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
              night
                ? "text-white/70 hover:bg-white/8 hover:text-white"
                : "text-muted hover:bg-ink/5 hover:text-ink",
            )}
          >
            Update
          </Link>
        )}
      </div>

      {isPending ? (
        <ProfileSkeleton night={night} />
      ) : isError ? (
        <div className="mt-4 flex flex-col items-start gap-4">
          <p className={cn("text-[15px]", muted)}>
            We couldn&apos;t load your profile.
          </p>
          <Button
            variant={night ? "inverse" : "secondary"}
            size="sm"
            loading={isRefetching}
            onClick={() => refetch()}
          >
            Try again
          </Button>
        </div>
      ) : profile ? (
        <ProfileDetails profile={profile} night={night} />
      ) : (
        <div className="mt-3 flex flex-col items-start gap-5">
          <p className={cn("text-[15px] leading-relaxed", muted)}>
            Answer a few questions and your skin type, concerns and what to
            avoid will live here.
          </p>
          <ButtonLink
            href="/initial-analysis"
            variant={night ? "inverse" : "primary"}
          >
            Start analysis
          </ButtonLink>
        </div>
      )}
    </section>
  );
}

function ProfileDetails({
  profile,
  night,
}: {
  profile: SkinProfile;
  night: boolean;
}) {
  const muted = night ? "text-white/55" : "text-muted";
  const token = cn(
    "rounded-full px-3 py-1 text-[13px]",
    night ? "bg-white/8 text-white/85" : "bg-ink/[0.055] text-ink",
  );
  const divider = night ? "border-white/8" : "border-line";

  const facts = [
    { label: "Type", value: profile.skinType && humanize(profile.skinType) },
    {
      label: "Sensitivity",
      value:
        profile.skinSensitivity !== "unknown"
          ? sensitivityLabels[profile.skinSensitivity]
          : null,
    },
    { label: "Tone", value: profile.skinTone && humanize(profile.skinTone) },
    {
      label: "Texture",
      value: profile.skinTexture && humanize(profile.skinTexture),
    },
  ].filter((fact): fact is { label: string; value: string } =>
    Boolean(fact.value),
  );

  const avoid = [
    ...profile.allergicTo,
    ...profile.productReactions.map(
      (reaction) =>
        reaction.product_name ??
        reaction.concentration_ingredient ??
        reaction.brand ??
        reaction.effect,
    ),
  ];

  const updated = new Date(profile.updatedAt).toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
  });

  return (
    <div className="mt-4 flex flex-col">
      {profile.summary && (
        <p className="text-[15px] leading-relaxed">{profile.summary}</p>
      )}

      {facts.length > 0 && (
        <dl
          className={cn(
            "mt-6 grid grid-cols-2 gap-x-4 gap-y-4",
            !profile.summary && "mt-2",
          )}
        >
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className={cn("text-[13px]", muted)}>{fact.label}</dt>
              <dd className="mt-0.5 text-[15px] font-medium">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {profile.skinConcerns.length > 0 && (
        <Group title="Concerns" className={divider} muted={muted}>
          <ul className="flex flex-wrap gap-1.5">
            {profile.skinConcerns.map((concern) => (
              <li key={concern} className={token}>
                {concernLabels[concern]}
              </li>
            ))}
          </ul>
        </Group>
      )}

      {profile.skinGoals.length > 0 && (
        <Group title="Goals" className={divider} muted={muted}>
          <ul className="flex flex-col gap-1.5 text-[15px]">
            {profile.skinGoals.map((goal) => (
              <li key={goal} className="flex gap-2.5">
                <span
                  aria-hidden
                  className={cn(
                    "mt-[9px] size-1 shrink-0 rounded-full",
                    night ? "bg-white/50" : "bg-ink/40",
                  )}
                />
                {capitalize(goal)}
              </li>
            ))}
          </ul>
        </Group>
      )}

      {avoid.length > 0 && (
        <Group title="Keep away from" className={divider} muted={muted}>
          <ul className="flex flex-wrap gap-1.5">
            {avoid.map((item, index) => (
              <li key={`${item}-${index}`} className={token}>
                {capitalize(item)}
              </li>
            ))}
          </ul>
        </Group>
      )}

      <p className={cn("mt-6 text-[12px]", night ? "text-white/35" : "text-faint")}>
        Updated {updated}
      </p>
    </div>
  );
}

function Group({
  title,
  className,
  muted,
  children,
}: {
  title: string;
  className: string;
  muted: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("mt-6 border-t pt-5", className)}>
      <h3 className={cn("mb-3 text-[13px]", muted)}>{title}</h3>
      {children}
    </div>
  );
}

function ProfileSkeleton({ night }: { night: boolean }) {
  const bar = cn("skeleton rounded-full", night && "opacity-30 invert");
  return (
    <div role="status" className="mt-5 flex flex-col gap-2.5">
      <span className="sr-only">Loading your profile</span>
      <span className={cn(bar, "h-3.5 w-full")} />
      <span className={cn(bar, "h-3.5 w-[90%]")} />
      <span className={cn(bar, "h-3.5 w-[60%]")} />
      <div className="mt-5 grid grid-cols-2 gap-4">
        <span className={cn(bar, "h-9")} />
        <span className={cn(bar, "h-9")} />
      </div>
    </div>
  );
}
