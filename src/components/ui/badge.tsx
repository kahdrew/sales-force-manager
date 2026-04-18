import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2",
  {
    variants: {
      variant: {
        // ── Core variants ──
        default:
          "border-transparent bg-zinc-900 text-zinc-50",
        secondary:
          "border-transparent bg-zinc-100 text-zinc-900",
        destructive:
          "border-transparent bg-red-600 text-white",
        outline:
          "border-zinc-300 text-zinc-700",

        // ── Stage variants ──
        "stage-prospect":
          "border-transparent bg-slate-100 text-slate-700",
        "stage-discovery":
          "border-transparent bg-blue-50 text-blue-700",
        "stage-scoping":
          "border-transparent bg-violet-50 text-violet-700",
        "stage-techval":
          "border-transparent bg-amber-50 text-amber-700",
        "stage-bizcase":
          "border-transparent bg-orange-50 text-orange-700",
        "stage-negotiation":
          "border-transparent bg-pink-50 text-pink-700",
        "stage-won":
          "border-transparent bg-green-50 text-green-700",
        "stage-lost":
          "border-transparent bg-red-50 text-red-700",

        // ── Forecast variants ──
        "forecast-commit":
          "border-transparent bg-green-50 text-green-700",
        "forecast-best-case":
          "border-transparent bg-blue-50 text-blue-700",
        "forecast-pipeline":
          "border-transparent bg-violet-50 text-violet-700",
        "forecast-upside":
          "border-transparent bg-amber-50 text-amber-700",
        "forecast-omitted":
          "border-transparent bg-slate-100 text-slate-600",

        // ── Engagement variants ──
        "engagement-champion":
          "border-transparent bg-green-50 text-green-700",
        "engagement-supporter":
          "border-transparent bg-blue-50 text-blue-700",
        "engagement-neutral":
          "border-transparent bg-slate-100 text-slate-600",
        "engagement-blocker":
          "border-transparent bg-red-50 text-red-700",

        // ── Risk variants ──
        "risk-low":
          "border-transparent bg-green-50 text-green-700",
        "risk-medium":
          "border-transparent bg-amber-50 text-amber-700",
        "risk-high":
          "border-transparent bg-red-50 text-red-700",

        // ── Meeting type variants ──
        "meeting-discovery":
          "border-transparent bg-blue-50 text-blue-700",
        "meeting-demo":
          "border-transparent bg-violet-50 text-violet-700",
        "meeting-poc":
          "border-transparent bg-amber-50 text-amber-700",
        "meeting-bizcase":
          "border-transparent bg-orange-50 text-orange-700",
        "meeting-negotiation":
          "border-transparent bg-pink-50 text-pink-700",
        "meeting-qbr":
          "border-transparent bg-cyan-50 text-cyan-700",
        "meeting-internal":
          "border-transparent bg-slate-100 text-slate-600",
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
