"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Plus,
  Search,
  Trophy,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import WinLossFormDialog from "@/components/win-loss/WinLossFormDialog";
import WinLossAnalytics from "@/components/win-loss/WinLossAnalytics";

interface OpportunityRef {
  _id: string;
  name: string;
  stage?: string;
  amount?: number;
}

interface WinLossRow {
  _id: string;
  opportunityId?: OpportunityRef | null;
  outcome: string;
  primaryReason: string;
  competitor: string;
  createdAt: string;
}

interface WinLossResponse {
  records: WinLossRow[];
  total: number;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getOutcomeBadgeClass(outcome: string) {
  switch (outcome) {
    case "won":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "lost":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "";
  }
}

export default function WinLossPage() {
  const router = useRouter();
  const [data, setData] = useState<WinLossResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [competitorFilter, setCompetitorFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchRecords = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (outcomeFilter) params.set("outcome", outcomeFilter);
    if (competitorFilter.trim())
      params.set("competitor", competitorFilter.trim());
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    fetch(`/api/win-loss?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch win/loss records");
      })
      .then((json: WinLossResponse) => {
        setData(json);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "An unexpected error occurred");
          setLoading(false);
        }
      });
  }, [outcomeFilter, competitorFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchRecords();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchRecords, refreshKey]);

  const records = data?.records ?? [];
  const total = data?.total ?? 0;
  const hasFilters = Boolean(
    outcomeFilter || competitorFilter.trim() || dateFrom || dateTo
  );

  function clearFilters() {
    setOutcomeFilter("");
    setCompetitorFilter("");
    setDateFrom("");
    setDateTo("");
  }

  if (showAnalytics) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Win/Loss Analytics
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Insights from your win/loss analysis data
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowAnalytics(false)}>
            <Trophy className="h-4 w-4" />
            Back to List
          </Button>
        </div>
        <WinLossAnalytics />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Win/Loss
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Analyze wins and losses to improve your sales process
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAnalytics(true)}>
            <BarChart3 className="h-4 w-4" />
            Analytics
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            New Record
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Select
          value={outcomeFilter}
          onChange={(e) => setOutcomeFilter(e.target.value)}
          options={[
            { value: "won", label: "Won" },
            { value: "lost", label: "Lost" },
          ]}
          placeholder="All Outcomes"
          className="w-[180px]"
        />
        <div className="w-[200px]">
          <input
            type="text"
            value={competitorFilter}
            onChange={(e) => setCompetitorFilter(e.target.value)}
            placeholder="Filter by competitor..."
            className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="flex h-10 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
            placeholder="From"
          />
          <span className="text-zinc-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="flex h-10 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
            placeholder="To"
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear Filters
          </Button>
        )}
      </div>

      {/* Loading State */}
      {loading && !data && (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-300 bg-red-50 px-6 py-16 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400" />
          <h3 className="mt-4 text-lg font-semibold text-red-900">
            Failed to load records
          </h3>
          <p className="mt-2 max-w-md text-sm text-red-600">{error}</p>
          <Button
            className="mt-6"
            variant="outline"
            onClick={() => {
              setError(null);
              setLoading(true);
              setRefreshKey((k) => k + 1);
            }}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && records.length === 0 && !hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Trophy className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No win/loss records yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Record win/loss analyses with CoTM retrospectives, MEDDPICC gap
            analysis, and lessons learned.
          </p>
          <Button
            className="mt-6"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="h-4 w-4" />
            New Record
          </Button>
        </div>
      )}

      {/* Filtered Empty State */}
      {!loading && !error && records.length === 0 && hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No records found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No win/loss records match your current filters.
          </p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      )}

      {/* List View */}
      {!loading && !error && records.length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opportunity</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Primary Reason</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Competitor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow
                  key={record._id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/win-loss/${record._id}`)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(`/win-loss/${record._id}`);
                    }
                  }}
                >
                  <TableCell className="font-medium text-zinc-900">
                    {record.opportunityId?.name || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getOutcomeBadgeClass(record.outcome)}
                    >
                      {record.outcome === "won" ? "Won" : "Lost"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-600 max-w-[200px] truncate">
                    {record.primaryReason}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {formatDate(record.createdAt)}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {record.competitor || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Showing count */}
      {!loading && !error && records.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-zinc-500">
            Showing {records.length} of {total} record
            {total !== 1 ? "s" : ""}
          </p>
        </div>
      )}

      {/* Loading overlay for data refresh */}
      {loading && data && (
        <div className="mt-2 text-center text-sm text-zinc-500">
          Updating...
        </div>
      )}

      {/* Create Dialog */}
      <WinLossFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
