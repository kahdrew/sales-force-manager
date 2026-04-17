"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import LossReasonDialog from "@/components/opportunities/LossReasonDialog";
import {
  getStageBadgeClass,
  getStageDotColor,
} from "@/components/opportunities/stage-utils";
import { formatCurrency } from "@/lib/utils";
import { STAGES, FORECAST_CATEGORIES } from "@/types";
import type { Stage } from "@/types";
import {
  ChevronRight,
  AlertTriangle,
  Target,
  Calendar,
  DollarSign,
  Building2,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

interface AccountRef {
  _id: string;
  name: string;
}

interface KanbanOpportunity {
  _id: string;
  name: string;
  accountId: AccountRef | string;
  stage: string;
  amount: number;
  closeDate: string;
  owner: string;
  forecastCategory: string;
  probability: number;
}

interface KanbanAllResponse {
  opportunities: KanbanOpportunity[];
  total: number;
}

// ============================================================================
// Helpers
// ============================================================================

function getAccountName(accountId: AccountRef | string): string {
  if (typeof accountId === "object" && accountId && "name" in accountId) {
    return accountId.name;
  }
  return String(accountId);
}

const KANBAN_STAGES: readonly Stage[] = STAGES;

// ============================================================================
// Stage Move Menu Component
// ============================================================================

interface StageMoveMenuProps {
  currentStage: string;
  onMove: (targetStage: Stage) => void;
  onClose: () => void;
}

function StageMoveMenu({ currentStage, onMove, onClose }: StageMoveMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className="absolute right-0 top-full z-50 mt-1 w-48 rounded-md border border-zinc-200 bg-white py-1 shadow-lg"
    >
      <p className="px-3 py-1.5 text-xs font-medium text-zinc-500">
        Move to stage:
      </p>
      {KANBAN_STAGES.filter((s) => s !== currentStage).map((stage) => (
        <button
          key={stage}
          onClick={(e) => {
            e.stopPropagation();
            onMove(stage);
          }}
          className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-zinc-100"
        >
          <div
            className={`h-2.5 w-2.5 rounded-full ${getStageDotColor(stage)}`}
          />
          {stage}
        </button>
      ))}
    </div>
  );
}

// ============================================================================
// Deal Card Component
// ============================================================================

interface DealCardProps {
  opportunity: KanbanOpportunity;
  onMoveStage: (id: string, targetStage: Stage) => void;
}

function DealCard({ opportunity, onMoveStage }: DealCardProps) {
  const router = useRouter();
  const [showMoveMenu, setShowMoveMenu] = useState(false);

  return (
    <div
      className="group relative cursor-pointer rounded-md border border-zinc-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
      onClick={() => router.push(`/opportunities/${opportunity._id}`)}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/opportunities/${opportunity._id}`);
        }
      }}
    >
      {/* Card header: Name and move button */}
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-zinc-900 line-clamp-2">
          {opportunity.name}
        </h4>
        <div className="relative shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMoveMenu(!showMoveMenu);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity rounded p-0.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100"
            aria-label="Move to stage"
            title="Move to stage"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {showMoveMenu && (
            <StageMoveMenu
              currentStage={opportunity.stage}
              onMove={(stage) => {
                setShowMoveMenu(false);
                onMoveStage(opportunity._id, stage);
              }}
              onClose={() => setShowMoveMenu(false)}
            />
          )}
        </div>
      </div>

      {/* Account name */}
      <div className="mb-1.5 flex items-center gap-1.5 text-xs text-zinc-500">
        <Building2 className="h-3 w-3 shrink-0" />
        <span className="truncate">{getAccountName(opportunity.accountId)}</span>
      </div>

      {/* Amount and close date */}
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 font-mono font-medium text-zinc-700">
          <DollarSign className="h-3 w-3" />
          {formatCurrency(opportunity.amount)}
        </span>
        <span className="flex items-center gap-1 text-zinc-500">
          <Calendar className="h-3 w-3" />
          {new Date(opportunity.closeDate).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// Kanban Column Component
// ============================================================================

interface KanbanColumnProps {
  stage: Stage;
  opportunities: KanbanOpportunity[];
  onMoveStage: (id: string, targetStage: Stage) => void;
}

function KanbanColumn({ stage, opportunities, onMoveStage }: KanbanColumnProps) {
  const totalAmount = opportunities.reduce((sum, opp) => sum + opp.amount, 0);
  const count = opportunities.length;

  return (
    <div className="flex h-full w-[260px] shrink-0 flex-col rounded-lg border border-zinc-200 bg-zinc-50">
      {/* Column Header */}
      <div className="border-b border-zinc-200 p-3">
        <div className="flex items-center justify-between">
          <Badge
            variant="outline"
            className={`text-xs font-semibold ${getStageBadgeClass(stage)}`}
          >
            {stage}
          </Badge>
          <span className="text-xs font-medium text-zinc-500">
            {count}
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          {formatCurrency(totalAmount)}
        </p>
      </div>

      {/* Cards area */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {opportunities.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-xs text-zinc-400">No deals</p>
          </div>
        ) : (
          opportunities.map((opp) => (
            <DealCard
              key={opp._id}
              opportunity={opp}
              onMoveStage={onMoveStage}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Main Kanban Board
// ============================================================================

export default function KanbanBoard() {
  const [allOpportunities, setAllOpportunities] = useState<KanbanOpportunity[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [ownerFilter, setOwnerFilter] = useState("");
  const [forecastFilter, setForecastFilter] = useState("");
  const [ownerInput, setOwnerInput] = useState("");

  // Loss reason dialog
  const [lossReasonDialogOpen, setLossReasonDialogOpen] = useState(false);
  const [pendingLostMoveId, setPendingLostMoveId] = useState<string | null>(
    null
  );
  const [stageUpdating, setStageUpdating] = useState(false);

  // Debounced owner filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setOwnerFilter(ownerInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [ownerInput]);

  const fetchOpportunities = useCallback(() => {
    fetch("/api/opportunities?limit=1000")
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error("Failed to fetch opportunities");
      })
      .then((json: KanbanAllResponse) => {
        setAllOpportunities(json.opportunities);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "An unexpected error occurred");
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  // Apply filters
  const filteredOpportunities = allOpportunities.filter((opp) => {
    if (ownerFilter && !opp.owner.toLowerCase().includes(ownerFilter.toLowerCase())) {
      return false;
    }
    if (forecastFilter && opp.forecastCategory !== forecastFilter) {
      return false;
    }
    return true;
  });

  // Group by stage
  const columnData = KANBAN_STAGES.map((stage) => ({
    stage,
    opportunities: filteredOpportunities.filter((opp) => opp.stage === stage),
  }));

  // Handle stage move
  async function handleMoveStage(
    oppId: string,
    targetStage: Stage,
    lossReason?: string
  ) {
    // If moving to Closed Lost and no reason provided, open dialog
    if (targetStage === "Closed Lost" && !lossReason) {
      setPendingLostMoveId(oppId);
      setLossReasonDialogOpen(true);
      return;
    }

    setStageUpdating(true);
    try {
      const opp = allOpportunities.find((o) => o._id === oppId);
      const body: Record<string, unknown> = {
        stage: targetStage,
        changedBy: opp?.owner || "User",
      };
      if (lossReason) {
        body.lossReason = lossReason;
      }

      const res = await fetch(`/api/opportunities/${oppId}/stage`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errData = await res.json();
        const errMsg = errData.unmetCriteria
          ? `Exit criteria not met: ${(errData.unmetCriteria as string[]).join(", ")}`
          : errData.error || "Failed to update stage";
        alert(errMsg);
        return;
      }

      const updatedOpp = await res.json();

      // Update local state
      setAllOpportunities((prev) =>
        prev.map((o) =>
          o._id === oppId
            ? {
                ...o,
                stage: updatedOpp.stage,
                probability: updatedOpp.probability,
                lossReason: updatedOpp.lossReason,
              }
            : o
        )
      );
    } catch {
      alert("Network error. Please try again.");
    } finally {
      setStageUpdating(false);
      setLossReasonDialogOpen(false);
      setPendingLostMoveId(null);
    }
  }

  function handleLossReasonConfirm(reason: string) {
    if (pendingLostMoveId) {
      handleMoveStage(pendingLostMoveId, "Closed Lost", reason);
    }
  }

  const hasFilters = ownerFilter || forecastFilter;

  // Loading state
  if (loading) {
    return (
      <div className="flex gap-3 overflow-x-auto pb-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="w-[260px] shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 p-3"
          >
            <Skeleton className="mb-2 h-6 w-full" />
            <Skeleton className="mb-4 h-4 w-20" />
            <div className="space-y-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-300 bg-red-50 px-6 py-16 text-center">
        <AlertTriangle className="h-12 w-12 text-red-400" />
        <h3 className="mt-4 text-lg font-semibold text-red-900">
          Failed to load opportunities
        </h3>
        <p className="mt-2 max-w-md text-sm text-red-600">{error}</p>
        <Button
          className="mt-6"
          variant="outline"
          onClick={fetchOpportunities}
        >
          Retry
        </Button>
      </div>
    );
  }

  // Empty state (no opportunities at all)
  if (allOpportunities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Target className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No opportunities yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Create your first opportunity to see it on the Kanban board.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="w-[180px]">
          <Input
            value={ownerInput}
            onChange={(e) => setOwnerInput(e.target.value)}
            placeholder="Filter by owner"
            className="h-10"
          />
        </div>
        <Select
          value={forecastFilter}
          onChange={(e) => setForecastFilter(e.target.value)}
          options={FORECAST_CATEGORIES.map((fc) => ({
            value: fc,
            label: fc,
          }))}
          placeholder="All Forecast"
          className="w-[160px]"
        />
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setOwnerInput("");
              setOwnerFilter("");
              setForecastFilter("");
            }}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Filtered empty state */}
      {hasFilters && filteredOpportunities.length === 0 && (
        <div className="mb-4 rounded-md bg-amber-50 p-3 text-center text-sm text-amber-700">
          No opportunities match your current filters.
        </div>
      )}

      {/* Kanban columns */}
      <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: "400px" }}>
        {columnData.map(({ stage, opportunities: opps }) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            opportunities={opps}
            onMoveStage={(id, targetStage) =>
              handleMoveStage(id, targetStage)
            }
          />
        ))}
      </div>

      {/* Loss Reason Dialog */}
      <LossReasonDialog
        open={lossReasonDialogOpen}
        onOpenChange={setLossReasonDialogOpen}
        onConfirm={handleLossReasonConfirm}
        loading={stageUpdating}
      />
    </div>
  );
}
