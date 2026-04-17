"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Calendar,
  Flag,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  MAP_MILESTONE_STATUSES,
  MAP_MILESTONE_OWNERS,
} from "@/types";
import type { MapMilestoneStatus, MapMilestoneOwner } from "@/types";

interface Milestone {
  name: string;
  targetDate: string;
  actualDate?: string;
  owner: MapMilestoneOwner;
  status: MapMilestoneStatus;
  dependencies: string;
}

interface MutualActionPlan {
  _id: string;
  opportunityId: string | { _id: string; name: string };
  targetCloseDate: string;
  milestones: Milestone[];
  createdAt?: string;
  updatedAt?: string;
}

function getStatusIcon(status: MapMilestoneStatus) {
  switch (status) {
    case "complete":
      return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    case "at_risk":
      return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    case "missed":
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return <Clock className="h-4 w-4 text-zinc-400" />;
  }
}

function getStatusBadgeClass(status: MapMilestoneStatus) {
  switch (status) {
    case "complete":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "at_risk":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "missed":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-zinc-100 text-zinc-600 border-zinc-200";
  }
}

function getOwnerBadgeClass(owner: string) {
  return owner === "customer"
    ? "bg-blue-100 text-blue-800 border-blue-200"
    : "bg-purple-100 text-purple-800 border-purple-200";
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateForInput(date: Date | string | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isOverdue(milestone: Milestone): boolean {
  if (milestone.status !== "pending") return false;
  const target = new Date(milestone.targetDate);
  return target.getTime() < Date.now();
}

interface ActionPlanTabProps {
  opportunityId: string;
  opportunityCloseDate?: string;
}

export default function ActionPlanTab({
  opportunityId,
  opportunityCloseDate,
}: ActionPlanTabProps) {
  const [plan, setPlan] = useState<MutualActionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [targetCloseDate, setTargetCloseDate] = useState(
    formatDateForInput(opportunityCloseDate)
  );

  const fetchPlanRef = useRef((oppId: string) => {
    fetch(`/api/mutual-action-plans?opportunityId=${oppId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.plans?.length > 0) {
          setPlan(data.plans[0]);
        } else {
          setPlan(null);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load action plan");
        setLoading(false);
      });
  });

  useEffect(() => {
    fetchPlanRef.current(opportunityId);
  }, [opportunityId]);

  async function handleCreatePlan() {
    if (!targetCloseDate) return;
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/mutual-action-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityId,
          targetCloseDate: new Date(targetCloseDate).toISOString(),
          milestones: [],
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData.error || "Failed to create plan");
        return;
      }

      const created = await res.json();
      setPlan(created);
      setShowCreateDialog(false);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddMilestone() {
    if (!plan) return;
    const newMilestone: Milestone = {
      name: "",
      targetDate: plan.targetCloseDate,
      owner: "seller",
      status: "pending",
      dependencies: "",
    };

    const updated = [...plan.milestones, newMilestone];
    await saveMilestones(updated);
  }

  async function handleRemoveMilestone(idx: number) {
    if (!plan) return;
    const updated = plan.milestones.filter((_, i) => i !== idx);
    await saveMilestones(updated);
  }

  async function handleUpdateMilestone(
    idx: number,
    field: keyof Milestone,
    value: string
  ) {
    if (!plan) return;
    const updated = plan.milestones.map((m, i) => {
      if (i !== idx) return m;
      const copy = { ...m, [field]: value };
      // Auto-set actualDate when status changes to complete
      if (field === "status" && value === "complete" && !m.actualDate) {
        copy.actualDate = new Date().toISOString();
      }
      return copy;
    });
    await saveMilestones(updated);
  }

  async function handleReorderMilestone(idx: number, direction: "up" | "down") {
    if (!plan) return;
    const milestones = [...plan.milestones];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= milestones.length) return;
    [milestones[idx], milestones[targetIdx]] = [milestones[targetIdx], milestones[idx]];
    await saveMilestones(milestones);
  }

  async function saveMilestones(milestones: Milestone[]) {
    if (!plan) return;
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/mutual-action-plans/${plan._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestones }),
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData.error || "Failed to update plan");
        return;
      }

      const updatedPlan = await res.json();
      setPlan(updatedPlan);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  // No plan yet — show create CTA
  if (!plan) {
    return (
      <div>
        <Card>
          <CardContent className="py-12 text-center">
            <Flag className="mx-auto h-12 w-12 text-zinc-400" />
            <h3 className="mt-4 text-lg font-semibold text-zinc-900">
              No Mutual Action Plan yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">
              Create a mutual action plan with milestones to track the path to
              close. Set a target close date and plan backward.
            </p>
            <Button
              className="mt-6"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="h-4 w-4" />
              Create Action Plan
            </Button>
          </CardContent>
        </Card>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent onClose={() => setShowCreateDialog(false)}>
            <DialogHeader>
              <DialogTitle>Create Mutual Action Plan</DialogTitle>
            </DialogHeader>
            <DialogBody className="space-y-4">
              <div>
                <Label htmlFor="map-close-date">Target Close Date *</Label>
                <input
                  id="map-close-date"
                  type="date"
                  value={targetCloseDate}
                  onChange={(e) => setTargetCloseDate(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                />
              </div>
              {error && (
                <p className="text-sm text-red-600" role="alert">
                  {error}
                </p>
              )}
            </DialogBody>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreatePlan}
                disabled={saving || !targetCloseDate}
              >
                {saving ? "Creating..." : "Create Plan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Sort milestones by target date ascending (backward planning)
  const sortedMilestones = [...plan.milestones].sort(
    (a, b) =>
      new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Plan Header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <Flag className="mr-2 inline h-5 w-5" />
            Mutual Action Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-zinc-500">Target Close Date:</span>{" "}
              <span className="text-sm font-semibold text-zinc-900">
                {formatDate(plan.targetCloseDate)}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm text-zinc-500">
              <span>
                {plan.milestones.filter((m) => m.status === "complete").length}/
                {plan.milestones.length} milestones complete
              </span>
            </div>
          </div>

          {/* Visual Timeline */}
          {sortedMilestones.length > 0 && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-zinc-200" />
                <ul className="space-y-4">
                  {sortedMilestones.map((m, idx) => {
                    const overdue = isOverdue(m);
                    return (
                      <li
                        key={idx}
                        className={`relative flex gap-4 pl-8 ${overdue ? "rounded-md border border-red-200 bg-red-50 p-3 -ml-1" : ""}`}
                      >
                        <div className="absolute left-0 top-1">
                          {getStatusIcon(m.status)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-zinc-900">
                              {m.name || "(unnamed milestone)"}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-xs ${getStatusBadgeClass(m.status)}`}
                            >
                              {m.status}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`text-xs ${getOwnerBadgeClass(m.owner)}`}
                            >
                              {m.owner}
                            </Badge>
                            {overdue && (
                              <Badge variant="outline" className="text-xs bg-red-100 text-red-800 border-red-200">
                                Overdue
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-4 text-xs text-zinc-500">
                            <span>
                              <Calendar className="mr-1 inline h-3 w-3" />
                              Target: {formatDate(m.targetDate)}
                            </span>
                            {m.actualDate && (
                              <span>
                                Completed: {formatDate(m.actualDate)}
                              </span>
                            )}
                            {m.dependencies && (
                              <span className="italic">
                                Depends on: {m.dependencies}
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                  {/* Close date marker */}
                  <li className="relative flex gap-4 pl-8">
                    <div className="absolute left-0 top-1">
                      <Flag className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-blue-600">
                        Close Date
                      </span>
                      <p className="text-xs text-zinc-500">
                        {formatDate(plan.targetCloseDate)}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Editable Milestones */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-lg">Milestones</CardTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={handleAddMilestone}
            disabled={saving}
          >
            <Plus className="h-4 w-4" />
            Add Milestone
          </Button>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600" role="alert">
              {error}
            </div>
          )}

          {plan.milestones.length === 0 ? (
            <div className="py-8 text-center">
              <Clock className="mx-auto h-8 w-8 text-zinc-300" />
              <p className="mt-2 text-sm text-zinc-500">
                No milestones yet. Add milestones to build your close plan.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {plan.milestones.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-zinc-200 p-3"
                >
                  <div className="flex flex-wrap items-start gap-2">
                    <div className="flex-1 min-w-[180px]">
                      <Input
                        value={m.name}
                        onChange={(e) =>
                          handleUpdateMilestone(idx, "name", e.target.value)
                        }
                        placeholder="Milestone name"
                      />
                    </div>
                    <div className="w-[150px]">
                      <input
                        type="date"
                        value={formatDateForInput(m.targetDate)}
                        onChange={(e) =>
                          handleUpdateMilestone(idx, "targetDate", e.target.value)
                        }
                        className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                      />
                    </div>
                    <div className="w-[120px]">
                      <Select
                        value={m.owner}
                        onChange={(e) =>
                          handleUpdateMilestone(idx, "owner", e.target.value)
                        }
                        options={MAP_MILESTONE_OWNERS.map((o) => ({
                          value: o,
                          label: o.charAt(0).toUpperCase() + o.slice(1),
                        }))}
                      />
                    </div>
                    <div className="w-[120px]">
                      <Select
                        value={m.status}
                        onChange={(e) =>
                          handleUpdateMilestone(idx, "status", e.target.value)
                        }
                        options={MAP_MILESTONE_STATUSES.map((s) => ({
                          value: s,
                          label: s.charAt(0).toUpperCase() + s.slice(1).replace("_", " "),
                        }))}
                      />
                    </div>
                    {/* Reorder buttons */}
                    <div className="flex flex-col gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReorderMilestone(idx, "up")}
                        disabled={saving || idx === 0}
                        aria-label="Move milestone up"
                        className="h-5 w-5 p-0"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleReorderMilestone(idx, "down")}
                        disabled={saving || idx === plan.milestones.length - 1}
                        aria-label="Move milestone down"
                        className="h-5 w-5 p-0"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMilestone(idx)}
                      disabled={saving}
                      aria-label="Remove milestone"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                  {/* Dependencies input */}
                  <div className="mt-2">
                    <Input
                      value={m.dependencies}
                      onChange={(e) =>
                        handleUpdateMilestone(idx, "dependencies", e.target.value)
                      }
                      placeholder="Dependencies (e.g., 'Legal review complete')"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {saving && (
            <p className="mt-3 text-center text-xs text-zinc-500">
              Saving...
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
