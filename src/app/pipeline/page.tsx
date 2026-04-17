import { TrendingUp } from "lucide-react";

export default function PipelinePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Pipeline
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Visualize and analyze your sales pipeline health
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <TrendingUp className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          Pipeline dashboard coming soon
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Pipeline metrics, coverage ratios, and stage velocity will appear here.
        </p>
      </div>
    </div>
  );
}
