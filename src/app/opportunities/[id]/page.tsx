"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Target,
  Pencil,
  Trash2,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
  AlertCircle,
  Calendar,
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import OpportunityFormDialog from "@/components/opportunities/OpportunityFormDialog";
import DeleteOpportunityDialog from "@/components/opportunities/DeleteOpportunityDialog";
import LossReasonDialog from "@/components/opportunities/LossReasonDialog";
import MeddpiccTab from "@/components/opportunities/MeddpiccTab";
import CotmTab from "@/components/opportunities/CotmTab";
import ActivityTimeline from "@/components/ActivityTimeline";
import {
  OpportunityRiskSummary,
  OpportunityInspectionsSection,
} from "@/components/inspections/OpportunityInspections";
import ActionPlanTab from "@/components/opportunities/ActionPlanTab";
import {
  getStageBadgeClass,
  getForecastBadgeClass,
  getStageDotColor,
  getNextStage,
  getPreviousStage,
  PIPELINE_STAGES,
} from "@/components/opportunities/stage-utils";
import { formatCurrency } from "@/lib/utils";
import { STAGES } from "@/types";
import type { Stage, IStageHistoryEntry, IOpportunity, IContact } from "@/types";

type AccountPopulated = {
  _id: string;
  name: string;
  industry?: string;
  segment?: string;
  icpTier?: string;
  arr?: number;
};

type OpportunityWithPopulated = Omit<IOpportunity, "_id" | "accountId"> & {
  _id: string;
  accountId: AccountPopulated;
};

interface OpportunityDetailResponse {
  opportunity: OpportunityWithPopulated;
  contacts: (Omit<IContact, "_id"> & { _id: string })[];
}

/** Exit criteria labels per stage (matching the stage route's logic). */
const EXIT_CRITERIA: Partial<Record<Stage, { label: string; fieldPath: string }[]>> = {
  Prospect: [
    { label: "Opportunity must have a description", fieldPath: "description" },
  ],
  Discovery: [
    { label: "MEDDPICC Implicate Pain must be scored", fieldPath: "meddpicc.implicatePain.score" },
  ],
  Scoping: [
    { label: "MEDDPICC Decision Criteria must be scored", fieldPath: "meddpicc.decisionCriteria.score" },
  ],
  "Technical Validation": [
    { label: "MEDDPICC Metrics must be scored", fieldPath: "meddpicc.metrics.score" },
  ],
  "Business Case": [
    { label: "MEDDPICC Economic Buyer must be scored", fieldPath: "meddpicc.economicBuyer.score" },
  ],
  Negotiation: [
    { label: "MEDDPICC Paper Process must be scored", fieldPath: "meddpicc.paperProcess.score" },
  ],
};

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key) => {
    if (acc && typeof acc === "object") {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function checkExitCriteria(
  opportunity: OpportunityWithPopulated,
  stage: Stage
): { label: string; met: boolean }[] {
  const criteria = EXIT_CRITERIA[stage];
  if (!criteria) return [];

  return criteria.map((c) => {
    const value = getNestedValue(opportunity as unknown as Record<string, unknown>, c.fieldPath);
    let met = false;
    if (c.fieldPath === "description") {
      met = Boolean(value && typeof value === "string" && value.trim() !== "");
    } else {
      // Score fields - must be > 0
      met = typeof value === "number" && value > 0;
    }
    return { label: c.label, met };
  });
}

interface MeetingRowItem {
  _id: string;
  title: string;
  type: string;
  dateTime: string;
  duration: number;
  attendees: { _id: string; name: string }[];
}

function getMeetingTypeBadgeClass(type: string) {
  switch (type) {
    case "Discovery": return "bg-sky-100 text-sky-800 border-sky-200";
    case "Demo": return "bg-violet-100 text-violet-800 border-violet-200";
    case "POC Review": return "bg-amber-100 text-amber-800 border-amber-200";
    case "Business Case": return "bg-orange-100 text-orange-800 border-orange-200";
    case "Negotiation": return "bg-rose-100 text-rose-800 border-rose-200";
    case "QBR": return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Internal": return "bg-zinc-100 text-zinc-700 border-zinc-200";
    default: return "";
  }
}

function OpportunityMeetingsSection({ opportunityId }: { opportunityId: string }) {
  const [meetings, setMeetings] = useState<MeetingRowItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/meetings?opportunityId=${opportunityId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.meetings) setMeetings(data.meetings);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [opportunityId]);

  if (loading) {
    return <Card><CardContent className="py-6"><Skeleton className="h-20 w-full" /></CardContent></Card>;
  }

  if (meetings.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Calendar className="mx-auto h-8 w-8 text-zinc-300" />
          <p className="mt-2 text-sm text-zinc-500">No meetings linked to this opportunity</p>
          <p className="mt-1 text-xs text-zinc-400">Create a meeting and link it to this opportunity.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <Calendar className="mr-2 inline h-5 w-5" />
          Meetings ({meetings.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-zinc-100">
          {meetings.map((m) => (
            <li key={m._id} className="py-3">
              <Link href={`/meetings/${m._id}`} className="block hover:bg-zinc-50 -mx-2 px-2 py-1 rounded">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-zinc-900">{m.title}</span>
                    <Badge variant="outline" className={`text-xs ${getMeetingTypeBadgeClass(m.type)}`}>{m.type}</Badge>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {new Date(m.dateTime).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                {m.attendees.length > 0 && (
                  <p className="mt-1 text-xs text-zinc-500">
                    👥 {m.attendees.map((a) => a.name).join(", ")}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function OpportunityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<OpportunityDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLossReasonDialog, setShowLossReasonDialog] = useState(false);
  const [stageUpdating, setStageUpdating] = useState(false);
  const [stageError, setStageError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchOpportunity = useCallback(() => {
    fetch(`/api/opportunities/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) {
            setError("Opportunity not found");
          } else {
            res.json().then((errData) => {
              setError(errData.error || "Failed to load opportunity");
            });
          }
          setLoading(false);
          return;
        }
        return res.json();
      })
      .then((json?: OpportunityDetailResponse) => {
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
    fetchOpportunity();
  }, [fetchOpportunity, refreshKey]);

  async function handleStageChange(newStage: Stage, lossReason?: string) {
    setStageUpdating(true);
    setStageError("");

    try {
      const body: Record<string, unknown> = {
        stage: newStage,
        changedBy: data?.opportunity.owner || "User",
      };
      if (lossReason) {
        body.lossReason = lossReason;
      }

      const res = await fetch(`/api/opportunities/${id}/stage`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errData = await res.json();
        setStageError(
          errData.unmetCriteria
            ? `Exit criteria not met: ${(errData.unmetCriteria as string[]).join(", ")}`
            : errData.error || "Failed to update stage"
        );
        return;
      }

      setRefreshKey((k) => k + 1);
    } catch {
      setStageError("Network error. Please try again.");
    } finally {
      setStageUpdating(false);
      setShowLossReasonDialog(false);
    }
  }

  function handleAdvance() {
    if (!data) return;
    const nextStage = getNextStage(data.opportunity.stage as Stage);
    if (!nextStage) return;

    if (nextStage === "Closed Won") {
      handleStageChange("Closed Won");
    } else {
      handleStageChange(nextStage);
    }
  }

  function handleMoveBack() {
    if (!data) return;
    const prevStage = getPreviousStage(data.opportunity.stage as Stage);
    if (!prevStage) return;
    handleStageChange(prevStage);
  }

  function handleCloseLost() {
    setShowLossReasonDialog(true);
  }

  function handleLossReasonConfirm(reason: string) {
    handleStageChange("Closed Lost", reason);
  }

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
        <Target className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          {error || "Opportunity not found"}
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          The opportunity you&apos;re looking for doesn&apos;t exist or
          couldn&apos;t be loaded.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/opportunities")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Opportunities
        </Button>
      </div>
    );
  }

  const { opportunity, contacts } = data;
  const currentStage = opportunity.stage as Stage;
  const nextStage = getNextStage(currentStage);
  const prevStage = getPreviousStage(currentStage);
  const exitCriteria = checkExitCriteria(opportunity, currentStage);
  const allCriteriaMet = exitCriteria.every((c) => c.met);
  const isClosedWon = currentStage === "Closed Won";
  const isClosedLost = currentStage === "Closed Lost";
  const isClosed = isClosedWon || isClosedLost;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: "Opportunities", href: "/opportunities" },
            { label: opportunity.accountId.name, href: `/accounts/${opportunity.accountId._id}` },
            { label: opportunity.name },
          ]}
        />
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {opportunity.name}
            </h1>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant="outline"
                className={getStageBadgeClass(opportunity.stage)}
              >
                {opportunity.stage}
              </Badge>
              <Badge
                variant="outline"
                className={getForecastBadgeClass(opportunity.forecastCategory)}
              >
                {opportunity.forecastCategory}
              </Badge>
              <span className="text-sm text-zinc-500">
                {opportunity.probability}% probability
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

      {/* Win/Lost indicators */}
      {isClosedWon && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <Trophy className="h-8 w-8 text-emerald-600" />
          <div>
            <p className="font-semibold text-emerald-800">
              🎉 Deal Won!
            </p>
            <p className="text-sm text-emerald-700">
              This opportunity has been closed as won.
            </p>
          </div>
        </div>
      )}
      {isClosedLost && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <XCircle className="h-8 w-8 text-red-600" />
          <div>
            <p className="font-semibold text-red-800">Deal Lost</p>
            <p className="text-sm text-red-700">
              {opportunity.lossReason
                ? `Reason: ${opportunity.lossReason}`
                : "This opportunity has been closed as lost."}
            </p>
          </div>
        </div>
      )}

      <Tabs defaultValue="overview">
        <TabsList className="sticky top-0 z-10 mb-6 bg-zinc-100">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="meddpicc">MEDDPICC</TabsTrigger>
          <TabsTrigger value="cotm">CoTM</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="action-plan">Action Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="overflow-y-auto">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Stage Progression Controls */}
              {!isClosed && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Stage Progression</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Stage pipeline visualization */}
                    <div className="mb-4 flex items-center gap-1 overflow-x-auto pb-2">
                      {PIPELINE_STAGES.map((stage, idx) => {
                        const isActive = stage === currentStage;
                        const stageIdx = STAGES.indexOf(stage);
                        const currentIdx = STAGES.indexOf(currentStage);
                        const isPast = stageIdx < currentIdx;

                        return (
                          <React.Fragment key={stage}>
                            <div
                              className={`flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${
                                isActive
                                  ? "bg-zinc-900 text-white"
                                  : isPast
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-zinc-100 text-zinc-500"
                              }`}
                            >
                              {stage}
                            </div>
                            {idx < PIPELINE_STAGES.length - 1 && (
                              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-300" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Exit criteria checklist */}
                    {exitCriteria.length > 0 && (
                      <div className="mb-4">
                        <h4 className="mb-2 text-sm font-medium text-zinc-700">
                          Exit Criteria for {currentStage}
                        </h4>
                        <ul className="space-y-1.5">
                          {exitCriteria.map((c) => (
                            <li
                              key={c.label}
                              className="flex items-center gap-2 text-sm"
                            >
                              {c.met ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-amber-500" />
                              )}
                              <span
                                className={
                                  c.met ? "text-zinc-600" : "text-amber-700"
                                }
                              >
                                {c.label}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {stageError && (
                      <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600" role="alert">
                        {stageError}
                      </div>
                    )}

                    {/* Stage buttons */}
                    <div className="flex items-center gap-2">
                      {prevStage && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleMoveBack}
                          disabled={stageUpdating}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Back to {prevStage}
                        </Button>
                      )}
                      {nextStage && nextStage !== "Closed Won" && (
                        <Button
                          size="sm"
                          onClick={handleAdvance}
                          disabled={stageUpdating || (!allCriteriaMet && exitCriteria.length > 0)}
                        >
                          Advance to {nextStage}
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      )}
                      {nextStage === "Closed Won" && (
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700"
                          onClick={handleAdvance}
                          disabled={stageUpdating || (!allCriteriaMet && exitCriteria.length > 0)}
                        >
                          <Trophy className="h-4 w-4" />
                          Close Won
                        </Button>
                      )}
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleCloseLost}
                        disabled={stageUpdating}
                      >
                        <XCircle className="h-4 w-4" />
                        Close Lost
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Reopen for closed deals */}
              {isClosed && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Reopen Deal</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-3 text-sm text-zinc-500">
                      This deal is currently {isClosedWon ? "Closed Won" : "Closed Lost"}.
                      You can reopen it to an active stage.
                    </p>
                    {stageError && (
                      <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600" role="alert">
                        {stageError}
                      </div>
                    )}
                    <div className="flex gap-2">
                      {PIPELINE_STAGES.map((stage) => (
                        <Button
                          key={stage}
                          variant="outline"
                          size="sm"
                          onClick={() => handleStageChange(stage)}
                          disabled={stageUpdating}
                        >
                          {stage}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Opportunity Details Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Opportunity Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Account
                      </dt>
                      <dd className="mt-1">
                        <Link
                          href={`/accounts/${opportunity.accountId._id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {opportunity.accountId.name}
                        </Link>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Amount
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-zinc-900">
                        {formatCurrency(opportunity.amount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Close Date
                      </dt>
                      <dd className="mt-1 text-sm text-zinc-900">
                        {new Date(opportunity.closeDate).toLocaleDateString()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Owner
                      </dt>
                      <dd className="mt-1 text-sm text-zinc-900">
                        {opportunity.owner}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Stage
                      </dt>
                      <dd className="mt-1">
                        <Badge
                          variant="outline"
                          className={getStageBadgeClass(opportunity.stage)}
                        >
                          {opportunity.stage}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Probability
                      </dt>
                      <dd className="mt-1 text-sm text-zinc-900">
                        {opportunity.probability}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Forecast Category
                      </dt>
                      <dd className="mt-1">
                        <Badge
                          variant="outline"
                          className={getForecastBadgeClass(
                            opportunity.forecastCategory
                          )}
                        >
                          {opportunity.forecastCategory}
                        </Badge>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-zinc-500">
                        Source
                      </dt>
                      <dd className="mt-1 text-sm text-zinc-900">
                        {opportunity.source || "—"}
                      </dd>
                    </div>
                    {opportunity.description && (
                      <div className="col-span-2">
                        <dt className="text-sm font-medium text-zinc-500">
                          Description
                        </dt>
                        <dd className="mt-1 text-sm text-zinc-900">
                          {opportunity.description}
                        </dd>
                      </div>
                    )}
                    {opportunity.nextStep && (
                      <div className="col-span-2">
                        <dt className="text-sm font-medium text-zinc-500">
                          Next Step
                        </dt>
                        <dd className="mt-1 text-sm text-zinc-900">
                          {opportunity.nextStep}
                        </dd>
                      </div>
                    )}
                    {opportunity.lossReason && (
                      <div className="col-span-2">
                        <dt className="text-sm font-medium text-zinc-500">
                          Loss Reason
                        </dt>
                        <dd className="mt-1 text-sm text-red-700">
                          {opportunity.lossReason}
                        </dd>
                      </div>
                    )}
                  </dl>
                </CardContent>
              </Card>

              {/* Contacts Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Account Contacts ({contacts.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {contacts.length === 0 ? (
                    <div className="py-6 text-center">
                      <p className="text-sm text-zinc-500">
                        No contacts for this account
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-zinc-100">
                      {contacts.map((contact) => (
                        <li
                          key={contact._id}
                          className="flex items-center justify-between py-2"
                        >
                          <Link
                            href={`/contacts/${contact._id}`}
                            className="text-sm font-medium text-blue-600 hover:underline"
                          >
                            {contact.name}
                          </Link>
                          <span className="text-sm text-zinc-500">
                            {contact.role} · {contact.engagementLevel}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              {/* Inspection History */}
              <OpportunityInspectionsSection
                opportunityId={opportunity._id}
                opportunityName={opportunity.name}
              />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Risk Summary */}
              <OpportunityRiskSummary opportunityId={opportunity._id} />

              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">Amount</span>
                    <span className="text-sm font-semibold text-zinc-900">
                      {formatCurrency(opportunity.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">
                      Weighted Value
                    </span>
                    <span className="text-sm font-semibold text-zinc-900">
                      {formatCurrency(
                        Math.round(
                          opportunity.amount *
                            (opportunity.probability / 100)
                        )
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">
                      Days in Stage
                    </span>
                    <span className="text-sm font-semibold text-zinc-900">
                      {(() => {
                        const history = opportunity.stageHistory;
                        if (!history || history.length === 0) return "—";
                        const lastEntry = history[history.length - 1];
                        const changedAt = new Date(lastEntry.changedAt);
                        const days = Math.floor(
                          (Date.now() - changedAt.getTime()) /
                            (1000 * 60 * 60 * 24)
                        );
                        return `${days} day${days !== 1 ? "s" : ""}`;
                      })()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">
                      Stage Changes
                    </span>
                    <span className="text-sm font-semibold text-zinc-900">
                      {(opportunity.stageHistory?.length || 1) - 1}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Stage History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    <Clock className="mr-2 inline h-5 w-5" />
                    Stage History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(!opportunity.stageHistory ||
                    opportunity.stageHistory.length === 0) ? (
                    <div className="py-6 text-center">
                      <Clock className="mx-auto h-8 w-8 text-zinc-300" />
                      <p className="mt-2 text-sm text-zinc-500">
                        No stage history yet
                      </p>
                    </div>
                  ) : (
                    <div className="relative">
                      {/* Timeline line */}
                      <div className="absolute left-[7px] top-0 bottom-0 w-0.5 bg-zinc-200" />
                      <ul className="space-y-4">
                        {[...opportunity.stageHistory]
                          .reverse()
                          .map((entry: IStageHistoryEntry, idx: number) => (
                            <li
                              key={idx}
                              className="relative flex gap-3 pl-6"
                            >
                              <div
                                className={`absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-2 border-white ${getStageDotColor(
                                  entry.toStage
                                )}`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="outline"
                                    className={`text-xs ${getStageBadgeClass(entry.toStage)}`}
                                  >
                                    {entry.toStage}
                                  </Badge>
                                  {entry.fromStage !== entry.toStage && (
                                    <span className="text-xs text-zinc-400">
                                      from {entry.fromStage}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-xs text-zinc-500">
                                  {new Date(
                                    entry.changedAt
                                  ).toLocaleDateString()}{" "}
                                  at{" "}
                                  {new Date(
                                    entry.changedAt
                                  ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                  {entry.changedBy && (
                                    <span> · by {entry.changedBy}</span>
                                  )}
                                </p>
                              </div>
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="meddpicc" className="overflow-y-auto">
          <MeddpiccTab
            opportunityId={opportunity._id}
            meddpicc={opportunity.meddpicc}
            onUpdate={() => setRefreshKey((k) => k + 1)}
          />
        </TabsContent>

        <TabsContent value="cotm" className="overflow-y-auto">
          <CotmTab
            opportunityId={opportunity._id}
            cotm={opportunity.cotm}
            onUpdate={() => setRefreshKey((k) => k + 1)}
          />
        </TabsContent>

        <TabsContent value="activities" className="overflow-y-auto">
          <div className="space-y-6">
            <ActivityTimeline
              opportunityId={opportunity._id}
              title="Activity Timeline"
            />
            <OpportunityMeetingsSection opportunityId={opportunity._id} />
          </div>
        </TabsContent>

        <TabsContent value="action-plan" className="overflow-y-auto">
          <ActionPlanTab
            opportunityId={opportunity._id}
            opportunityCloseDate={String(opportunity.closeDate)}
          />
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <OpportunityFormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        opportunity={opportunity}
        onSuccess={() => setRefreshKey((k) => k + 1)}
      />

      {/* Delete Dialog */}
      <DeleteOpportunityDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        opportunityId={opportunity._id}
        opportunityName={opportunity.name}
        onSuccess={() => router.push("/opportunities")}
      />

      {/* Loss Reason Dialog */}
      <LossReasonDialog
        open={showLossReasonDialog}
        onOpenChange={setShowLossReasonDialog}
        onConfirm={handleLossReasonConfirm}
        loading={stageUpdating}
      />
    </div>
  );
}
