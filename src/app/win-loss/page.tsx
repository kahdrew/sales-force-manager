import { Trophy } from "lucide-react";

export default function WinLossPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Win/Loss
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Analyze wins and losses to improve your sales process
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Trophy className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No win/loss records yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Record win/loss analyses with CoTM retrospectives, MEDDPICC gap
          analysis, and lessons learned.
        </p>
      </div>
    </div>
  );
}
