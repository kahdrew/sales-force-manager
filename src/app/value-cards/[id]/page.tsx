"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CreditCard,
  Pencil,
  Trash2,
  ArrowLeft,
  Target,
  Shield,
  TrendingUp,
  TrendingDown,
  Award,
  HelpCircle,
  Swords,
  AlertTriangle,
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
import ValueCardFormDialog, {
  type ValueCardLike,
} from "@/components/value-cards/ValueCardFormDialog";
import DeleteValueCardDialog from "@/components/value-cards/DeleteValueCardDialog";

// ============================================================================
// Types
// ============================================================================

interface ProblemEntry {
  problem: string;
  persona: string;
  industry: string;
}

interface CapabilityEntry {
  capability: string;
  differentiationLevel: string;
}

interface PboEntry {
  outcome: string;
  quantifiedExample: string;
}

interface NcEntry {
  consequence: string;
  costOfInaction: string;
}

interface ProofPointEntry {
  customer: string;
  metric: string;
  result: string;
}

interface DifferentiatorEntry {
  us: string;
  competitor: string;
  gap: string;
}

interface ValueCardDetail {
  _id: string;
  solutionName: string;
  elevatorPitch: string;
  problemsWeSolve: ProblemEntry[];
  requiredCapabilities: CapabilityEntry[];
  pbos: PboEntry[];
  ncs: NcEntry[];
  proofPoints: ProofPointEntry[];
  trapSettingQuestions: string[];
  competitiveDifferentiators: DifferentiatorEntry[];
  createdAt: string;
  updatedAt: string;
}

interface ValueCardDetailResponse {
  valueCard: ValueCardDetail;
}

// ============================================================================
// Helpers
// ============================================================================

function getDiffBadgeClass(level: string) {
  switch (level) {
    case "Unique":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Advantage":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "Parity":
      return "bg-zinc-100 text-zinc-600 border-zinc-200";
    default:
      return "";
  }
}

function formatShortDate(dateStr?: string) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
}

// ============================================================================
// Component
// ============================================================================

export default function ValueCardDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<ValueCardDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchCard = useCallback(() => {
    fetch(`/api/value-cards/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Value card not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load value card");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: ValueCardDetailResponse) => {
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
    fetchCard();
  }, [fetchCard, refreshKey]);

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
        <CreditCard className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Value card not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The value card you&apos;re looking for doesn&apos;t exist or
          couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/value-cards")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Value Cards
        </Button>
      </div>
    );
  }

  const { valueCard: vc } = data;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/value-cards"
          className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Value Cards
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {vc.solutionName}
            </h1>
            {vc.elevatorPitch && (
              <p className="mt-2 max-w-2xl text-sm text-zinc-600">
                {vc.elevatorPitch}
              </p>
            )}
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

      <div className="space-y-6">
        {/* Problems We Solve */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              <AlertTriangle className="mr-2 inline h-5 w-5" />
              Problems We Solve
              {vc.problemsWeSolve.length > 0 && (
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  ({vc.problemsWeSolve.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vc.problemsWeSolve.length === 0 ? (
              <p className="text-sm text-zinc-400">No problems defined.</p>
            ) : (
              <div className="space-y-3">
                {vc.problemsWeSolve.map((p, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-zinc-100 bg-zinc-50 p-3"
                  >
                    <p className="text-sm font-medium text-zinc-900">
                      {p.problem}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {[p.persona, p.industry]
                        .filter(Boolean)
                        .join(" · ") || ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Required Capabilities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              <Target className="mr-2 inline h-5 w-5" />
              Required Capabilities
              {vc.requiredCapabilities.length > 0 && (
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  ({vc.requiredCapabilities.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vc.requiredCapabilities.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No capabilities defined.
              </p>
            ) : (
              <div className="space-y-2">
                {vc.requiredCapabilities.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-md border border-zinc-100 bg-zinc-50 px-3 py-2"
                  >
                    <span className="text-sm text-zinc-900">
                      {c.capability}
                    </span>
                    <Badge
                      variant="outline"
                      className={getDiffBadgeClass(c.differentiationLevel)}
                    >
                      {c.differentiationLevel}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* PBOs and NCs side by side */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Positive Business Outcomes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <TrendingUp className="mr-2 inline h-5 w-5" />
                Positive Business Outcomes
                {vc.pbos.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-zinc-500">
                    ({vc.pbos.length})
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {vc.pbos.length === 0 ? (
                <p className="text-sm text-zinc-400">No PBOs defined.</p>
              ) : (
                <div className="space-y-3">
                  {vc.pbos.map((p, i) => (
                    <div
                      key={i}
                      className="rounded-md border border-emerald-100 bg-emerald-50 p-3"
                    >
                      <p className="text-sm font-medium text-emerald-900">
                        {p.outcome}
                      </p>
                      {p.quantifiedExample && (
                        <p className="mt-1 text-xs text-emerald-700">
                          📊 {p.quantifiedExample}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Negative Consequences */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                <TrendingDown className="mr-2 inline h-5 w-5" />
                Negative Consequences
                {vc.ncs.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-zinc-500">
                    ({vc.ncs.length})
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {vc.ncs.length === 0 ? (
                <p className="text-sm text-zinc-400">No NCs defined.</p>
              ) : (
                <div className="space-y-3">
                  {vc.ncs.map((n, i) => (
                    <div
                      key={i}
                      className="rounded-md border border-red-100 bg-red-50 p-3"
                    >
                      <p className="text-sm font-medium text-red-900">
                        {n.consequence}
                      </p>
                      {n.costOfInaction && (
                        <p className="mt-1 text-xs text-red-700">
                          💰 Cost of Inaction: {n.costOfInaction}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Proof Points */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              <Award className="mr-2 inline h-5 w-5" />
              Proof Points
              {vc.proofPoints.length > 0 && (
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  ({vc.proofPoints.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vc.proofPoints.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No proof points defined.
              </p>
            ) : (
              <div className="space-y-3">
                {vc.proofPoints.map((p, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-zinc-100 bg-zinc-50 p-3"
                  >
                    <p className="text-sm font-medium text-zinc-900">
                      {p.customer}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {p.metric} → <strong>{p.result}</strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trap Setting Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              <HelpCircle className="mr-2 inline h-5 w-5" />
              Trap Setting Questions
              {vc.trapSettingQuestions.length > 0 && (
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  ({vc.trapSettingQuestions.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vc.trapSettingQuestions.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No questions defined.
              </p>
            ) : (
              <ol className="list-decimal space-y-2 pl-5">
                {vc.trapSettingQuestions.map((q, i) => (
                  <li key={i} className="text-sm text-zinc-900">
                    {q}
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        {/* Competitive Differentiators */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              <Swords className="mr-2 inline h-5 w-5" />
              Competitive Differentiators
              {vc.competitiveDifferentiators.length > 0 && (
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  ({vc.competitiveDifferentiators.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vc.competitiveDifferentiators.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No differentiators defined.
              </p>
            ) : (
              <div className="overflow-hidden rounded-md border border-zinc-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-zinc-50">
                      <th className="px-4 py-2 text-left font-medium text-zinc-600">
                        Us
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-zinc-600">
                        Competitor
                      </th>
                      <th className="px-4 py-2 text-left font-medium text-zinc-600">
                        Gap
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vc.competitiveDifferentiators.map((d, i) => (
                      <tr
                        key={i}
                        className="border-t border-zinc-100"
                      >
                        <td className="px-4 py-2 text-zinc-900">
                          {d.us}
                        </td>
                        <td className="px-4 py-2 text-zinc-900">
                          {d.competitor}
                        </td>
                        <td className="px-4 py-2 text-zinc-900">
                          {d.gap}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              <Shield className="mr-2 inline h-5 w-5" />
              Info
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-zinc-500">Created</span>
                <p className="text-sm text-zinc-900">
                  {formatShortDate(vc.createdAt)}
                </p>
              </div>
              <div>
                <span className="text-sm text-zinc-500">Updated</span>
                <p className="text-sm text-zinc-900">
                  {formatShortDate(vc.updatedAt)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <ValueCardFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        card={vc as ValueCardLike}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteValueCardDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        cardId={vc._id}
        solutionName={vc.solutionName}
        onSuccess={() => router.push("/value-cards")}
      />
    </div>
  );
}
