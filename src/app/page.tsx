import { LayoutDashboard } from "lucide-react";

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Overview of your sales performance and pipeline
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <LayoutDashboard className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          Welcome to Sales Force Manager
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Your executive dashboard will appear here with pipeline metrics,
          forecasting data, and key performance indicators.
        </p>
      </div>
    </div>
  );
}
