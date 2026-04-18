"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Plus,
  Search,
  ShieldAlert,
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
import InspectionFormDialog from "@/components/inspections/InspectionFormDialog";
import { RISK_LEVELS, type RiskLevel } from "@/types";

function getRiskBadgeVariant(
  level: string
): "risk-low" | "risk-medium" | "risk-high" | "secondary" {
  switch (level) {
    case "low": return "risk-low";
    case "medium": return "risk-medium";
    case "high": return "risk-high";
    default: return "secondary";
  }
}

interface OpportunityRef {
  _id: string;
  name: string;
  stage?: string;
  amount?: number;
}

interface InspectionRow {
  _id: string;
  inspectionDate: string;
  inspector: string;
  riskLevel: RiskLevel;
  opportunityId?: OpportunityRef | null;
  createdAt?: string;
}

interface InspectionsResponse {
  inspections: InspectionRow[];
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

export default function InspectionsPage() {
  const router = useRouter();
  const [data, setData] = useState<InspectionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchInspections = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const params = new URLSearchParams();
    if (riskFilter) params.set("riskLevel", riskFilter);

    fetch(`/api/inspections?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch inspections");
      })
      .then((json: InspectionsResponse) => {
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
  }, [riskFilter]);

  useEffect(() => {
    fetchInspections();
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchInspections, refreshKey]);

  const inspections = data?.inspections ?? [];
  const total = data?.total ?? 0;
  const hasFilters = Boolean(riskFilter);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Deal Inspections
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Conduct weekly deal reviews with MEDDPICC gap analysis
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4" />
          New Inspection
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          options={RISK_LEVELS.map((r) => ({
            value: r,
            label: r.charAt(0).toUpperCase() + r.slice(1),
          }))}
          placeholder="All Risk Levels"
          className="w-[200px]"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRiskFilter("")}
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
            Failed to load inspections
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
      {!loading && !error && inspections.length === 0 && !hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <ShieldAlert className="h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No deal inspections yet
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            Create deal inspections to track risk levels, coaching notes, and
            action items.
          </p>
          <Button
            className="mt-6"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="h-4 w-4" />
            New Inspection
          </Button>
        </div>
      )}

      {/* Filtered Empty State */}
      {!loading && !error && inspections.length === 0 && hasFilters && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <Search className="h-10 w-10 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            No inspections found
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">
            No inspections match your current filters.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setRiskFilter("")}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* List View */}
      {!loading && !error && inspections.length > 0 && (
        <div className="rounded-lg border border-zinc-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Inspector</TableHead>
                <TableHead>Opportunity</TableHead>
                <TableHead>Risk Level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inspections.map((inspection) => (
                <TableRow
                  key={inspection._id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/inspections/${inspection._id}`)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(`/inspections/${inspection._id}`);
                    }
                  }}
                >
                  <TableCell className="text-zinc-600">
                    {formatDate(inspection.inspectionDate)}
                  </TableCell>
                  <TableCell className="font-medium text-zinc-900">
                    {inspection.inspector}
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {inspection.opportunityId?.name || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={getRiskBadgeVariant(inspection.riskLevel)}
                    >
                      {inspection.riskLevel.charAt(0).toUpperCase() +
                        inspection.riskLevel.slice(1)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Showing count */}
      {!loading && !error && inspections.length > 0 && (
        <div className="mt-4">
          <p className="text-sm text-zinc-500">
            Showing {inspections.length} of {total} inspection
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
      <InspectionFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}
