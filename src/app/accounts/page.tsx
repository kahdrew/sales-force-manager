import { Building2 } from "lucide-react";

export default function AccountsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Accounts
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manage your customer accounts and company records
        </p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Building2 className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No accounts yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Get started by adding your first account. Accounts represent the
          companies you&apos;re selling to.
        </p>
      </div>
    </div>
  );
}
