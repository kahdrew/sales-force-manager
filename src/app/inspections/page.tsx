import { Search } from "lucide-react";

export default function InspectionsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Deal Inspections
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Conduct weekly deal reviews with MEDDPICC gap analysis
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Search className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No deal inspections yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Create deal inspections to track risk levels, coaching notes, and
          action items.
        </p>
      </div>
    </div>
  );
}
