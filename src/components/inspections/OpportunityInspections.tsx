"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Plus,
  ListChecks,
  Calendar,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import InspectionFormDialog from "@/components/inspections/InspectionFormDialog";
import { getRiskBadgeClass, riskLabel } from "./inspection-utils";
import type { MeddpiccGapsData, CotmAlignmentData } from "@/components/inspections/InspectionFormDialog";

interface InspectionActionItem {
  action: string;
  owner: string;
  dueDate?: string;
}

interface OpportunityInspectionRow {
  _id: string;
  inspectionDate: string;
  inspector: string;
  riskLevel: "low" | "medium" | "high";
  riskFactors?: string;
  meddpiccGaps?: MeddpiccGapsData;
  cotmAlignment?: CotmAlignmentData;
  actionItems?: InspectionActionItem[];
}

const MEDDPICC_LABELS: { key: keyof MeddpiccGapsData; label: string }[] = [
  { key: "hasIdentifiedPain", label: "Identified pain" },
  { key: "painQuantified", label: "Pain quantified" },
  { key: "championConfirmed", label: "Champion confirmed" },
  { key: "economicBuyerEngaged", label: "Economic buyer engaged" },
  { key: "decisionCriteriaSet", label: "Decision criteria set" },
  { key: "decisionProcessMapped", label: "Decision process mapped" },
  { key: "paperProcessUnderstood", label: "Paper process understood" },
  { key: "competitionIdentified", label: "Competition identified" },
  { key: "nextStepsConfirmed", label: "Next steps confirmed" },
  { key: "mutualActionPlanActive", label: "Mutual action plan active" },
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ---------- Inspection History Section ----------

interface OpportunityInspectionsProps {
  opportunityId: string;
  opportunityName: string;
}

export function OpportunityInspectionsSection({
  opportunityId,
  opportunityName,
}: OpportunityInspectionsProps) {
  const [inspections, setInspections] = useState<OpportunityInspectionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchInspections = useCallback(() => {
    fetch(`/api/inspections?opportunityId=${opportunityId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.inspections) setInspections(data.inspections);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [opportunityId]);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections, refreshKey]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-6">
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-lg">
            <ShieldAlert className="mr-2 inline h-5 w-5" />
            Deal Inspections ({inspections.length})
          </CardTitle>
          <Button size="sm" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            New Inspection
          </Button>
        </CardHeader>
        <CardContent>
          {inspections.length === 0 ? (
            <div className="py-8 text-center">
              <ShieldAlert className="mx-auto h-8 w-8 text-zinc-300" />
              <p className="mt-2 text-sm text-zinc-500">
                No inspections logged for this opportunity
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Conduct a deal inspection to track MEDDPICC gaps and risks.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {inspections.map((ins) => {
                const openActions =
                  ins.actionItems?.filter((ai) => !!ai.action).length || 0;
                const coveredGaps = ins.meddpiccGaps
                  ? MEDDPICC_LABELS.filter(
                      (m) =>
                        ins.meddpiccGaps && ins.meddpiccGaps[m.key] === true
                    ).length
                  : 0;
                return (
                  <li key={ins._id} className="py-3">
                    <Link
                      href={`/inspections/${ins._id}`}
                      className="block rounded px-2 py-2 -mx-2 hover:bg-zinc-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-zinc-900">
                              <Calendar className="mr-1 inline h-4 w-4 text-zinc-400" />
                              {formatDate(ins.inspectionDate)}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-xs ${getRiskBadgeClass(ins.riskLevel)}`}
                            >
                              {riskLabel(ins.riskLevel)} Risk
                            </Badge>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                            <span>
                              <User className="mr-1 inline h-3 w-3" />
                              {ins.inspector}
                            </span>
                            <span>
                              MEDDPICC: {coveredGaps} / {MEDDPICC_LABELS.length}
                            </span>
                            <span>
                              <ListChecks className="mr-1 inline h-3 w-3" />
                              {openActions} action
                              {openActions !== 1 ? "s" : ""}
                            </span>
                          </div>
                          {ins.riskFactors && (
                            <p className="mt-1 line-clamp-1 text-xs text-zinc-500">
                              {ins.riskFactors}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <InspectionFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        lockedOpportunityId={opportunityId}
        lockedOpportunityName={opportunityName}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />
    </>
  );
}

// ---------- Risk Summary ----------

interface RiskSummaryProps {
  opportunityId: string;
}

export function OpportunityRiskSummary({ opportunityId }: RiskSummaryProps) {
  const [latest, setLatest] = useState<OpportunityInspectionRow | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/inspections?opportunityId=${opportunityId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list: OpportunityInspectionRow[] = data?.inspections || [];
        if (list.length > 0) {
          setLatest(list[0]);
        }
        setTotal(list.length);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [opportunityId]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-6">
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!latest) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <ShieldCheck className="mr-2 inline h-5 w-5" />
            Risk Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-500">
            No inspection on file. Conduct a deal inspection to assess risk.
          </p>
        </CardContent>
      </Card>
    );
  }

  const keyGaps = latest.meddpiccGaps
    ? MEDDPICC_LABELS.filter(
        (m) =>
          latest.meddpiccGaps && latest.meddpiccGaps[m.key] === false
      )
        .slice(0, 3)
        .map((m) => m.label)
    : [];
  const openActions = latest.actionItems?.length || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <ShieldAlert className="mr-2 inline h-5 w-5" />
          Risk Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-500">Latest Risk</span>
          <Badge
            variant="outline"
            className={getRiskBadgeClass(latest.riskLevel)}
          >
            {riskLabel(latest.riskLevel)}
          </Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-500">Last inspected</span>
          <span className="text-sm text-zinc-900">
            {formatDate(latest.inspectionDate)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-500">Open action items</span>
          <span className="text-sm font-semibold text-zinc-900">
            {openActions}
          </span>
        </div>
        {keyGaps.length > 0 && (
          <div>
            <p className="mb-2 text-sm text-zinc-500">Key MEDDPICC gaps</p>
            <ul className="space-y-1">
              {keyGaps.map((g) => (
                <li
                  key={g}
                  className="flex items-center gap-2 text-sm text-amber-800"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="pt-2 text-xs text-zinc-400">
          {total} total inspection{total !== 1 ? "s" : ""} ·{" "}
          <Link
            href={`/inspections/${latest._id}`}
            className="text-blue-600 hover:underline"
          >
            View latest
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
