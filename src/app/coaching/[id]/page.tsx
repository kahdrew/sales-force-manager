"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  GraduationCap,
  Pencil,
  Trash2,
  ArrowLeft,
  Target,
  TrendingUp,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Zap,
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
import CoachingFormDialog, {
  type CoachingSessionLike,
} from "@/components/coaching/CoachingFormDialog";
import DeleteCoachingDialog from "@/components/coaching/DeleteCoachingDialog";

// ============================================================================
// Types
// ============================================================================

interface PopulatedOpportunity {
  _id: string;
  name: string;
  stage?: string;
  amount?: number;
}

interface CoachingActionDetail {
  action: string;
  skillArea: string;
  followUpDate: string;
}

interface CoachingSessionDetail {
  _id: string;
  repName: string;
  managerName: string;
  date: string;
  type: string;
  opportunityId?: PopulatedOpportunity | null;
  gapsIdentified: {
    meddpicc: string[];
    messaging: string[];
  };
  coachingActions: CoachingActionDetail[];
  meddpiccScore: number;
  cotmAlignmentScore: number;
  nextBestAction: string;
  createdAt: string;
  updatedAt: string;
}

interface CoachingSessionDetailResponse {
  session: CoachingSessionDetail;
}

// ============================================================================
// Constants
// ============================================================================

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

function formatShortDate(dateStr?: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (score >= 50) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-red-700 bg-red-50 border-red-200";
}

// ============================================================================
// Component
// ============================================================================

export default function CoachingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<CoachingSessionDetailResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchSession = useCallback(() => {
    fetch(`/api/coaching/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Coaching session not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load coaching session");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: CoachingSessionDetailResponse) => {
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
    fetchSession();
  }, [fetchSession, refreshKey]);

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
        <GraduationCap className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Session not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The coaching session you&apos;re looking for doesn&apos;t exist or
          couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/coaching")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Coaching
        </Button>
      </div>
    );
  }

  const { session: s } = data;
  const totalGaps =
    (s.gapsIdentified?.meddpicc?.length || 0) +
    (s.gapsIdentified?.messaging?.length || 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Coaching", href: "/coaching" },
            ...(s.opportunityId
              ? [{ label: s.opportunityId.name, href: `/opportunities/${s.opportunityId._id}` }]
              : []),
            { label: SESSION_TYPE_LABELS[s.type] || s.type },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                {SESSION_TYPE_LABELS[s.type] || s.type}
              </h1>
              <Badge
                variant="outline"
                className={getTypeBadgeClass(s.type)}
              >
                {SESSION_TYPE_LABELS[s.type] || s.type}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {s.repName} with {s.managerName} ·{" "}
              {formatShortDate(s.date)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowEditDialog(true)}
            >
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

      {/* Next Best Action — prominently displayed */}
      {s.nextBestAction && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardContent className="flex items-start gap-3 py-4">
            <Zap className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900">
                Next Best Action
              </h3>
              <p className="mt-1 text-sm text-blue-800 whitespace-pre-wrap">
                {s.nextBestAction}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Session Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Session Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-sm font-medium text-zinc-500">Rep</dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {s.repName}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Manager
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {s.managerName}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">Date</dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {formatShortDate(s.date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">Type</dt>
                  <dd className="mt-1">
                    <Badge
                      variant="outline"
                      className={getTypeBadgeClass(s.type)}
                    >
                      {SESSION_TYPE_LABELS[s.type] || s.type}
                    </Badge>
                  </dd>
                </div>
                {s.opportunityId && (
                  <div className="col-span-2">
                    <dt className="text-sm font-medium text-zinc-500">
                      <Target className="mr-1 inline h-4 w-4" />
                      Opportunity Reviewed
                    </dt>
                    <dd className="mt-1 text-sm">
                      <Link
                        href={`/opportunities/${s.opportunityId._id}`}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {s.opportunityId.name}
                      </Link>
                      {s.opportunityId.stage && (
                        <span className="ml-2 text-xs text-zinc-500">
                          ({s.opportunityId.stage})
                        </span>
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* Gaps Identified */}
          {totalGaps > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  <AlertTriangle className="mr-2 inline h-5 w-5" />
                  Gaps Identified
                  <span className="ml-2 text-sm font-normal text-zinc-500">
                    ({totalGaps})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {s.gapsIdentified.meddpicc.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-zinc-600 mb-2">
                      MEDDPICC Gaps
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {s.gapsIdentified.meddpicc.map((gap, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-amber-50 text-amber-700 border-amber-200"
                        >
                          {gap}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {s.gapsIdentified.messaging.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-zinc-600 mb-2">
                      Messaging Gaps
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {s.gapsIdentified.messaging.map((gap, i) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-blue-50 text-blue-700 border-blue-200"
                        >
                          {gap}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Coaching Actions */}
          {s.coachingActions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  <CheckCircle2 className="mr-2 inline h-5 w-5" />
                  Coaching Actions
                  <span className="ml-2 text-sm font-normal text-zinc-500">
                    ({s.coachingActions.length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {s.coachingActions.map((action, i) => (
                    <div
                      key={i}
                      className="rounded-md border border-zinc-100 bg-zinc-50 p-3"
                    >
                      <p className="text-sm font-medium text-zinc-900">
                        {action.action}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
                        {action.skillArea && (
                          <span className="inline-flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {action.skillArea}
                          </span>
                        )}
                        {action.followUpDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatShortDate(action.followUpDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Scores */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <TrendingUp className="mr-2 inline h-5 w-5" />
                Scores
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-zinc-500">
                    MEDDPICC Score
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-sm font-semibold ${getScoreColor(s.meddpiccScore)}`}
                  >
                    {s.meddpiccScore}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-200">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      s.meddpiccScore >= 80
                        ? "bg-emerald-500"
                        : s.meddpiccScore >= 50
                          ? "bg-amber-500"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${s.meddpiccScore}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-zinc-500">
                    CoTM Alignment
                  </span>
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-sm font-semibold ${getScoreColor(s.cotmAlignmentScore)}`}
                  >
                    {s.cotmAlignmentScore}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-200">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      s.cotmAlignmentScore >= 80
                        ? "bg-emerald-500"
                        : s.cotmAlignmentScore >= 50
                          ? "bg-amber-500"
                          : "bg-red-500"
                    }`}
                    style={{ width: `${s.cotmAlignmentScore}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Type</span>
                <Badge
                  variant="outline"
                  className={getTypeBadgeClass(s.type)}
                >
                  {SESSION_TYPE_LABELS[s.type] || s.type}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Gaps</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {totalGaps}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Actions</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {s.coachingActions.length}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Created</span>
                <span className="text-sm text-zinc-900">
                  {formatShortDate(s.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Updated</span>
                <span className="text-sm text-zinc-900">
                  {formatShortDate(s.updatedAt)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Dialog */}
      <CoachingFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        session={s as CoachingSessionLike}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteCoachingDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        sessionId={s._id}
        repName={s.repName}
        sessionType={s.type}
        onSuccess={() => router.push("/coaching")}
      />
    </div>
  );
}
