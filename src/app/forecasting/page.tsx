import { BarChart3 } from "lucide-react";

export default function ForecastingPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Forecasting
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Review and manage your sales forecast by category
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <BarChart3 className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          Forecast view coming soon
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Forecast categories, period rollups, and rep calls will appear here.
        </p>
      </div>
    </div>
  );
}
