import { GraduationCap } from "lucide-react";

export default function CoachingPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Coaching
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Track coaching sessions and sales skill development
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <GraduationCap className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No coaching sessions yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Record coaching sessions with MEDDPICC and CoTM scoring, gaps
          identified, and action items.
        </p>
      </div>
    </div>
  );
}
