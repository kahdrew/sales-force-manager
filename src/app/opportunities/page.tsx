"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Target,
  Plus,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  LayoutGrid,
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import OpportunityFormDialog from "@/components/opportunities/OpportunityFormDialog";
import KanbanBoard from "@/components/opportunities/KanbanBoard";
import ActivityIndicatorCompact from "@/components/ActivityIndicatorCompact";
import { formatCurrency } from "@/lib/utils";
import { STAGES, FORECAST_CATEGORIES } from "@/types";

function getStageBadgeVariant(
  stage: string
): "stage-prospect" | "stage-discovery" | "stage-scoping" | "stage-techval" | "stage-bizcase" | "stage-negotiation" | "stage-won" | "stage-lost" | "secondary" {
  switch (stage) {
    case "Prospect": return "stage-prospect";
    case "Discovery": return "stage-discovery";
    case "Scoping": return "stage-scoping";
    case "Technical Validation": return "stage-techval";
    case "Business Case": return "stage-bizcase";
    case "Negotiation": return "stage-negotiation";
    case "Closed Won": return "stage-won";
    case "Closed Lost": return "stage-lost";
    default: return "secondary";
  }
}

function getForecastBadgeVariant(
  category: string
): "forecast-commit" | "forecast-best-case" | "forecast-pipeline" | "forecast-upside" | "forecast-omitted" | "secondary" {
  switch (category) {
    case "Commit": return "forecast-commit";
    case "Best Case": return "forecast-best-case";
    case "Pipeline": return "forecast-pipeline";
    case "Upside": return "forecast-upside";
    case "Omitted": return "forecast-omitted";
    default: return "secondary";
  }
}

interface AccountRef {
  _id: string;
  name: string;
}

interface OpportunityRow {
  _id: string;
  name: string;
  accountId: AccountRef | string;
  stage: string;
  amount: number;
  closeDate: string;
  owner: string;
  forecastCategory: string;
}

interface OpportunitiesResponse {
  opportunities: OpportunityRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type SortField = "name" | "amount" | "closeDate" | "stage" | "owner";
type SortOrder = "asc" | "desc";

export default function OpportunitiesPage() {
  const router = useRouter();
  const [data, setData] = useState<OpportunitiesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [forecastFilter, setForecastFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");
  const [closeDateMin, setCloseDateMin] = useState("");
  const [closeDateMax, setCloseDateMax] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [page, setPage] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const limit = 10;
  const abortRef = useRef<AbortController | null>(null);

  const fetchOpportunities = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (stageFilter) params.set("stage", stageFilter);
    if (forecastFilter) params.set("forecastCategory", forecastFilter);
    if (ownerFilter) params.set("owner", ownerFilter);
    if (amountMin) params.set("amountMin", amountMin);
    if (amountMax) params.set("amountMax", amountMax);
    if (closeDateMin) params.set("closeDateMin", closeDateMin);
    if (closeDateMax) params.set("closeDateMax", closeDateMax);
    params.set("sortBy", sortBy);
    params.set("sortOrder", sortOrder);
    params.set("page", page.toString());
    params.set("limit", limit.toString());

    fetch(`/api/opportunities?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch opportunities");
      })
      .then((json: OpportunitiesResponse) => {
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
  }, [
    search,
    stageFilter,
    forecastFilter,
    ownerFilter,
    amountMin,
    amountMax,
    closeDateMin,
    closeDateMax,
    sortBy,
    sortOrder,
    page,
  ]);

  useEffect(() => {
    fetchOpportunities();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchOpportunities, refreshKey]);

  // Debounced search
  const [searchInput, setSearchInput] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Debounced owner filter
  const [ownerInput, setOwnerInput] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setOwnerFilter(ownerInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [ownerInput]);

  function handleSort(field: SortField) {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setPage(1);
  }

  function getSortIcon(field: SortField) {
    if (sortBy !== field) {
      return <ArrowUpDown className="ml-1 h-4 w-4 text-zinc-400" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="ml-1 h-4 w-4 text-zinc-700" />
    ) : (
      <ArrowDown className="ml-1 h-4 w-4 text-zinc-700" />
    );
  }

  function getAccountName(accountId: AccountRef | string): string {
    if (typeof accountId === "object" && accountId && "name" in accountId) {
      return accountId.name;
    }
    return String(accountId);
  }

  function clearAllFilters() {
    setSearchInput("");
    setSearch("");
    setStageFilter("");
    setForecastFilter("");
    setOwnerInput("");
    setOwnerFilter("");
    setAmountMin("");
    setAmountMax("");
    setCloseDateMin("");
    setCloseDateMax("");
    setPage(1);
  }

  const opportunities = data?.opportunities ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;
  const hasFilters =
    search ||
    stageFilter ||
    forecastFilter ||
    ownerFilter ||
    amountMin ||
    amountMax ||
    closeDateMin ||
    closeDateMax;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Opportunities
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage deals through your sales pipeline stages
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex rounded-md border border-zinc-300 overflow-hidden">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-zinc-900 text-white"
                  : "bg-white text-zinc-600 hover:bg-zinc-100"
              }`}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
            >
              <LayoutList className="h-4 w-4" />
              List
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === "kanban"
                  ? "bg-zinc-900 text-white"
                  : "bg-white text-zinc-600 hover:bg-zinc-100"
              }`}
              aria-label="Kanban view"
              aria-pressed={viewMode === "kanban"}
            >
              <LayoutGrid className="h-4 w-4" />
              Kanban
            </button>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            New Opportunity
          </Button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === "kanban" && <KanbanBoard />}

      {/* List View */}
      {viewMode === "list" && (
        <>
          {/* Search and Filters */}
          <div className="mb-4 space-y-3">
            {/* Row 1: Full-width search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search opportunities..."
                className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                aria-label="Search opportunities"
              />
            </div>
            {/* Row 2: Filter controls in a clean grid */}
            <div className="flex flex-wrap items-end gap-3">
              <Select
                value={stageFilter}
                onChange={(e) => {
                  setStageFilter(e.target.value);
                  setPage(1);
                }}
                options={STAGES.map((s) => ({ value: s, label: s }))}
                placeholder="All Stages"
                className="w-[180px]"
              />
              <Select
                value={forecastFilter}
                onChange={(e) => {
                  setForecastFilter(e.target.value);
                  setPage(1);
                }}
                options={FORECAST_CATEGORIES.map((fc) => ({ value: fc, label: fc }))}
                placeholder="All Forecast"
                className="w-[160px]"
              />
              <div className="w-[160px]">
                <Input
                  value={ownerInput}
                  onChange={(e) => setOwnerInput(e.target.value)}
                  placeholder="Filter by owner"
                  className="h-10"
                />
              </div>
              <div className="w-[150px]">
                <Input
                  type="date"
                  value={closeDateMin}
                  onChange={(e) => {
                    setCloseDateMin(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Close from"
                  className="h-10"
                />
              </div>
              <div className="w-[150px]">
                <Input
                  type="date"
                  value={closeDateMax}
                  onChange={(e) => {
                    setCloseDateMax(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Close to"
                  className="h-10"
                />
              </div>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear Filters
                </Button>
              )}
            </div>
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
                Failed to load opportunities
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
          {!loading && !error && opportunities.length === 0 && !hasFilters && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
              <Target className="h-12 w-12 text-zinc-400" />
              <h3 className="mt-4 text-lg font-semibold text-zinc-900">
                No opportunities yet
              </h3>
              <p className="mt-2 max-w-md text-sm text-zinc-500">
                Create your first opportunity to start tracking deals through your
                pipeline.
              </p>
              <Button className="mt-6" onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4" />
                Create Opportunity
              </Button>
            </div>
          )}

          {/* Filtered Empty State */}
          {!loading && !error && opportunities.length === 0 && hasFilters && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
              <Search className="h-10 w-10 text-zinc-400" />
              <h3 className="mt-4 text-lg font-semibold text-zinc-900">
                No opportunities found
              </h3>
              <p className="mt-2 max-w-md text-sm text-zinc-500">
                No opportunities match your current search or filter criteria.
              </p>
              <Button variant="outline" className="mt-4" onClick={clearAllFilters}>
                Clear Filters
              </Button>
            </div>
          )}

          {/* Data Table */}
          {!loading && !error && opportunities.length > 0 && (
            <>
              <div className="rounded-lg border border-zinc-200 bg-white">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <button
                          className="inline-flex items-center font-medium"
                          onClick={() => handleSort("name")}
                          aria-label="Sort by name"
                        >
                          Name
                          {getSortIcon("name")}
                        </button>
                      </TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead>
                        <button
                          className="inline-flex items-center font-medium"
                          onClick={() => handleSort("stage")}
                          aria-label="Sort by stage"
                        >
                          Stage
                          {getSortIcon("stage")}
                        </button>
                      </TableHead>
                      <TableHead>
                        <button
                          className="inline-flex items-center font-medium"
                          onClick={() => handleSort("amount")}
                          aria-label="Sort by amount"
                        >
                          Amount
                          {getSortIcon("amount")}
                        </button>
                      </TableHead>
                      <TableHead>
                        <button
                          className="inline-flex items-center font-medium"
                          onClick={() => handleSort("closeDate")}
                          aria-label="Sort by close date"
                        >
                          Close Date
                          {getSortIcon("closeDate")}
                        </button>
                      </TableHead>
                      <TableHead>
                        <button
                          className="inline-flex items-center font-medium"
                          onClick={() => handleSort("owner")}
                          aria-label="Sort by owner"
                        >
                          Owner
                          {getSortIcon("owner")}
                        </button>
                      </TableHead>
                      <TableHead>Forecast</TableHead>
                      <TableHead>Activity</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {opportunities.map((opp) => (
                      <TableRow
                        key={opp._id}
                        className="cursor-pointer"
                        onClick={() => router.push(`/opportunities/${opp._id}`)}
                        role="link"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push(`/opportunities/${opp._id}`);
                          }
                        }}
                      >
                        <TableCell className="font-medium text-zinc-900">
                          {opp.name}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {getAccountName(opp.accountId)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={getStageBadgeVariant(opp.stage)}
                          >
                            {opp.stage}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-zinc-700">
                          {formatCurrency(opp.amount)}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {new Date(opp.closeDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-zinc-600">
                          {opp.owner}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={getForecastBadgeVariant(opp.forecastCategory)}
                          >
                            {opp.forecastCategory}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <ActivityIndicatorCompact opportunityId={opp._id} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-zinc-500">
                    Showing {(page - 1) * limit + 1}–
                    {Math.min(page * limit, total)} of {total} opportunities
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <span className="text-sm text-zinc-600">
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                      aria-label="Next page"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Loading overlay for data refresh */}
          {loading && data && (
            <div className="mt-2 text-center text-sm text-zinc-500">
              Updating...
            </div>
          )}
        </>
      )}

      {/* Create Dialog */}
      <OpportunityFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
