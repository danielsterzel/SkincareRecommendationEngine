"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { capitalize, humanize, toPercent } from "@/lib/format";
import { concernLabels } from "@/lib/skin-profile/routine-labels";
import type {
  RoutineEvent,
  RoutineProduct,
} from "@/lib/initial-analysis/analysis-schemas";

const MAX_ALTERNATIVES = 2;
const INGREDIENT_PREVIEW = 8;

const labelForConcern = (value: string) =>
  (concernLabels as Record<string, string>)[value] ?? humanize(value);

export function ProductDetail({
  product,
  event,
  eyebrow,
  compact = false,
}: {
  product: RoutineProduct;
  event: RoutineEvent;
  eyebrow?: string;
  compact?: boolean;
}) {
  const reasons = event.reasons[product.id] ?? [];
  const matchesProfile = reasons.filter((r) => r.matchesProfile);
  const otherReasons = reasons.filter((r) => !r.matchesProfile);
  const score = event.scores[product.id];
  const alternatives = (event.candidates[product.category] ?? [])
    .filter((candidate) => candidate.id !== product.id)
    .slice(0, MAX_ALTERNATIVES);

  const facts = [
    {
      label: "Suited for",
      value: product.suitedFor.map(humanize).join(", "),
    },
    {
      label: "Targets",
      value: product.targets.map(labelForConcern).join(", "),
    },
    {
      label: "Sensitive skin",
      value: product.forSensitiveSkin ? "Formulated for it" : "Not specifically",
    },
    {
      label: "Apply to",
      value: product.applicationArea.map(humanize).join(", "),
    },
  ].filter((fact) => fact.value);

  return (
    <article className="flex flex-col gap-7">
      {!compact && (
        <header>
          {eyebrow && <p className="text-[13px] text-muted">{eyebrow}</p>}
          <h2 className="mt-1 text-[22px] font-semibold leading-tight tracking-[-0.01em] capitalize">
            {product.name}
          </h2>
          <p className="mt-0.5 text-[15px] text-muted">{product.brand}</p>
          {score !== undefined && <MatchMeter score={score} />}
        </header>
      )}

      {reasons.length > 0 && (
        <Section title="Why it fits you">
          <ul className="flex flex-col gap-2.5">
            {matchesProfile.map((reason) => (
              <li key={reason.label} className="flex items-start gap-3 text-[15px] leading-snug">
                <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {capitalize(reason.label)}
              </li>
            ))}
            {otherReasons.map((reason) => (
              <li key={reason.label} className="flex items-start gap-3 text-[15px] leading-snug text-muted">
                <span className="mt-px flex size-5 shrink-0 items-center justify-center">
                  <span className="size-1.5 rounded-full bg-faint" />
                </span>
                {capitalize(reason.label)}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {facts.length > 0 && (
        <Section title="Details">
          <dl className="flex flex-col">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                className={cn(
                  "grid grid-cols-[112px_1fr] gap-4 py-2.5 text-[14px]",
                  index > 0 && "border-t border-line",
                )}
              >
                <dt className="text-muted">{fact.label}</dt>
                <dd className="text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {product.ingredients.length > 0 && (
        <Ingredients ingredients={product.ingredients} />
      )}

      {alternatives.length > 0 && (
        <Section title="Also a good fit">
          <ul className="flex flex-col gap-1.5">
            {alternatives.map((alternative) => (
              <li
                key={alternative.id}
                className="flex items-center justify-between gap-4 rounded-2xl bg-ink/[0.04] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium capitalize">
                    {alternative.name}
                  </p>
                  <p className="truncate text-[13px] text-muted">
                    {alternative.brand}
                  </p>
                </div>
                {event.scores[alternative.id] !== undefined && (
                  <span className="shrink-0 text-[14px] tabular-nums text-muted">
                    {toPercent(event.scores[alternative.id])}%
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </article>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[13px] font-medium text-muted">{title}</h3>
      {children}
    </section>
  );
}

export function MatchMeter({ score }: { score: number }) {
  const percent = toPercent(score);
  return (
    <div className="mt-5 flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07]">
        <div
          className="h-full rounded-full bg-ink transition-[width] duration-500 ease-soft"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-[13px] tabular-nums text-muted">
        <span className="font-semibold text-ink">{percent}%</span> match
      </span>
    </div>
  );
}

function Ingredients({ ingredients }: { ingredients: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = ingredients.length - INGREDIENT_PREVIEW;
  const shown = expanded ? ingredients : ingredients.slice(0, INGREDIENT_PREVIEW);

  return (
    <Section title={`Ingredients (${ingredients.length})`}>
      <p className="text-[14px] leading-relaxed text-ink/80">
        {shown.join(", ")}
        {!expanded && hidden > 0 && "…"}
      </p>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-fit rounded text-[13px] font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
        >
          {expanded ? "Show fewer" : `Show all ${ingredients.length}`}
        </button>
      )}
    </Section>
  );
}
