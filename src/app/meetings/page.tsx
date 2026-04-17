"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Calendar,
  Plus,
  Search,
  List,
  CalendarDays,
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
import MeetingFormDialog from "@/components/meetings/MeetingFormDialog";
import { MEETING_TYPES } from "@/types";

interface PopulatedRef {
  _id: string;
  name: string;
}

interface MeetingRow {
  _id: string;
  title: string;
  type: string;
  dateTime: string;
  duration: number;
  opportunityId?: PopulatedRef | null;
  attendees: PopulatedRef[];
}

interface MeetingsResponse {
  meetings: MeetingRow[];
  total: number;
}

function getMeetingTypeBadgeClass(type: string) {
  switch (type) {
    case "Discovery":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Demo":
      return "bg-violet-100 text-violet-800 border-violet-200";
    case "POC Review":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Business Case":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "Negotiation":
      return "bg-rose-100 text-rose-800 border-rose-200";
    case "QBR":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Internal":
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
    default:
      return "";
  }
}

function formatDateTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }) +
    " at " +
    d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function groupMeetingsByDate(meetings: MeetingRow[]): Map<string, MeetingRow[]> {
  const groups = new Map<string, MeetingRow[]>();
  const sorted = [...meetings].sort(
    (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
  );
  for (const m of sorted) {
    const dateKey = new Date(m.dateTime).toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    if (!groups.has(dateKey)) {
      groups.set(dateKey, []);
    }
    groups.get(dateKey)!.push(m);
  }
  return groups;
}

export default function MeetingsPage() {
  const router = useRouter();
  const [data, setData] = useState<MeetingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const abortRef = useRef<AbortController | null>(null);

  const fetchMeetings = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (typeFilter) params.set("type", typeFilter);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);

    fetch(`/api/meetings?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch meetings");
      })
      .then((json: MeetingsResponse) => {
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
  }, [typeFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchMeetings();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchMeetings, refreshKey]);

  const meetings = data?.meetings ?? [];
  const total = data?.total ?? 0;
  const hasFilters = typeFilter || dateFrom || dateTo;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Meetings
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Schedule and track your sales meetings and calls
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex rounded-md border border-zinc-200 bg-white">
            <button
              className={`px-3 py-2 text-sm ${viewMode === "list" ? "bg-zinc-100 text-zinc-900 font-medium" : "text-zinc-500 hover:text-zinc-700"} rounded-l-md`}
              onClick={() => setViewMode("list")}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              className={`px-3 py-2 text-sm ${viewMode === "calendar" ? "bg-zinc-100 text-zinc-900 font-medium" : "text-zinc-500 hover:text-zinc-700"} rounded-r-md`}
              onClick={() => setViewMode("calendar")}
              aria-label="Calendar view"
            >
              <CalendarDays className="h-4 w-4" />
            </button>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            New Meeting
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={MEETING_TYPES.map((t) => ({ value: t, label: t }))}
          placeholder="All Types"
          className="w-[180px]"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-zinc-700">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="flex h-10 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-zinc-700">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="flex h-10 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
          />
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setTypeFilter("");
              setDateFrom("");
              setDateTo("");
            }}
          >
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
            Failed to load meetings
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
      {!loading && !error && meetings.length === 0 && !hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Calendar className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No meetings yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Schedule meetings with your contacts and link them to
            opportunities.
          </p>
          <Button
            className="mt-6"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="h-4 w-4" />
            Schedule Meeting
          </Button>
        </div>
      )}

      {/* Filtered Empty State */}
      {!loading && !error && meetings.length === 0 && hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No meetings found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No meetings match your current filter criteria. Try adjusting
            your filters.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setTypeFilter("");
              setDateFrom("");
              setDateTo("");
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* List View */}
      {!loading && !error && meetings.length > 0 && viewMode === "list" && (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Opportunity</TableHead>
                <TableHead>Attendees</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {meetings.map((meeting) => (
                <TableRow
                  key={meeting._id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/meetings/${meeting._id}`)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(`/meetings/${meeting._id}`);
                    }
                  }}
                >
                  <TableCell className="font-medium text-zinc-900">
                    {meeting.title}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={getMeetingTypeBadgeClass(meeting.type)}
                    >
                      {meeting.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {formatDateTime(meeting.dateTime)}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {meeting.opportunityId?.name || "—"}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {meeting.attendees.length > 0
                      ? meeting.attendees
                          .map((a) => a.name)
                          .join(", ")
                      : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Calendar / Chronological View */}
      {!loading && !error && meetings.length > 0 && viewMode === "calendar" && (
        <div className="space-y-6">
          {Array.from(groupMeetingsByDate(meetings).entries()).map(
            ([dateLabel, dateMeetings]) => (
              <div key={dateLabel}>
                <h3 className="mb-3 text-sm font-semibold text-zinc-700 border-b border-zinc-200 pb-2">
                  {dateLabel}
                </h3>
                <div className="space-y-2">
                  {dateMeetings.map((meeting) => (
                    <div
                      key={meeting._id}
                      className="flex items-start gap-4 rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-300 cursor-pointer transition-colors"
                      onClick={() =>
                        router.push(`/meetings/${meeting._id}`)
                      }
                      role="link"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(`/meetings/${meeting._id}`);
                        }
                      }}
                    >
                      {/* Time column */}
                      <div className="flex shrink-0 flex-col items-center">
                        <span className="text-lg font-semibold text-zinc-900">
                          {formatTime(meeting.dateTime)}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {meeting.duration}m
                        </span>
                      </div>

                      {/* Vertical divider */}
                      <div className="w-px self-stretch bg-zinc-200" />

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-medium text-zinc-900 truncate">
                            {meeting.title}
                          </h4>
                          <Badge
                            variant="outline"
                            className={`text-xs ${getMeetingTypeBadgeClass(meeting.type)}`}
                          >
                            {meeting.type}
                          </Badge>
                        </div>
                        <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
                          {meeting.opportunityId?.name && (
                            <span>🎯 {meeting.opportunityId.name}</span>
                          )}
                          {meeting.attendees.length > 0 && (
                            <span>
                              👥{" "}
                              {meeting.attendees
                                .map((a) => a.name)
                                .join(", ")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Showing count */}
      {!loading && !error && meetings.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-zinc-500">
            Showing {meetings.length} of {total} meeting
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
      <MeetingFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
