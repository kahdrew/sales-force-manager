"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Building2, Plus, Search, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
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
import AccountFormDialog from "@/components/accounts/AccountFormDialog";
import { formatCurrency } from "@/lib/utils";
import { SEGMENTS, ICP_TIERS, INDUSTRIES } from "@/types";
import type { IAccount } from "@/types";

type AccountWithId = Omit<IAccount, '_id'> & { _id: string };

interface AccountsResponse {
  accounts: AccountWithId[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type SortField = "name" | "arr" | "employeeCount";
type SortOrder = "asc" | "desc";

export default function AccountsPage() {
  const router = useRouter();
  const [data, setData] = useState<AccountsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("");
  const [icpTierFilter, setIcpTierFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [page, setPage] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const limit = 10;
  const abortRef = useRef<AbortController | null>(null);

  const fetchAccounts = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (segmentFilter) params.set("segment", segmentFilter);
    if (icpTierFilter) params.set("icpTier", icpTierFilter);
    if (industryFilter) params.set("industry", industryFilter);
    params.set("sortBy", sortBy);
    params.set("sortOrder", sortOrder);
    params.set("page", page.toString());
    params.set("limit", limit.toString());

    fetch(`/api/accounts?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch accounts");
      })
      .then((json: AccountsResponse) => {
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
  }, [search, segmentFilter, icpTierFilter, industryFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchAccounts();
    return () => { abortRef.current?.abort(); };
  }, [fetchAccounts, refreshKey]);

  // Debounced search
  const [searchInput, setSearchInput] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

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

  function getIcpTierBadgeClass(tier: string) {
    switch (tier) {
      case "Tier 1":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Tier 2":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Tier 3":
        return "bg-zinc-100 text-zinc-700 border-zinc-200";
      default:
        return "";
    }
  }

  function getSegmentBadgeClass(segment: string) {
    switch (segment) {
      case "Enterprise":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Mid-Market":
        return "bg-sky-100 text-sky-800 border-sky-200";
      case "SMB":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "";
    }
  }

  const accounts = data?.accounts ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;
  const hasFilters = search || segmentFilter || icpTierFilter || industryFilter;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Accounts
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your customer accounts and company records
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          New Account
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search accounts..."
            className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
            aria-label="Search accounts"
          />
        </div>
        <Select
          value={segmentFilter}
          onChange={(e) => {
            setSegmentFilter(e.target.value);
            setPage(1);
          }}
          options={SEGMENTS.map((s) => ({ value: s, label: s }))}
          placeholder="All Segments"
          className="w-[160px]"
        />
        <Select
          value={icpTierFilter}
          onChange={(e) => {
            setIcpTierFilter(e.target.value);
            setPage(1);
          }}
          options={ICP_TIERS.map((t) => ({ value: t, label: t }))}
          placeholder="All Tiers"
          className="w-[140px]"
        />
        <Select
          value={industryFilter}
          onChange={(e) => {
            setIndustryFilter(e.target.value);
            setPage(1);
          }}
          options={INDUSTRIES.map((i) => ({ value: i, label: i }))}
          placeholder="All Industries"
          className="w-[180px]"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setSegmentFilter("");
              setIcpTierFilter("");
              setIndustryFilter("");
              setPage(1);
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
            Failed to load accounts
          </h3>
          <p className="mt-2 max-w-md text-sm text-red-600">
            {error}
          </p>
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
      {!loading && !error && accounts.length === 0 && !hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <Building2 className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No accounts yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Get started by adding your first account. Accounts represent the
            companies you&apos;re selling to.
          </p>
          <Button className="mt-6" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            Create Account
          </Button>
        </div>
      )}

      {/* Filtered Empty State */}
      {!loading && !error && accounts.length === 0 && hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No accounts found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No accounts match your current search or filter criteria. Try
            adjusting your filters.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setSegmentFilter("");
              setIcpTierFilter("");
              setIndustryFilter("");
              setPage(1);
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Data Table */}
      {!loading && !error && accounts.length > 0 && (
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
                  <TableHead>Industry</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>ICP Tier</TableHead>
                  <TableHead>
                    <button
                      className="inline-flex items-center font-medium"
                      onClick={() => handleSort("arr")}
                      aria-label="Sort by ARR"
                    >
                      ARR
                      {getSortIcon("arr")}
                    </button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow
                    key={account._id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/accounts/${account._id}`)}
                    role="link"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/accounts/${account._id}`);
                      }
                    }}
                  >
                    <TableCell className="font-medium text-zinc-900">
                      {account.name}
                    </TableCell>
                    <TableCell className="text-zinc-600">
                      {account.industry}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={getSegmentBadgeClass(account.segment)}
                      >
                        {account.segment}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={getIcpTierBadgeClass(account.icpTier)}
                      >
                        {account.icpTier}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-zinc-700">
                      {formatCurrency(account.arr)}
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
                {Math.min(page * limit, total)} of {total} accounts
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

      {/* Create Dialog */}
      <AccountFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
