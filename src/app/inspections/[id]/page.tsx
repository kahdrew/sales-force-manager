"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldAlert,
  Pencil,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Calendar,
  User,
  Target,
  ListChecks,
} from "lucide-react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import InspectionFormDialog, {
  type InspectionLike,
  type MeddpiccGapsData,
  type CotmAlignmentData,
} from "@/components/inspections/InspectionFormDialog";
import DeleteInspectionDialog from "@/components/inspections/DeleteInspectionDialog";
import { getRiskBadgeClass } from "@/components/inspections/inspection-utils";

interface PopulatedOpportunity {
  _id: string;
  name: string;
  stage?: string;
  amount?: number;
}

interface InspectionActionItem {
  action: string;
  owner: string;
  dueDate?: string;
}

interface InspectionDetail {
  _id: string;
  opportunityId?: PopulatedOpportunity | null;
  inspectionDate: string;
  inspector: string;
  riskLevel: "low" | "medium" | "high";
  riskFactors: string;
  coachingNotes: string;
  meddpiccGaps: MeddpiccGapsData;
  cotmAlignment: CotmAlignmentData;
  actionItems: InspectionActionItem[];
  createdAt: string;
  updatedAt: string;
}

interface InspectionDetailResponse {
  inspection: InspectionDetail;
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

const COTM_LABELS: { key: keyof CotmAlignmentData; label: string }[] = [
  { key: "pboArticulated", label: "PBO articulated" },
  { key: "ncArticulated", label: "NC articulated" },
  { key: "beforeAfterDocumented", label: "Before/After documented" },
  { key: "requiredCapabilitiesMapped", label: "Required capabilities mapped" },
];

function formatLongDate(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatShortDate(dateStr?: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

export default function InspectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<InspectionDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchInspection = useCallback(() => {
    fetch(`/api/inspections/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Inspection not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load inspection");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: InspectionDetailResponse) => {
        if (json) {
          setData(json);
          setError("");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Network error. Please try again.");
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchInspection();
  }, [fetchInspection, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <ShieldAlert className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Inspection not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The inspection you&apos;re looking for doesn&apos;t exist or
          couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/inspections")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Inspections
        </Button>
      </div>
    );
  }

  const { inspection } = data;
  const meddpiccCovered = MEDDPICC_LABELS.filter(
    (m) => inspection.meddpiccGaps[m.key]
  ).length;
  const cotmCovered = COTM_LABELS.filter(
    (c) => inspection.cotmAlignment[c.key]
  ).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Inspections", href: "/inspections" },
            ...(inspection.opportunityId
              ? [{ label: inspection.opportunityId.name, href: `/opportunities/${inspection.opportunityId._id}` }]
              : []),
            { label: `Inspection on ${formatLongDate(inspection.inspectionDate)}` },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Inspection on {formatLongDate(inspection.inspectionDate)}
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className={getRiskBadgeClass(inspection.riskLevel)}
              >
                {inspection.riskLevel.charAt(0).toUpperCase() +
                  inspection.riskLevel.slice(1)}{" "}
                Risk
              </Badge>
              <span className="text-sm text-zinc-500">
                <User className="mr-1 inline h-4 w-4" />
                {inspection.inspector}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowEditDialog(true)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Inspection Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Inspection Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Calendar className="mr-1 inline h-4 w-4" />
                    Date
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {formatLongDate(inspection.inspectionDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <User className="mr-1 inline h-4 w-4" />
                    Inspector
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {inspection.inspector}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Target className="mr-1 inline h-4 w-4" />
                    Opportunity
                  </dt>
                  <dd className="mt-1 text-sm">
                    {inspection.opportunityId ? (
                      <Link
                        href={`/opportunities/${inspection.opportunityId._id}`}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {inspection.opportunityId.name}
                      </Link>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Risk Level
                  </dt>
                  <dd className="mt-1">
                    <Badge
                      variant="outline"
                      className={getRiskBadgeClass(inspection.riskLevel)}
                    >
                      {inspection.riskLevel.charAt(0).toUpperCase() +
                        inspection.riskLevel.slice(1)}
                    </Badge>
                  </dd>
                </div>
                {inspection.riskFactors && (
                  <div className="col-span-2">
                    <dt className="text-sm font-medium text-zinc-500">
                      Risk Factors
                    </dt>
                    <dd className="mt-1 text-sm text-zinc-900 whitespace-pre-wrap">
                      {inspection.riskFactors}
                    </dd>
                  </div>
                )}
                {inspection.coachingNotes && (
                  <div className="col-span-2">
                    <dt className="text-sm font-medium text-zinc-500">
                      Coaching Notes
                    </dt>
                    <dd className="mt-1 text-sm text-zinc-900 whitespace-pre-wrap">
                      {inspection.coachingNotes}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* MEDDPICC Gaps */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                MEDDPICC Gap Analysis
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {meddpiccCovered} / {MEDDPICC_LABELS.length} covered
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MEDDPICC_LABELS.map(({ key, label }) => {
                  const ok = inspection.meddpiccGaps[key];
                  return (
                    <li
                      key={key}
                      className="flex items-center gap-2 text-sm"
                    >
                      {ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-zinc-300" />
                      )}
                      <span
                        className={ok ? "text-zinc-900" : "text-zinc-500"}
                      >
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          {/* CoTM Alignment */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Command of the Message Alignment
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {cotmCovered} / {COTM_LABELS.length} covered
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {COTM_LABELS.map(({ key, label }) => {
                  const ok = inspection.cotmAlignment[key];
                  return (
                    <li
                      key={key}
                      className="flex items-center gap-2 text-sm"
                    >
                      {ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-zinc-300" />
                      )}
                      <span
                        className={ok ? "text-zinc-900" : "text-zinc-500"}
                      >
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <ListChecks className="mr-2 inline h-5 w-5" />
                Action Items ({inspection.actionItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {inspection.actionItems.length === 0 ? (
                <p className="text-sm text-zinc-500 italic">
                  No action items
                </p>
              ) : (
                <ul className="space-y-3">
                  {inspection.actionItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-lg border border-zinc-200 bg-white p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-zinc-900">
                          {item.action}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                          {item.owner && (
                            <span>Owner: {item.owner}</span>
                          )}
                          {item.dueDate && (
                            <span>Due: {formatShortDate(item.dueDate)}</span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Risk Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Level</span>
                <Badge
                  variant="outline"
                  className={getRiskBadgeClass(inspection.riskLevel)}
                >
                  {inspection.riskLevel.charAt(0).toUpperCase() +
                    inspection.riskLevel.slice(1)}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">MEDDPICC coverage</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {meddpiccCovered} / {MEDDPICC_LABELS.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">CoTM alignment</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {cotmCovered} / {COTM_LABELS.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Action items</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {inspection.actionItems.length}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Created</span>
                <span className="text-sm text-zinc-900">
                  {formatShortDate(inspection.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Updated</span>
                <span className="text-sm text-zinc-900">
                  {formatShortDate(inspection.updatedAt)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Dialog */}
      <InspectionFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        inspection={inspection as InspectionLike}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteInspectionDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        inspectionId={inspection._id}
        inspectionDate={formatLongDate(inspection.inspectionDate)}
        onSuccess={() => router.push("/inspections")}
      />
    </div>
  );
}
