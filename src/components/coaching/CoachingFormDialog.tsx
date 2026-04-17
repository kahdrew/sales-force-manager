"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Search, Plus, Trash2 } from "lucide-react";
import { COACHING_SESSION_TYPES } from "@/types";

// ============================================================================
// Types
// ============================================================================

interface CoachingAction {
  action: string;
  skillArea: string;
  followUpDate: string;
}

interface GapsIdentified {
  meddpicc: string[];
  messaging: string[];
}

interface CoachingFormData {
  repName: string;
  managerName: string;
  date: string;
  type: string;
  opportunityId: string;
  opportunitySearch: string;
  gapsIdentified: GapsIdentified;
  coachingActions: CoachingAction[];
  meddpiccScore: string;
  cotmAlignmentScore: string;
  nextBestAction: string;
}

interface CoachingFormErrors {
  repName?: string;
  managerName?: string;
  date?: string;
  type?: string;
  meddpiccScore?: string;
  cotmAlignmentScore?: string;
}

export type CoachingSessionLike = {
  _id?: string;
  repName?: string;
  managerName?: string;
  date?: string;
  type?: string;
  opportunityId?:
    | string
    | { _id: string; name: string; stage?: string }
    | null;
  gapsIdentified?: {
    meddpicc?: string[];
    messaging?: string[];
  };
  coachingActions?: {
    action: string;
    skillArea?: string;
    followUpDate?: string;
  }[];
  meddpiccScore?: number;
  cotmAlignmentScore?: number;
  nextBestAction?: string;
};

interface OpportunityOption {
  _id: string;
  name: string;
  stage: string;
}

interface CoachingFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session?: CoachingSessionLike | null;
  onSuccess: () => void;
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

// ============================================================================
// Helpers
// ============================================================================

function getOpportunityIdValue(
  opp: CoachingSessionLike["opportunityId"]
): string {
  if (!opp) return "";
  if (typeof opp === "string") return opp;
  if (typeof opp === "object" && "_id" in opp) return opp._id;
  return "";
}

function getInitialOpportunitySearch(
  session?: CoachingSessionLike | null
): string {
  if (!session?.opportunityId) return "";
  if (
    typeof session.opportunityId === "object" &&
    session.opportunityId &&
    "name" in session.opportunityId
  ) {
    return session.opportunityId.name;
  }
  return "";
}

function formatDateForInput(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

function formatDateForFollowUp(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

function getInitialFormData(
  session?: CoachingSessionLike | null
): CoachingFormData {
  if (session) {
    return {
      repName: session.repName || "",
      managerName: session.managerName || "",
      date: formatDateForInput(session.date),
      type: session.type || "",
      opportunityId: getOpportunityIdValue(session.opportunityId),
      opportunitySearch: getInitialOpportunitySearch(session),
      gapsIdentified: {
        meddpicc: session.gapsIdentified?.meddpicc || [],
        messaging: session.gapsIdentified?.messaging || [],
      },
      coachingActions: (session.coachingActions || []).map((a) => ({
        action: a.action,
        skillArea: a.skillArea || "",
        followUpDate: formatDateForFollowUp(a.followUpDate),
      })),
      meddpiccScore: session.meddpiccScore?.toString() ?? "0",
      cotmAlignmentScore: session.cotmAlignmentScore?.toString() ?? "0",
      nextBestAction: session.nextBestAction || "",
    };
  }
  return {
    repName: "",
    managerName: "",
    date: "",
    type: "",
    opportunityId: "",
    opportunitySearch: "",
    gapsIdentified: { meddpicc: [], messaging: [] },
    coachingActions: [],
    meddpiccScore: "0",
    cotmAlignmentScore: "0",
    nextBestAction: "",
  };
}

// ============================================================================
// Component
// ============================================================================

export default function CoachingFormDialog({
  open,
  onOpenChange,
  session,
  onSuccess,
}: CoachingFormDialogProps) {
  const isEditing = !!session;
  const [form, setForm] = useState<CoachingFormData>(() =>
    getInitialFormData(session)
  );
  const [errors, setErrors] = useState<CoachingFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Opportunity search state
  const [opportunityOptions, setOpportunityOptions] = useState<
    OpportunityOption[]
  >([]);
  const [showOpportunityDropdown, setShowOpportunityDropdown] = useState(false);
  const [opportunityLoading, setOpportunityLoading] = useState(false);
  const opportunitySearchRef = useRef<HTMLDivElement>(null);
  const oppSearchAbortRef = useRef<AbortController | null>(null);
  const prevOpenRef = useRef(false);

  // Gaps input state
  const [meddpiccGapInput, setMeddpiccGapInput] = useState("");
  const [messagingGapInput, setMessagingGapInput] = useState("");

  // Click outside to close opportunity dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        opportunitySearchRef.current &&
        !opportunitySearchRef.current.contains(e.target as Node)
      ) {
        setShowOpportunityDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchOpportunities = useCallback((query: string) => {
    oppSearchAbortRef.current?.abort();
    const controller = new AbortController();
    oppSearchAbortRef.current = controller;

    if (!query.trim()) {
      setOpportunityOptions([]);
      setOpportunityLoading(false);
      return;
    }

    setOpportunityLoading(true);
    fetch(`/api/opportunities?search=${encodeURIComponent(query)}&limit=10`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        const opps = (data.opportunities || []).map(
          (o: { _id: string; name: string; stage: string }) => ({
            _id: o._id,
            name: o.name,
            stage: o.stage,
          })
        );
        setOpportunityOptions(opps);
        setOpportunityLoading(false);
      })
      .catch((err) => {
        if (err instanceof Error && err.name !== "AbortError") {
          setOpportunityLoading(false);
        }
      });
  }, []);

  // Debounced opportunity search
  useEffect(() => {
    const timer = setTimeout(() => {
      searchOpportunities(form.opportunitySearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [form.opportunitySearch, searchOpportunities]);

  useEffect(() => {
    const wasOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;

    if (wasOpened) {
      setForm(getInitialFormData(session));
      setErrors({});
      setServerError("");
      setMeddpiccGapInput("");
      setMessagingGapInput("");

      // If editing and opportunityId is a plain string, fetch the name
      if (
        session?.opportunityId &&
        !getInitialOpportunitySearch(session)
      ) {
        const oppId = getOpportunityIdValue(session.opportunityId);
        if (oppId) {
          fetch(`/api/opportunities/${oppId}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              const name = data?.opportunity?.name || data?.name;
              if (name) {
                setForm((prev) => ({ ...prev, opportunitySearch: name }));
              }
            })
            .catch(() => {});
        }
      }
    }
  }, [open, session]);

  function validate(): boolean {
    const newErrors: CoachingFormErrors = {};

    if (!form.repName.trim()) {
      newErrors.repName = "Rep name is required";
    }
    if (!form.managerName.trim()) {
      newErrors.managerName = "Manager name is required";
    }
    if (!form.date) {
      newErrors.date = "Date is required";
    }
    if (!form.type) {
      newErrors.type = "Session type is required";
    }

    const mScore = Number(form.meddpiccScore);
    if (form.meddpiccScore && (isNaN(mScore) || mScore < 0 || mScore > 100)) {
      newErrors.meddpiccScore = "Must be 0-100";
    }

    const cScore = Number(form.cotmAlignmentScore);
    if (
      form.cotmAlignmentScore &&
      (isNaN(cScore) || cScore < 0 || cScore > 100)
    ) {
      newErrors.cotmAlignmentScore = "Must be 0-100";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSelectOpportunity(opp: OpportunityOption) {
    setForm((prev) => ({
      ...prev,
      opportunityId: opp._id,
      opportunitySearch: opp.name,
    }));
    setShowOpportunityDropdown(false);
  }

  function addCoachingAction() {
    setForm((prev) => ({
      ...prev,
      coachingActions: [
        ...prev.coachingActions,
        { action: "", skillArea: "", followUpDate: "" },
      ],
    }));
  }

  function removeCoachingAction(index: number) {
    setForm((prev) => ({
      ...prev,
      coachingActions: prev.coachingActions.filter((_, i) => i !== index),
    }));
  }

  function updateCoachingAction(
    index: number,
    field: keyof CoachingAction,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      coachingActions: prev.coachingActions.map((a, i) =>
        i === index ? { ...a, [field]: value } : a
      ),
    }));
  }

  function addMeddpiccGap() {
    if (!meddpiccGapInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      gapsIdentified: {
        ...prev.gapsIdentified,
        meddpicc: [...prev.gapsIdentified.meddpicc, meddpiccGapInput.trim()],
      },
    }));
    setMeddpiccGapInput("");
  }

  function removeMeddpiccGap(index: number) {
    setForm((prev) => ({
      ...prev,
      gapsIdentified: {
        ...prev.gapsIdentified,
        meddpicc: prev.gapsIdentified.meddpicc.filter((_, i) => i !== index),
      },
    }));
  }

  function addMessagingGap() {
    if (!messagingGapInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      gapsIdentified: {
        ...prev.gapsIdentified,
        messaging: [
          ...prev.gapsIdentified.messaging,
          messagingGapInput.trim(),
        ],
      },
    }));
    setMessagingGapInput("");
  }

  function removeMessagingGap(index: number) {
    setForm((prev) => ({
      ...prev,
      gapsIdentified: {
        ...prev.gapsIdentified,
        messaging: prev.gapsIdentified.messaging.filter(
          (_, i) => i !== index
        ),
      },
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setServerError("");

    try {
      const payload: Record<string, unknown> = {
        repName: form.repName.trim(),
        managerName: form.managerName.trim(),
        date: form.date,
        type: form.type,
        gapsIdentified: form.gapsIdentified,
        coachingActions: form.coachingActions
          .filter((a) => a.action.trim())
          .map((a) => ({
            action: a.action.trim(),
            skillArea: a.skillArea.trim(),
            followUpDate: a.followUpDate || undefined,
          })),
        meddpiccScore: Number(form.meddpiccScore) || 0,
        cotmAlignmentScore: Number(form.cotmAlignmentScore) || 0,
        nextBestAction: form.nextBestAction.trim(),
      };

      // When editing, always send opportunityId so the server can unset it if cleared
      if (isEditing) {
        payload.opportunityId = form.opportunityId || null;
      } else if (form.opportunityId) {
        payload.opportunityId = form.opportunityId;
      }

      const url = isEditing
        ? `/api/coaching/${(session as CoachingSessionLike & { _id: string })._id}`
        : "/api/coaching";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(
          data.error || "Failed to save coaching session"
        );
        return;
      }

      onSuccess();
      onOpenChange(false);
    } catch {
      setServerError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing
              ? "Edit Coaching Session"
              : "New Coaching Session"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DialogBody className="max-h-[70vh] overflow-y-auto space-y-5">
            {/* Rep & Manager side by side */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="rep-name">Rep Name *</Label>
                <Input
                  id="rep-name"
                  value={form.repName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      repName: e.target.value,
                    }))
                  }
                  placeholder="Sales rep name"
                  error={errors.repName}
                />
              </div>
              <div>
                <Label htmlFor="manager-name">Manager Name *</Label>
                <Input
                  id="manager-name"
                  value={form.managerName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      managerName: e.target.value,
                    }))
                  }
                  placeholder="Manager name"
                  error={errors.managerName}
                />
              </div>
            </div>

            {/* Date & Type side by side */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="session-date">Date *</Label>
                <Input
                  id="session-date"
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                  error={errors.date}
                />
              </div>
              <Select
                label="Session Type *"
                value={form.type}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, type: e.target.value }))
                }
                options={COACHING_SESSION_TYPES.map((t) => ({
                  value: t,
                  label: SESSION_TYPE_LABELS[t] || t,
                }))}
                placeholder="Select type"
                error={errors.type}
              />
            </div>

            {/* Opportunity picker (optional) */}
            <div
              ref={opportunitySearchRef}
              className="relative flex flex-col gap-1.5"
            >
              <Label>Opportunity Reviewed (Optional)</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={form.opportunitySearch}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      opportunitySearch: e.target.value,
                      opportunityId: "",
                    }));
                    setShowOpportunityDropdown(true);
                  }}
                  onFocus={() => {
                    if (form.opportunitySearch)
                      setShowOpportunityDropdown(true);
                  }}
                  placeholder="Search opportunities..."
                  className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                />
              </div>
              {showOpportunityDropdown && (
                <div className="absolute top-[calc(100%+2px)] left-0 right-0 z-50 max-h-48 overflow-y-auto rounded-md border border-zinc-200 bg-white shadow-lg">
                  {opportunityLoading && (
                    <div className="p-3 text-sm text-zinc-500">
                      Searching...
                    </div>
                  )}
                  {!opportunityLoading &&
                    opportunityOptions.length === 0 &&
                    form.opportunitySearch && (
                      <div className="p-3 text-sm text-zinc-500">
                        No opportunities found
                      </div>
                    )}
                  {opportunityOptions.map((opp) => (
                    <button
                      key={opp._id}
                      type="button"
                      onClick={() => handleSelectOpportunity(opp)}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 flex items-center justify-between text-zinc-900"
                    >
                      <span>{opp.name}</span>
                      <span className="text-xs text-zinc-500">
                        {opp.stage}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Gaps Identified */}
            <fieldset className="rounded-md border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                Gaps Identified
              </legend>

              {/* MEDDPICC Gaps */}
              <div className="mb-4">
                <Label className="text-xs text-zinc-500">MEDDPICC Gaps</Label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={meddpiccGapInput}
                    onChange={(e) => setMeddpiccGapInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addMeddpiccGap();
                      }
                    }}
                    placeholder="Add MEDDPICC gap..."
                    className="flex h-9 flex-1 rounded-md border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addMeddpiccGap}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                {form.gapsIdentified.meddpicc.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.gapsIdentified.meddpicc.map((gap, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700 border border-amber-200"
                      >
                        {gap}
                        <button
                          type="button"
                          onClick={() => removeMeddpiccGap(i)}
                          className="text-amber-500 hover:text-amber-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Messaging Gaps */}
              <div>
                <Label className="text-xs text-zinc-500">
                  Messaging Gaps
                </Label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={messagingGapInput}
                    onChange={(e) => setMessagingGapInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addMessagingGap();
                      }
                    }}
                    placeholder="Add messaging gap..."
                    className="flex h-9 flex-1 rounded-md border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addMessagingGap}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                {form.gapsIdentified.messaging.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.gapsIdentified.messaging.map((gap, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700 border border-blue-200"
                      >
                        {gap}
                        <button
                          type="button"
                          onClick={() => removeMessagingGap(i)}
                          className="text-blue-500 hover:text-blue-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </fieldset>

            {/* Coaching Actions */}
            <fieldset className="rounded-md border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                Coaching Actions
              </legend>
              <div className="space-y-3">
                {form.coachingActions.map((action, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-zinc-100 bg-zinc-50 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 space-y-2">
                        <Input
                          value={action.action}
                          onChange={(e) =>
                            updateCoachingAction(i, "action", e.target.value)
                          }
                          placeholder="Action description *"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            value={action.skillArea}
                            onChange={(e) =>
                              updateCoachingAction(
                                i,
                                "skillArea",
                                e.target.value
                              )
                            }
                            placeholder="Skill area"
                          />
                          <Input
                            type="date"
                            value={action.followUpDate}
                            onChange={(e) =>
                              updateCoachingAction(
                                i,
                                "followUpDate",
                                e.target.value
                              )
                            }
                          />
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCoachingAction(i)}
                        className="text-red-500 hover:text-red-700 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={addCoachingAction}
              >
                <Plus className="h-3 w-3" />
                Add Action
              </Button>
            </fieldset>

            {/* Scores side by side */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="meddpicc-score">MEDDPICC Score (0-100)</Label>
                <Input
                  id="meddpicc-score"
                  type="number"
                  min={0}
                  max={100}
                  value={form.meddpiccScore}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      meddpiccScore: e.target.value,
                    }))
                  }
                  error={errors.meddpiccScore}
                />
              </div>
              <div>
                <Label htmlFor="cotm-score">
                  CoTM Alignment Score (0-100)
                </Label>
                <Input
                  id="cotm-score"
                  type="number"
                  min={0}
                  max={100}
                  value={form.cotmAlignmentScore}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      cotmAlignmentScore: e.target.value,
                    }))
                  }
                  error={errors.cotmAlignmentScore}
                />
              </div>
            </div>

            {/* Next Best Action */}
            <div>
              <Label htmlFor="next-best-action">Next Best Action</Label>
              <Textarea
                id="next-best-action"
                value={form.nextBestAction}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    nextBestAction: e.target.value,
                  }))
                }
                rows={3}
                placeholder="What should the rep focus on next?"
              />
            </div>

            {serverError && (
              <div
                className="rounded-md bg-red-50 p-3 text-sm text-red-600"
                role="alert"
              >
                {serverError}
              </div>
            )}
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
