import type { Stage } from "@/types";

/**
 * Stage badge color classes ordered by pipeline position.
 */
export function getStageBadgeClass(stage: string): string {
  switch (stage) {
    case "Prospect":
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
    case "Discovery":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Scoping":
      return "bg-indigo-100 text-indigo-800 border-indigo-200";
    case "Technical Validation":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "Business Case":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Negotiation":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Closed Won":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Closed Lost":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "";
  }
}

/**
 * Stage dot color for stage history timeline.
 */
export function getStageDotColor(stage: string): string {
  switch (stage) {
    case "Prospect":
      return "bg-zinc-400";
    case "Discovery":
      return "bg-sky-500";
    case "Scoping":
      return "bg-indigo-500";
    case "Technical Validation":
      return "bg-violet-500";
    case "Business Case":
      return "bg-amber-500";
    case "Negotiation":
      return "bg-orange-500";
    case "Closed Won":
      return "bg-emerald-500";
    case "Closed Lost":
      return "bg-red-500";
    default:
      return "bg-zinc-400";
  }
}

/**
 * Forecast category badge class.
 */
export function getForecastBadgeClass(category: string): string {
  switch (category) {
    case "Commit":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Best Case":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "Pipeline":
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
    case "Upside":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "Omitted":
      return "bg-zinc-100 text-zinc-500 border-zinc-200";
    default:
      return "";
  }
}

/**
 * All active (non-closed) pipeline stages in order.
 */
export const PIPELINE_STAGES: Stage[] = [
  "Prospect",
  "Discovery",
  "Scoping",
  "Technical Validation",
  "Business Case",
  "Negotiation",
];

/**
 * Get next stage in pipeline (or null if at end or closed).
 */
export function getNextStage(currentStage: Stage): Stage | null {
  if (currentStage === "Closed Won" || currentStage === "Closed Lost") return null;
  const idx = PIPELINE_STAGES.indexOf(currentStage);
  if (idx === -1) return null;
  if (idx === PIPELINE_STAGES.length - 1) return "Closed Won";
  return PIPELINE_STAGES[idx + 1];
}

/**
 * Get previous stage in pipeline (or null if at beginning or closed).
 */
export function getPreviousStage(currentStage: Stage): Stage | null {
  if (currentStage === "Closed Won" || currentStage === "Closed Lost") return null;
  const idx = PIPELINE_STAGES.indexOf(currentStage);
  if (idx <= 0) return null;
  return PIPELINE_STAGES[idx - 1];
}
