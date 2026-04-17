"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Trophy,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Target,
  BookOpen,
  Shield,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import WinLossFormDialog, {
  type WinLossLike,
} from "@/components/win-loss/WinLossFormDialog";
import DeleteWinLossDialog from "@/components/win-loss/DeleteWinLossDialog";

interface PopulatedOpportunity {
  _id: string;
  name: string;
  stage?: string;
  amount?: number;
}

interface WinLossDetail {
  _id: string;
  opportunityId?: PopulatedOpportunity | null;
  outcome: string;
  primaryReason: string;
  competitor: string;
  meddpiccGapsAtLoss: string[];
  cotmRetrospective: {
    attachedToBiggestProblem: boolean;
    pbosQuantified: boolean;
    ncsArticulated: boolean;
    championSoldInternally: boolean;
  };
  lessonsLearned: string;
  createdAt: string;
  updatedAt: string;
}

interface WinLossDetailResponse {
  record: WinLossDetail;
}

const COTM_LABELS: {
  key: keyof WinLossDetail["cotmRetrospective"];
  label: string;
}[] = [
  { key: "attachedToBiggestProblem", label: "Attached to biggest problem" },
  { key: "pbosQuantified", label: "PBOs quantified" },
  { key: "ncsArticulated", label: "NCs articulated" },
  { key: "championSoldInternally", label: "Champion sold internally" },
];

function formatShortDate(dateStr?: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

function getOutcomeBadgeClass(outcome: string) {
  switch (outcome) {
    case "won":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "lost":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "";
  }
}

export default function WinLossDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<WinLossDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchRecord = useCallback(() => {
    fetch(`/api/win-loss/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Win/loss record not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load record");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: WinLossDetailResponse) => {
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
    fetchRecord();
  }, [fetchRecord, refreshKey]);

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
        <Trophy className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Record not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The win/loss record you&apos;re looking for doesn&apos;t exist or
          couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/win-loss")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Win/Loss
        </Button>
      </div>
    );
  }

  const { record } = data;
  const cotmCovered = COTM_LABELS.filter(
    (c) => record.cotmRetrospective[c.key]
  ).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Win/Loss", href: "/win-loss" },
            ...(record.opportunityId
              ? [{ label: record.opportunityId.name, href: `/opportunities/${record.opportunityId._id}` }]
              : []),
            { label: `${record.outcome === "won" ? "Win" : "Loss"} Analysis` },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {record.outcome === "won" ? "Win" : "Loss"} Analysis
              {record.opportunityId
                ? ` — ${record.opportunityId.name}`
                : ""}
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className={getOutcomeBadgeClass(record.outcome)}
              >
                {record.outcome === "won" ? "Won" : "Lost"}
              </Badge>
              <span className="text-sm text-zinc-500">
                {formatShortDate(record.createdAt)}
              </span>
            </div>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    <Target className="mr-1 inline h-4 w-4" />
                    Opportunity
                  </dt>
                  <dd className="mt-1 text-sm">
                    {record.opportunityId ? (
                      <Link
                        href={`/opportunities/${record.opportunityId._id}`}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {record.opportunityId.name}
                      </Link>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500">
                    Outcome
                  </dt>
                  <dd className="mt-1">
                    <Badge
                      variant="outline"
                      className={getOutcomeBadgeClass(record.outcome)}
                    >
                      {record.outcome === "won" ? "Won" : "Lost"}
                    </Badge>
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-sm font-medium text-zinc-500">
                    Primary Reason
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900">
                    {record.primaryReason}
                  </dd>
                </div>
                {record.competitor && (
                  <div className="col-span-2">
                    <dt className="text-sm font-medium text-zinc-500">
                      Competitor
                    </dt>
                    <dd className="mt-1 text-sm text-zinc-900">
                      {record.competitor}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* CoTM Retrospective */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <Shield className="mr-2 inline h-5 w-5" />
                Command of the Message Retrospective
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {cotmCovered} / {COTM_LABELS.length} met
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {COTM_LABELS.map(({ key, label }) => {
                  const ok = record.cotmRetrospective[key];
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

          {/* MEDDPICC Gaps */}
          {record.meddpiccGapsAtLoss.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  MEDDPICC Gaps at{" "}
                  {record.outcome === "won" ? "Close" : "Loss"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {record.meddpiccGapsAtLoss.map((gap) => (
                    <Badge
                      key={gap}
                      variant="outline"
                      className="bg-amber-50 text-amber-700 border-amber-200"
                    >
                      {gap}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Lessons Learned */}
          {record.lessonsLearned && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  <BookOpen className="mr-2 inline h-5 w-5" />
                  Lessons Learned
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-900 whitespace-pre-wrap">
                  {record.lessonsLearned}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Outcome</span>
                <Badge
                  variant="outline"
                  className={getOutcomeBadgeClass(record.outcome)}
                >
                  {record.outcome === "won" ? "Won" : "Lost"}
                </Badge>
              </div>
              {record.competitor && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-500">Competitor</span>
                  <span className="text-sm font-semibold text-zinc-900">
                    {record.competitor}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">CoTM coverage</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {cotmCovered} / {COTM_LABELS.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">MEDDPICC gaps</span>
                <span className="text-sm font-semibold text-zinc-900">
                  {record.meddpiccGapsAtLoss.length}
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
                  {formatShortDate(record.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Updated</span>
                <span className="text-sm text-zinc-900">
                  {formatShortDate(record.updatedAt)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Dialog */}
      <WinLossFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        record={record as WinLossLike}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteWinLossDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        recordId={record._id}
        opportunityName={record.opportunityId?.name || "Unknown"}
        outcome={record.outcome}
        onSuccess={() => router.push("/win-loss")}
      />
    </div>
  );
}
