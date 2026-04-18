"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  BarChart3,
  AlertTriangle,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { FORECAST_CATEGORIES } from "@/types";
import type { ForecastCategory } from "@/types";

// ============================================================================
// Types
// ============================================================================

interface OpportunityRow {
  _id: string;
  name: string;
  amount: number;
  closeDate: string;
  stage: string;
  forecastCategory: ForecastCategory;
  accountId: { _id: string; name: string } | null;
}

interface CategoryGroup {
  category: ForecastCategory;
  opportunities: OpportunityRow[];
  subtotal: number;
}

interface ForecastData {
  groups: CategoryGroup[];
  grandTotal: number;
  quarter: string | null;
  year: number;
}

type SortDirection = "asc" | "desc" | null;

// ============================================================================
// Constants
// ============================================================================

const CATEGORY_BADGE_VARIANT: Record<ForecastCategory, "forecast-commit" | "forecast-best-case" | "forecast-pipeline" | "forecast-upside" | "forecast-omitted"> = {
  Commit: "forecast-commit",
  "Best Case": "forecast-best-case",
  Pipeline: "forecast-pipeline",
  Upside: "forecast-upside",
  Omitted: "forecast-omitted",
};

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

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"] as const;

function getAvailablePeriods(): Array<{ quarter: string; year: number; label: string }> {
  const now = new Date();
  const currentYear = now.getFullYear();
  const nextYear = currentYear + 1;
  const periods: Array<{ quarter: string; year: number; label: string }> = [];

  for (const q of QUARTERS) {
    periods.push({ quarter: q, year: currentYear, label: `${q} ${currentYear}` });
  }
  for (const q of QUARTERS) {
    periods.push({ quarter: q, year: nextYear, label: `${q} ${nextYear}` });
  }
  return periods;
}

function getCurrentQuarter(): { quarter: string; year: number } {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  if (month < 3) return { quarter: "Q1", year };
  if (month < 6) return { quarter: "Q2", year };
  if (month < 9) return { quarter: "Q3", year };
  return { quarter: "Q4", year };
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getAccountName(accountId: OpportunityRow["accountId"]): string {
  if (accountId && typeof accountId === "object" && "name" in accountId) {
    return accountId.name;
  }
  return "—";
}

// ============================================================================
// Main Component
// ============================================================================

export default function ForecastingPage() {
  const currentPeriod = getCurrentQuarter();
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuarter, setSelectedQuarter] = useState(currentPeriod.quarter);
  const [selectedYear, setSelectedYear] = useState(currentPeriod.year);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const periods = useMemo(() => getAvailablePeriods(), []);

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.set("quarter", selectedQuarter);
      params.set("year", String(selectedYear));
      const url = `/api/forecasts?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch forecast data");
      }
      const json: ForecastData = await response.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [selectedQuarter, selectedYear]);

  // Initial fetch + refetch on period change
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      await fetchData();
      if (cancelled) return;
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [fetchData]);

  const handleCategoryChange = useCallback(
    async (oppId: string, newCategory: ForecastCategory) => {
      setUpdatingId(oppId);
      try {
        const response = await fetch(`/api/opportunities/${oppId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ forecastCategory: newCategory }),
        });

        if (!response.ok) {
          throw new Error("Failed to update forecast category");
        }

        // Refresh data after successful update
        await fetchData();
      } catch (err) {
        console.error("Error updating forecast category:", err);
        setError(
          err instanceof Error ? err.message : "Failed to update category"
        );
      } finally {
        setUpdatingId(null);
      }
    },
    [fetchData]
  );

  const handleSort = useCallback(() => {
    setSortDirection((prev) => {
      if (prev === null) return "asc";
      if (prev === "asc") return "desc";
      return null;
    });
  }, []);

  // Apply sorting to each category group
  const sortedGroups = useMemo(() => {
    if (!data) return [];
    return data.groups.map((group) => {
      if (sortDirection === null) return group;
      const sorted = [...group.opportunities].sort((a, b) => {
        return sortDirection === "asc"
          ? a.amount - b.amount
          : b.amount - a.amount;
      });
      return { ...group, opportunities: sorted };
    });
  }, [data, sortDirection]);

  const handlePeriodChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const [q, y] = e.target.value.split("-");
      setSelectedQuarter(q);
      setSelectedYear(parseInt(y, 10));
      setData(null);
      setLoading(true);
    },
    []
  );

  // ---- Loading State ----
  if (loading && !data) {
    return (
      <div>
        <PageHeader />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 w-32 animate-pulse rounded bg-zinc-200" />
              </CardHeader>
              <CardContent>
                <div className="h-24 w-full animate-pulse rounded bg-zinc-200" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // ---- Error State ----
  if (error && !data) {
    return (
      <div>
        <PageHeader />
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-300 bg-white px-6 py-16 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            Error loading forecast data
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">{error}</p>
          <Button
            className="mt-4"
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchData();
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const hasAnyOpportunities = sortedGroups.some(
    (g) => g.opportunities.length > 0
  );

  return (
    <div>
      <PageHeader />

      {/* Period Selector + Grand Total */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label
            htmlFor="period-selector"
            className="text-sm font-medium text-zinc-600"
          >
            Period
          </label>
          <select
            id="period-selector"
            value={`${selectedQuarter}-${selectedYear}`}
            onChange={handlePeriodChange}
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {periods.map((p) => (
              <option key={p.label} value={`${p.quarter}-${p.year}`}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Grand Total:</span>
          <span className="text-lg font-bold text-zinc-900">
            {formatCurrency(data?.grandTotal ?? 0)}
          </span>
        </div>
      </div>

      {/* Fully Empty State */}
      {!hasAnyOpportunities && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <BarChart3 className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No opportunities in this period
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            There are no opportunities with close dates in{" "}
            {selectedQuarter} {selectedYear}. Select a different period or
            create new opportunities.
          </p>
        </div>
      )}

      {/* Category Groups */}
      {hasAnyOpportunities && (
        <div className="space-y-6">
          {sortedGroups.map((group) => (
            <Card key={group.category}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-base font-semibold text-zinc-900">
                    {group.category}
                  </CardTitle>
                  <Badge
                    variant={CATEGORY_BADGE_VARIANT[group.category]}
                  >
                    {group.opportunities.length}{" "}
                    {group.opportunities.length === 1 ? "deal" : "deals"}
                  </Badge>
                </div>
                <div className="text-sm font-semibold text-zinc-900">
                  {formatCurrency(group.subtotal)}
                </div>
              </CardHeader>
              <CardContent>
                {group.opportunities.length === 0 ? (
                  <p className="py-4 text-center text-sm text-zinc-400">
                    No opportunities in this category
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-zinc-200 text-zinc-500">
                          <th className="pb-2 pr-4 font-medium">
                            Opportunity
                          </th>
                          <th className="pb-2 pr-4 font-medium">Account</th>
                          <th className="pb-2 pr-4 font-medium">
                            <button
                              onClick={handleSort}
                              className="flex items-center gap-1 font-medium text-zinc-500 hover:text-zinc-900"
                              aria-label="Sort by amount"
                            >
                              Amount
                              {sortDirection === null && (
                                <ArrowUpDown className="h-3.5 w-3.5" />
                              )}
                              {sortDirection === "asc" && (
                                <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
                              )}
                              {sortDirection === "desc" && (
                                <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
                              )}
                            </button>
                          </th>
                          <th className="pb-2 pr-4 font-medium">
                            Close Date
                          </th>
                          <th className="pb-2 pr-4 font-medium">Stage</th>
                          <th className="pb-2 font-medium">Category</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.opportunities.map((opp) => (
                          <tr
                            key={opp._id}
                            className="border-b border-zinc-100 last:border-0"
                          >
                            <td className="py-3 pr-4 font-medium text-zinc-900">
                              <a
                                href={`/opportunities/${opp._id}`}
                                className="hover:text-blue-600 hover:underline"
                              >
                                {opp.name}
                              </a>
                            </td>
                            <td className="py-3 pr-4 text-zinc-600">
                              {getAccountName(opp.accountId)}
                            </td>
                            <td className="py-3 pr-4 font-medium text-zinc-900">
                              {formatCurrency(opp.amount)}
                            </td>
                            <td className="py-3 pr-4 text-zinc-600">
                              {formatDate(opp.closeDate)}
                            </td>
                            <td className="py-3 pr-4">
                              <Badge variant={getStageBadgeVariant(opp.stage)} className="text-xs">
                                {opp.stage}
                              </Badge>
                            </td>
                            <td className="py-3">
                              <CategoryDropdown
                                opportunityId={opp._id}
                                currentCategory={opp.forecastCategory}
                                stage={opp.stage}
                                isUpdating={updatingId === opp._id}
                                onCategoryChange={handleCategoryChange}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Grand Total Footer */}
          <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-4">
            <span className="text-sm font-semibold text-zinc-900">
              Grand Total
            </span>
            <span className="text-lg font-bold text-zinc-900">
              {formatCurrency(data?.grandTotal ?? 0)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Sub-Components
// ============================================================================

function PageHeader() {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
        Forecasting
      </h1>
      <p className="mt-1 text-sm text-zinc-500">
        Review and manage your sales forecast by category
      </p>
    </div>
  );
}

interface CategoryDropdownProps {
  opportunityId: string;
  currentCategory: ForecastCategory;
  stage: string;
  isUpdating: boolean;
  onCategoryChange: (oppId: string, newCategory: ForecastCategory) => void;
}

function CategoryDropdown({
  opportunityId,
  currentCategory,
  stage,
  isUpdating,
  onCategoryChange,
}: CategoryDropdownProps) {
  // Auto-rules: Closed Won → Commit, Closed Lost → Omitted (read-only)
  const isLocked = stage === "Closed Won" || stage === "Closed Lost";

  if (isLocked) {
    const lockedVariant = stage === "Closed Won" ? "stage-won" as const : CATEGORY_BADGE_VARIANT[currentCategory];
    return (
      <Badge variant={lockedVariant}>
        {currentCategory}
      </Badge>
    );
  }

  return (
    <select
      value={currentCategory}
      onChange={(e) =>
        onCategoryChange(
          opportunityId,
          e.target.value as ForecastCategory
        )
      }
      disabled={isUpdating}
      className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs font-medium text-zinc-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
      aria-label={`Change forecast category for opportunity`}
    >
      {FORECAST_CATEGORIES.map((cat) => (
        <option key={cat} value={cat}>
          {cat}
        </option>
      ))}
    </select>
  );
}
