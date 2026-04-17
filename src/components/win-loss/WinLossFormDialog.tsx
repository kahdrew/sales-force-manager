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
import { Search, AlertCircle } from "lucide-react";
import { WIN_LOSS_OUTCOMES } from "@/types";

const MEDDPICC_GAP_OPTIONS = [
  "Metrics",
  "Economic Buyer",
  "Decision Criteria",
  "Decision Process",
  "Paper Process",
  "Implicate Pain",
  "Champion",
  "Competition",
] as const;

interface WinLossFormData {
  opportunityId: string;
  opportunitySearch: string;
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
}

interface WinLossFormErrors {
  opportunityId?: string;
  outcome?: string;
  primaryReason?: string;
  competitor?: string;
}

export type WinLossLike = {
  _id?: string;
  opportunityId?:
    | string
    | { _id: string; name: string; stage?: string }
    | null;
  outcome?: string;
  primaryReason?: string;
  competitor?: string;
  meddpiccGapsAtLoss?: string[];
  cotmRetrospective?: {
    attachedToBiggestProblem?: boolean;
    pbosQuantified?: boolean;
    ncsArticulated?: boolean;
    championSoldInternally?: boolean;
  };
  lessonsLearned?: string;
};

interface OpportunityOption {
  _id: string;
  name: string;
  stage: string;
}

interface WinLossFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record?: WinLossLike | null;
  lockedOpportunityId?: string;
  lockedOpportunityName?: string;
  onSuccess: () => void;
}

const DEFAULT_COTM: WinLossFormData["cotmRetrospective"] = {
  attachedToBiggestProblem: false,
  pbosQuantified: false,
  ncsArticulated: false,
  championSoldInternally: false,
};

function getOpportunityIdValue(
  opp: WinLossLike["opportunityId"]
): string {
  if (!opp) return "";
  if (typeof opp === "string") return opp;
  if (typeof opp === "object" && "_id" in opp) return opp._id;
  return "";
}

function getInitialOpportunitySearch(
  record?: WinLossLike | null
): string {
  if (!record?.opportunityId) return "";
  if (
    typeof record.opportunityId === "object" &&
    record.opportunityId &&
    "name" in record.opportunityId
  ) {
    return record.opportunityId.name;
  }
  return "";
}

function getInitialFormData(
  record?: WinLossLike | null,
  lockedOpportunityId?: string
): WinLossFormData {
  if (record) {
    return {
      opportunityId:
        lockedOpportunityId ?? getOpportunityIdValue(record.opportunityId),
      opportunitySearch: getInitialOpportunitySearch(record),
      outcome: record.outcome || "",
      primaryReason: record.primaryReason || "",
      competitor: record.competitor || "",
      meddpiccGapsAtLoss: record.meddpiccGapsAtLoss || [],
      cotmRetrospective: {
        ...DEFAULT_COTM,
        ...(record.cotmRetrospective || {}),
      },
      lessonsLearned: record.lessonsLearned || "",
    };
  }
  return {
    opportunityId: lockedOpportunityId ?? "",
    opportunitySearch: "",
    outcome: "",
    primaryReason: "",
    competitor: "",
    meddpiccGapsAtLoss: [],
    cotmRetrospective: { ...DEFAULT_COTM },
    lessonsLearned: "",
  };
}

const COTM_LABELS: {
  key: keyof WinLossFormData["cotmRetrospective"];
  label: string;
}[] = [
  { key: "attachedToBiggestProblem", label: "Attached to biggest problem" },
  { key: "pbosQuantified", label: "PBOs quantified" },
  { key: "ncsArticulated", label: "NCs articulated" },
  { key: "championSoldInternally", label: "Champion sold internally" },
];

export default function WinLossFormDialog({
  open,
  onOpenChange,
  record,
  lockedOpportunityId,
  lockedOpportunityName,
  onSuccess,
}: WinLossFormDialogProps) {
  const isEditing = !!record;
  const [form, setForm] = useState<WinLossFormData>(() =>
    getInitialFormData(record, lockedOpportunityId)
  );
  const [errors, setErrors] = useState<WinLossFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [oppNotClosedMessage, setOppNotClosedMessage] = useState("");

  const [opportunityOptions, setOpportunityOptions] = useState<
    OpportunityOption[]
  >([]);
  const [showOpportunityDropdown, setShowOpportunityDropdown] = useState(false);
  const [opportunityLoading, setOpportunityLoading] = useState(false);
  const opportunitySearchRef = useRef<HTMLDivElement>(null);
  const oppSearchAbortRef = useRef<AbortController | null>(null);
  const prevOpenRef = useRef(false);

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
      if (!lockedOpportunityId) {
        searchOpportunities(form.opportunitySearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [form.opportunitySearch, searchOpportunities, lockedOpportunityId]);

  useEffect(() => {
    const wasOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;

    if (wasOpened) {
      const newForm = getInitialFormData(record, lockedOpportunityId);
      if (lockedOpportunityId && lockedOpportunityName) {
        newForm.opportunitySearch = lockedOpportunityName;
      }
      setForm(newForm);
      setErrors({});
      setServerError("");
      setOppNotClosedMessage("");

      // If editing and opportunityId is a plain string, fetch the name
      if (
        record?.opportunityId &&
        !getInitialOpportunitySearch(record) &&
        !lockedOpportunityName
      ) {
        const oppId = getOpportunityIdValue(record.opportunityId);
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
  }, [open, record, lockedOpportunityId, lockedOpportunityName]);

  function validate(): boolean {
    const newErrors: WinLossFormErrors = {};

    if (!isEditing && !form.opportunityId) {
      newErrors.opportunityId = "Opportunity is required";
    }

    if (!form.outcome) {
      newErrors.outcome = "Outcome is required";
    }

    if (!form.primaryReason.trim()) {
      newErrors.primaryReason = "Primary reason is required";
    }

    if (form.outcome === "lost" && !form.competitor.trim()) {
      newErrors.competitor = "Competitor is required when outcome is lost";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSelectOpportunity(opp: OpportunityOption) {
    const isClosed =
      opp.stage === "Closed Won" || opp.stage === "Closed Lost";

    setForm((prev) => ({
      ...prev,
      opportunityId: isClosed ? opp._id : "",
      opportunitySearch: opp.name,
    }));
    setShowOpportunityDropdown(false);

    if (!isClosed) {
      setOppNotClosedMessage(
        `"${opp.name}" is currently in "${opp.stage}" stage. Win/loss records can only be created for closed opportunities (Closed Won or Closed Lost).`
      );
    } else {
      setOppNotClosedMessage("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setServerError("");

    try {
      const payload: Record<string, unknown> = {
        outcome: form.outcome,
        primaryReason: form.primaryReason.trim(),
        competitor: form.competitor.trim(),
        meddpiccGapsAtLoss: form.meddpiccGapsAtLoss,
        cotmRetrospective: form.cotmRetrospective,
        lessonsLearned: form.lessonsLearned.trim(),
      };

      if (!isEditing) {
        payload.opportunityId = form.opportunityId;
      }

      const url = isEditing
        ? `/api/win-loss/${(record as WinLossLike & { _id: string })._id}`
        : "/api/win-loss";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(data.error || "Failed to save win/loss record");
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

  function toggleGap(gap: string) {
    setForm((prev) => {
      const gaps = prev.meddpiccGapsAtLoss.includes(gap)
        ? prev.meddpiccGapsAtLoss.filter((g) => g !== gap)
        : [...prev.meddpiccGapsAtLoss, gap];
      return { ...prev, meddpiccGapsAtLoss: gaps };
    });
  }

  function toggleCotm(key: keyof WinLossFormData["cotmRetrospective"]) {
    setForm((prev) => ({
      ...prev,
      cotmRetrospective: {
        ...prev.cotmRetrospective,
        [key]: !prev.cotmRetrospective[key],
      },
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Win/Loss Record" : "New Win/Loss Record"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DialogBody className="max-h-[70vh] overflow-y-auto space-y-5">
            {/* Opportunity picker (hidden if locked or editing) */}
            {!isEditing && !lockedOpportunityId && (
              <div
                ref={opportunitySearchRef}
                className="relative flex flex-col gap-1.5"
              >
                <Label>Opportunity (Closed Only) *</Label>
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
                      setOppNotClosedMessage("");
                    }}
                    onFocus={() => {
                      if (form.opportunitySearch)
                        setShowOpportunityDropdown(true);
                    }}
                    placeholder="Search closed opportunities..."
                    className="flex h-10 w-full rounded-md border border-zinc-300 bg-white pl-10 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                    aria-invalid={errors.opportunityId ? "true" : undefined}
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
                    {opportunityOptions.map((opp) => {
                      const isClosed =
                        opp.stage === "Closed Won" ||
                        opp.stage === "Closed Lost";
                      return (
                        <button
                          key={opp._id}
                          type="button"
                          onClick={() => handleSelectOpportunity(opp)}
                          className={`w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 flex items-center justify-between ${
                            isClosed ? "text-zinc-900" : "text-zinc-400"
                          }`}
                        >
                          <span>{opp.name}</span>
                          <span
                            className={`text-xs ${
                              isClosed
                                ? "text-emerald-600"
                                : "text-zinc-400"
                            }`}
                          >
                            {opp.stage}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {errors.opportunityId && (
                  <p className="text-sm text-red-600" role="alert">
                    {errors.opportunityId}
                  </p>
                )}
                {oppNotClosedMessage && (
                  <div className="flex items-start gap-2 rounded-md bg-amber-50 border border-amber-200 p-3">
                    <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-sm text-amber-800">
                      {oppNotClosedMessage}
                    </p>
                  </div>
                )}
              </div>
            )}

            {lockedOpportunityId && lockedOpportunityName && (
              <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm">
                <span className="text-zinc-500">Opportunity:</span>{" "}
                <span className="font-medium text-zinc-900">
                  {lockedOpportunityName}
                </span>
              </div>
            )}

            {/* Outcome */}
            <Select
              label="Outcome *"
              value={form.outcome}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, outcome: e.target.value }))
              }
              options={WIN_LOSS_OUTCOMES.map((o) => ({
                value: o,
                label: o === "won" ? "Won" : "Lost",
              }))}
              placeholder="Select outcome"
              error={errors.outcome}
            />

            {/* Primary Reason */}
            <div>
              <Label htmlFor="primary-reason">Primary Reason *</Label>
              <Input
                id="primary-reason"
                value={form.primaryReason}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    primaryReason: e.target.value,
                  }))
                }
                placeholder="Main reason for the win or loss"
                error={errors.primaryReason}
              />
            </div>

            {/* Competitor (shown for losses, optional for wins) */}
            <div>
              <Label htmlFor="competitor">
                Competitor{form.outcome === "lost" ? " *" : ""}
              </Label>
              <Input
                id="competitor"
                value={form.competitor}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    competitor: e.target.value,
                  }))
                }
                placeholder={
                  form.outcome === "lost"
                    ? "Who did you lose to?"
                    : "Competitor (optional)"
                }
                error={errors.competitor}
              />
            </div>

            {/* MEDDPICC Gaps at Loss */}
            <fieldset className="rounded-md border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                MEDDPICC Gaps at Loss
              </legend>
              <p className="mb-3 text-xs text-zinc-500">
                Select which MEDDPICC areas had gaps at the time of
                {form.outcome === "won" ? " closing" : " loss"}.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MEDDPICC_GAP_OPTIONS.map((gap) => (
                  <label
                    key={gap}
                    className="flex items-center gap-2 text-sm text-zinc-900 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.meddpiccGapsAtLoss.includes(gap)}
                      onChange={() => toggleGap(gap)}
                      className="rounded border-zinc-300"
                    />
                    {gap}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* CoTM Retrospective */}
            <fieldset className="rounded-md border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                Command of the Message Retrospective
              </legend>
              <p className="mb-3 text-xs text-zinc-500">
                Evaluate how well the CoTM framework was applied.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {COTM_LABELS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 text-sm text-zinc-900 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.cotmRetrospective[key]}
                      onChange={() => toggleCotm(key)}
                      className="rounded border-zinc-300"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Lessons Learned */}
            <div>
              <Label htmlFor="lessons-learned">Lessons Learned</Label>
              <Textarea
                id="lessons-learned"
                value={form.lessonsLearned}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    lessonsLearned: e.target.value,
                  }))
                }
                rows={4}
                placeholder="Key takeaways and lessons from this deal..."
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
                  : "Create Record"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
