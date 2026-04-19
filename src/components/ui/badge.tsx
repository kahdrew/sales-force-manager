import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:ring-offset-2 focus:ring-offset-zinc-900",
  {
    variants: {
      variant: {
        // ── Core variants (dark theme) ──
        default:
          "border-transparent bg-zinc-800 text-zinc-200",
        secondary:
          "border-transparent bg-zinc-700 text-zinc-300",
        destructive:
          "border-transparent bg-red-500/20 text-red-400",
        outline:
          "border-zinc-700 text-zinc-400",

        // ── Stage variants (dark theme) ──
        "stage-prospect":
          "border-transparent bg-slate-500/20 text-slate-400",
        "stage-discovery":
          "border-transparent bg-blue-500/20 text-blue-400",
        "stage-scoping":
          "border-transparent bg-violet-500/20 text-violet-400",
        "stage-techval":
          "border-transparent bg-amber-500/20 text-amber-400",
        "stage-bizcase":
          "border-transparent bg-orange-500/20 text-orange-400",
        "stage-negotiation":
          "border-transparent bg-pink-500/20 text-pink-400",
        "stage-won":
          "border-transparent bg-emerald-500/20 text-emerald-400",
        "stage-lost":
          "border-transparent bg-red-500/20 text-red-400",

        // ── Forecast variants (dark theme) ──
        "forecast-commit":
          "border-transparent bg-emerald-500/20 text-emerald-400",
        "forecast-best-case":
          "border-transparent bg-blue-500/20 text-blue-400",
        "forecast-pipeline":
          "border-transparent bg-violet-500/20 text-violet-400",
        "forecast-upside":
          "border-transparent bg-amber-500/20 text-amber-400",
        "forecast-omitted":
          "border-transparent bg-slate-500/20 text-slate-400",

        // ── Engagement variants (dark theme) ──
        "engagement-champion":
          "border-transparent bg-emerald-500/20 text-emerald-400",
        "engagement-supporter":
          "border-transparent bg-blue-500/20 text-blue-400",
        "engagement-neutral":
          "border-transparent bg-slate-500/20 text-slate-400",
        "engagement-blocker":
          "border-transparent bg-red-500/20 text-red-400",

        // ── Risk variants (dark theme) ──
        "risk-low":
          "border-transparent bg-emerald-500/20 text-emerald-400",
        "risk-medium":
          "border-transparent bg-amber-500/20 text-amber-400",
        "risk-high":
          "border-transparent bg-red-500/20 text-red-400",

        // ── Meeting type variants (dark theme) ──
        "meeting-discovery":
          "border-transparent bg-blue-500/20 text-blue-400",
        "meeting-demo":
          "border-transparent bg-violet-500/20 text-violet-400",
        "meeting-poc":
          "border-transparent bg-amber-500/20 text-amber-400",
        "meeting-bizcase":
          "border-transparent bg-orange-500/20 text-orange-400",
        "meeting-negotiation":
          "border-transparent bg-pink-500/20 text-pink-400",
        "meeting-qbr":
          "border-transparent bg-cyan-500/20 text-cyan-400",
        "meeting-internal":
          "border-transparent bg-slate-500/20 text-slate-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
