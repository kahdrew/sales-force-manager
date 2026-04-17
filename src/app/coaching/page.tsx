"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Plus,
  Search,
  GraduationCap,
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
import CoachingFormDialog from "@/components/coaching/CoachingFormDialog";
import { COACHING_SESSION_TYPES } from "@/types";

interface OpportunityRef {
  _id: string;
  name: string;
  stage?: string;
  amount?: number;
}

interface CoachingSessionRow {
  _id: string;
  repName: string;
  managerName: string;
  date: string;
  type: string;
  opportunityId?: OpportunityRef | null;
  meddpiccScore: number;
  cotmAlignmentScore: number;
}

interface CoachingSessionsResponse {
  sessions: CoachingSessionRow[];
  total: number;
}

const SESSION_TYPE_LABELS: Record<string, string> = {
  deal_coaching: "Deal Coaching",
  skill_coaching: "Skill Coaching",
  pipeline_review: "Pipeline Review",
  forecast_call: "Forecast Call",
};

function getTypeBadgeClass(type: string) {
  switch (type) {
    case "deal_coaching":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "skill_coaching":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "pipeline_review":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "forecast_call":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "";
  }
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

export default function CoachingPage() {
  const router = useRouter();
  const [data, setData] = useState<CoachingSessionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [repFilter, setRepFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchSessions = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (typeFilter) params.set("type", typeFilter);
    if (repFilter.trim()) params.set("rep", repFilter.trim());
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    fetch(`/api/coaching?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch coaching sessions");
      })
      .then((json: CoachingSessionsResponse) => {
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
  }, [typeFilter, repFilter, dateFrom, dateTo]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSessions();
    }, 200);
    return () => {
      clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [fetchSessions, refreshKey]);

  const sessions = data?.sessions ?? [];
  const total = data?.total ?? 0;
  const hasFilters = Boolean(
    typeFilter || repFilter.trim() || dateFrom || dateTo
  );

  function clearFilters() {
    setTypeFilter("");
    setRepFilter("");
    setDateFrom("");
    setDateTo("");
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Coaching
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track coaching sessions and sales skill development
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          New Session
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={COACHING_SESSION_TYPES.map((t) => ({
            value: t,
            label: SESSION_TYPE_LABELS[t] || t,
          }))}
          placeholder="All Types"
          className="w-[180px]"
        />
        <div className="w-[200px]">
          <input
            type="text"
            value={repFilter}
            onChange={(e) => setRepFilter(e.target.value)}
            placeholder="Filter by rep..."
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
            Failed to load coaching sessions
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
      {!loading && !error && sessions.length === 0 && !hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <GraduationCap className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No coaching sessions yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Record coaching sessions with MEDDPICC and CoTM scoring, gaps
            identified, and action items.
          </p>
          <Button
            className="mt-6"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="h-4 w-4" />
            New Session
          </Button>
        </div>
      )}

      {/* Filtered Empty State */}
      {!loading && !error && sessions.length === 0 && hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No sessions found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No coaching sessions match your current filters.
          </p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>
      )}

      {/* Table */}
      {!loading && !error && sessions.length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rep</TableHead>
                <TableHead>Manager</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Opportunity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => (
                <TableRow
                  key={session._id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/coaching/${session._id}`)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(`/coaching/${session._id}`);
                    }
                  }}
                >
                  <TableCell className="font-medium text-zinc-900">
                    {session.repName}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {session.managerName}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {formatDate(session.date)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getTypeBadgeClass(session.type)}
                    >
                      {SESSION_TYPE_LABELS[session.type] || session.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {session.opportunityId?.name || "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Showing count */}
      {!loading && !error && sessions.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-zinc-500">
            Showing {sessions.length} of {total} session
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
      <CoachingFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
