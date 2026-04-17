import { CreditCard } from "lucide-react";

export default function ValueCardsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Value Cards
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage reusable Command of the Message value frameworks
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <CreditCard className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No value cards yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Create value cards with solution messaging, PBOs, NCs, proof points,
          and competitive differentiators.
        </p>
      </div>
    </div>
  );
}
