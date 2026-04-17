import { Calendar } from "lucide-react";

export default function MeetingsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Meetings
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Schedule and track your sales meetings and calls
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Calendar className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No meetings yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Schedule meetings with your contacts and link them to opportunities.
        </p>
      </div>
    </div>
  );
}
