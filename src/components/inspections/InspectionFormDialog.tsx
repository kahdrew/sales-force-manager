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
import { RISK_LEVELS } from "@/types";

export interface MeddpiccGapsData {
  hasIdentifiedPain: boolean;
  painQuantified: boolean;
  championConfirmed: boolean;
  economicBuyerEngaged: boolean;
  decisionCriteriaSet: boolean;
  decisionProcessMapped: boolean;
  paperProcessUnderstood: boolean;
  competitionIdentified: boolean;
  nextStepsConfirmed: boolean;
  mutualActionPlanActive: boolean;
}

export interface CotmAlignmentData {
  pboArticulated: boolean;
  ncArticulated: boolean;
  beforeAfterDocumented: boolean;
  requiredCapabilitiesMapped: boolean;
}

interface ActionItemData {
  action: string;
  owner: string;
  dueDate: string;
}

interface InspectionFormData {
  opportunityId: string;
  opportunitySearch: string;
  inspectionDate: string;
  inspector: string;
  riskLevel: string;
  riskFactors: string;
  coachingNotes: string;
  meddpiccGaps: MeddpiccGapsData;
  cotmAlignment: CotmAlignmentData;
  actionItems: ActionItemData[];
}

interface InspectionFormErrors {
  inspectionDate?: string;
  inspector?: string;
  riskLevel?: string;
  opportunityId?: string;
}

export type InspectionLike = {
  _id?: string;
  opportunityId?:
    | string
    | { _id: string; name: string }
    | null;
  inspectionDate?: string | Date;
  inspector?: string;
  riskLevel?: string;
  riskFactors?: string;
  coachingNotes?: string;
  meddpiccGaps?: Partial<MeddpiccGapsData>;
  cotmAlignment?: Partial<CotmAlignmentData>;
  actionItems?: Array<{
    action?: string;
    owner?: string;
    dueDate?: string | Date;
  }>;
};

interface OpportunityOption {
  _id: string;
  name: string;
}

interface InspectionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inspection?: InspectionLike | null;
  /**
   * When provided, locks the opportunity to the given id (e.g. when creating
   * an inspection from the opportunity detail page).
   */
  lockedOpportunityId?: string;
  lockedOpportunityName?: string;
  onSuccess: () => void;
}

const DEFAULT_MEDDPICC_GAPS: MeddpiccGapsData = {
  hasIdentifiedPain: false,
  painQuantified: false,
  championConfirmed: false,
  economicBuyerEngaged: false,
  decisionCriteriaSet: false,
  decisionProcessMapped: false,
  paperProcessUnderstood: false,
  competitionIdentified: false,
  nextStepsConfirmed: false,
  mutualActionPlanActive: false,
};

const DEFAULT_COTM_ALIGNMENT: CotmAlignmentData = {
  pboArticulated: false,
  ncArticulated: false,
  beforeAfterDocumented: false,
  requiredCapabilitiesMapped: false,
};

const MEDDPICC_GAP_LABELS: { key: keyof MeddpiccGapsData; label: string }[] = [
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

const COTM_ALIGNMENT_LABELS: {
  key: keyof CotmAlignmentData;
  label: string;
}[] = [
  { key: "pboArticulated", label: "PBO articulated" },
  { key: "ncArticulated", label: "NC articulated" },
  { key: "beforeAfterDocumented", label: "Before/After documented" },
  { key: "requiredCapabilitiesMapped", label: "Required capabilities mapped" },
];

function getOpportunityIdValue(
  opp: InspectionLike["opportunityId"]
): string {
  if (!opp) return "";
  if (typeof opp === "string") return opp;
  if (typeof opp === "object" && "_id" in opp) return opp._id;
  return "";
}

function getInitialOpportunitySearch(
  inspection?: InspectionLike | null
): string {
  if (!inspection?.opportunityId) return "";
  if (
    typeof inspection.opportunityId === "object" &&
    inspection.opportunityId &&
    "name" in inspection.opportunityId
  ) {
    return inspection.opportunityId.name;
  }
  return "";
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

function getInitialFormData(
  inspection?: InspectionLike | null,
  lockedOpportunityId?: string
): InspectionFormData {
  if (inspection) {
    return {
      opportunityId:
        lockedOpportunityId ?? getOpportunityIdValue(inspection.opportunityId),
      opportunitySearch: getInitialOpportunitySearch(inspection),
      inspectionDate: inspection.inspectionDate
        ? formatDateForInput(inspection.inspectionDate)
        : formatDateForInput(new Date()),
      inspector: inspection.inspector || "",
      riskLevel: inspection.riskLevel || "",
      riskFactors: inspection.riskFactors || "",
      coachingNotes: inspection.coachingNotes || "",
      meddpiccGaps: {
        ...DEFAULT_MEDDPICC_GAPS,
        ...(inspection.meddpiccGaps || {}),
      },
      cotmAlignment: {
        ...DEFAULT_COTM_ALIGNMENT,
        ...(inspection.cotmAlignment || {}),
      },
      actionItems: (inspection.actionItems || []).map((ai) => ({
        action: ai.action || "",
        owner: ai.owner || "",
        dueDate: ai.dueDate ? formatDateForInput(ai.dueDate) : "",
      })),
    };
  }
  return {
    opportunityId: lockedOpportunityId ?? "",
    opportunitySearch: "",
    inspectionDate: formatDateForInput(new Date()),
    inspector: "",
    riskLevel: "",
    riskFactors: "",
    coachingNotes: "",
    meddpiccGaps: { ...DEFAULT_MEDDPICC_GAPS },
    cotmAlignment: { ...DEFAULT_COTM_ALIGNMENT },
    actionItems: [],
  };
}

export default function InspectionFormDialog({
  open,
  onOpenChange,
  inspection,
  lockedOpportunityId,
  lockedOpportunityName,
  onSuccess,
}: InspectionFormDialogProps) {
  const isEditing = !!inspection;
  const [form, setForm] = useState<InspectionFormData>(() =>
    getInitialFormData(inspection, lockedOpportunityId)
  );
  const [errors, setErrors] = useState<InspectionFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const [opportunityOptions, setOpportunityOptions] = useState<
    OpportunityOption[]
  >([]);
  const [showOpportunityDropdown, setShowOpportunityDropdown] = useState(false);
  const [opportunityLoading, setOpportunityLoading] = useState(false);
  const opportunitySearchRef = useRef<HTMLDivElement>(null);
  const oppSearchAbortRef = useRef<AbortController | null>(null);
  const prevOpenRef = useRef(false);

  // MEDDPICC reference data from the opportunity
  const [meddpiccRef, setMeddpiccRef] = useState<Record<string, unknown> | null>(null);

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
          (o: { _id: string; name: string }) => ({
            _id: o._id,
            name: o.name,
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

  // Fetch MEDDPICC reference data from the opportunity
  const fetchMeddpiccRef = useCallback((oppId: string) => {
    fetch(`/api/opportunities/${oppId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const opp = data?.opportunity || data;
        if (opp?.meddpicc) {
          setMeddpiccRef(opp.meddpicc);
          // Pre-populate MEDDPICC gaps from opportunity's scored components (only for new inspections)
          if (!inspection) {
            const gaps: Partial<MeddpiccGapsData> = {};
            const m = opp.meddpicc;
            if (m.implicatePain?.score > 0) gaps.hasIdentifiedPain = true;
            if (m.implicatePain?.score > 0 && m.implicatePain?.quantified) gaps.painQuantified = true;
            if (m.champion?.score > 0) gaps.championConfirmed = true;
            if (m.economicBuyer?.score > 0) gaps.economicBuyerEngaged = true;
            if (m.decisionCriteria?.score > 0) gaps.decisionCriteriaSet = true;
            if (m.decisionProcess?.score > 0) gaps.decisionProcessMapped = true;
            if (m.paperProcess?.score > 0) gaps.paperProcessUnderstood = true;
            if (m.competition?.score > 0) gaps.competitionIdentified = true;
            setForm((prev) => ({
              ...prev,
              meddpiccGaps: { ...prev.meddpiccGaps, ...gaps },
            }));
          }
        }
      })
      .catch(() => {});
  }, [inspection]);

  useEffect(() => {
    const wasOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;

    if (wasOpened) {
      const newForm = getInitialFormData(inspection, lockedOpportunityId);
      if (lockedOpportunityId && lockedOpportunityName) {
        newForm.opportunitySearch = lockedOpportunityName;
      }
      setForm(newForm);
      setErrors({});
      setServerError("");
      setMeddpiccRef(null);

      // Fetch MEDDPICC reference when we have a locked opportunity
      if (lockedOpportunityId) {
        fetchMeddpiccRef(lockedOpportunityId);
      }

      // If editing and opportunityId is a plain string (no name), fetch the name
      if (
        inspection?.opportunityId &&
        !getInitialOpportunitySearch(inspection) &&
        !lockedOpportunityName
      ) {
        const oppId = getOpportunityIdValue(inspection.opportunityId);
        if (oppId) {
          fetch(`/api/opportunities/${oppId}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              const name = data?.opportunity?.name || data?.name;
              if (name) {
                setForm((prev) => ({ ...prev, opportunitySearch: name }));
              }
              if (data?.opportunity?.meddpicc) {
                setMeddpiccRef(data.opportunity.meddpicc);
              }
            })
            .catch(() => {});
        }
      }
    }
  }, [open, inspection, lockedOpportunityId, lockedOpportunityName, fetchMeddpiccRef]);

  function validate(): boolean {
    const newErrors: InspectionFormErrors = {};

    if (!form.inspectionDate) {
      newErrors.inspectionDate = "Inspection date is required";
    } else {
      const dt = new Date(form.inspectionDate);
      if (isNaN(dt.getTime())) {
        newErrors.inspectionDate = "Invalid date";
      }
    }

    if (!form.inspector.trim()) {
      newErrors.inspector = "Inspector name is required";
    }

    if (!form.riskLevel) {
      newErrors.riskLevel = "Risk level is required";
    }

    if (!isEditing && !form.opportunityId) {
      newErrors.opportunityId = "Opportunity is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setServerError("");

    try {
      const payload: Record<string, unknown> = {
        inspectionDate: new Date(form.inspectionDate).toISOString(),
        inspector: form.inspector.trim(),
        riskLevel: form.riskLevel,
        riskFactors: form.riskFactors,
        coachingNotes: form.coachingNotes,
        meddpiccGaps: form.meddpiccGaps,
        cotmAlignment: form.cotmAlignment,
        actionItems: form.actionItems
          .filter((ai) => ai.action.trim() !== "")
          .map((ai) => ({
            action: ai.action.trim(),
            owner: ai.owner.trim(),
            dueDate: ai.dueDate ? new Date(ai.dueDate).toISOString() : undefined,
          })),
      };

      if (!isEditing) {
        payload.opportunityId = form.opportunityId;
      }

      const url = isEditing
        ? `/api/inspections/${(inspection as InspectionLike & { _id: string })._id}`
        : "/api/inspections";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(data.error || "Failed to save inspection");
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

  function toggleMeddpiccGap(key: keyof MeddpiccGapsData) {
    setForm((prev) => ({
      ...prev,
      meddpiccGaps: { ...prev.meddpiccGaps, [key]: !prev.meddpiccGaps[key] },
    }));
  }

  function toggleCotmAlignment(key: keyof CotmAlignmentData) {
    setForm((prev) => ({
      ...prev,
      cotmAlignment: {
        ...prev.cotmAlignment,
        [key]: !prev.cotmAlignment[key],
      },
    }));
  }

  function addActionItem() {
    setForm((prev) => ({
      ...prev,
      actionItems: [
        ...prev.actionItems,
        { action: "", owner: "", dueDate: "" },
      ],
    }));
  }

  function removeActionItem(index: number) {
    setForm((prev) => ({
      ...prev,
      actionItems: prev.actionItems.filter((_, i) => i !== index),
    }));
  }

  function updateActionItem(
    index: number,
    field: keyof ActionItemData,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      actionItems: prev.actionItems.map((ai, i) =>
        i === index ? { ...ai, [field]: value } : ai
      ),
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
            {isEditing ? "Edit Inspection" : "New Deal Inspection"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DialogBody className="max-h-[70vh] overflow-y-auto space-y-5">
            {/* Opportunity picker (hidden if locked or editing) */}
            {!isEditing && !lockedOpportunityId && (
              <div ref={opportunitySearchRef} className="relative flex flex-col gap-1.5">
                <Label>Opportunity *</Label>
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
                    {opportunityOptions.map((opp) => (
                      <button
                        key={opp._id}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            opportunityId: opp._id,
                            opportunitySearch: opp.name,
                          }));
                          setShowOpportunityDropdown(false);
                          // Fetch MEDDPICC state for the selected opportunity and pre-populate checkboxes
                          fetchMeddpiccRef(opp._id);
                        }}
                        className="w-full px-3 py-2 text-left text-sm text-zinc-900 hover:bg-zinc-100"
                      >
                        {opp.name}
                      </button>
                    ))}
                  </div>
                )}
                {errors.opportunityId && (
                  <p className="text-sm text-red-600" role="alert">
                    {errors.opportunityId}
                  </p>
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

            {/* Inspection Date */}
            <div>
              <Label htmlFor="inspection-date">Inspection Date *</Label>
              <input
                id="inspection-date"
                type="date"
                value={form.inspectionDate}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    inspectionDate: e.target.value,
                  }))
                }
                className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                aria-invalid={errors.inspectionDate ? "true" : undefined}
              />
              {errors.inspectionDate && (
                <p className="mt-1 text-sm text-red-600" role="alert">
                  {errors.inspectionDate}
                </p>
              )}
            </div>

            {/* Inspector */}
            <div>
              <Label htmlFor="inspector">Inspector *</Label>
              <Input
                id="inspector"
                value={form.inspector}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, inspector: e.target.value }))
                }
                placeholder="Inspector name"
                error={errors.inspector}
              />
            </div>

            {/* Risk Level */}
            <Select
              label="Deal Risk *"
              value={form.riskLevel}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, riskLevel: e.target.value }))
              }
              options={RISK_LEVELS.map((r) => ({
                value: r,
                label: r.charAt(0).toUpperCase() + r.slice(1),
              }))}
              placeholder="Select risk level"
              error={errors.riskLevel}
            />

            {/* Risk Factors */}
            <div>
              <Label htmlFor="risk-factors">Risk Factors</Label>
              <Textarea
                id="risk-factors"
                value={form.riskFactors}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, riskFactors: e.target.value }))
                }
                rows={3}
                placeholder="Describe the main risk factors..."
              />
            </div>

            {/* Coaching Notes */}
            <div>
              <Label htmlFor="coaching-notes">Coaching Notes</Label>
              <Textarea
                id="coaching-notes"
                value={form.coachingNotes}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    coachingNotes: e.target.value,
                  }))
                }
                rows={3}
                placeholder="Coaching observations and recommendations..."
              />
            </div>

            {/* MEDDPICC Reference from Opportunity */}
            {meddpiccRef && (
              <div className="rounded-md border border-blue-200 bg-blue-50 p-4">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">
                  Opportunity MEDDPICC State (Reference)
                </h4>
                <p className="text-xs text-blue-600 mb-2">
                  Current MEDDPICC scores from the opportunity. Checkboxes below have been pre-populated based on scored components.
                </p>
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                  {[
                    { key: "metrics", label: "M" },
                    { key: "economicBuyer", label: "E" },
                    { key: "decisionCriteria", label: "D" },
                    { key: "decisionProcess", label: "D" },
                    { key: "paperProcess", label: "P" },
                    { key: "implicatePain", label: "I" },
                    { key: "champion", label: "C" },
                    { key: "competition", label: "C" },
                  ].map(({ key, label }) => {
                    const comp = meddpiccRef[key] as { score?: number } | undefined;
                    const score = comp?.score ?? 0;
                    return (
                      <div
                        key={key}
                        className={`flex items-center gap-1 rounded px-2 py-1 text-xs ${score > 0 ? "bg-emerald-100 text-emerald-800" : "bg-zinc-100 text-zinc-500"}`}
                      >
                        <span className="font-bold">{label}</span>
                        <span>{key.replace(/([A-Z])/g, " $1").trim()}</span>
                        <span className="ml-auto font-mono">{score}/10</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MEDDPICC Gaps */}
            <fieldset className="rounded-md border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                MEDDPICC Gap Analysis
              </legend>
              <p className="mb-3 text-xs text-zinc-500">
                Check the items that have been addressed on this deal.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MEDDPICC_GAP_LABELS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 text-sm text-zinc-900 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.meddpiccGaps[key]}
                      onChange={() => toggleMeddpiccGap(key)}
                      className="rounded border-zinc-300"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* CoTM Alignment */}
            <fieldset className="rounded-md border border-zinc-200 p-4">
              <legend className="px-1 text-sm font-semibold text-zinc-700">
                Command of the Message Alignment
              </legend>
              <p className="mb-3 text-xs text-zinc-500">
                Check the CoTM elements that are in place on this deal.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {COTM_ALIGNMENT_LABELS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 text-sm text-zinc-900 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.cotmAlignment[key]}
                      onChange={() => toggleCotmAlignment(key)}
                      className="rounded border-zinc-300"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Action Items */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label>Action Items</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addActionItem}
                >
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </div>
              {form.actionItems.length === 0 ? (
                <p className="text-sm text-zinc-500 italic">
                  No action items yet
                </p>
              ) : (
                <div className="space-y-3">
                  {form.actionItems.map((ai, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-start gap-2 rounded-md border border-zinc-200 p-3"
                    >
                      <div className="flex-1 min-w-[200px]">
                        <Input
                          value={ai.action}
                          onChange={(e) =>
                            updateActionItem(idx, "action", e.target.value)
                          }
                          placeholder="Action description"
                        />
                      </div>
                      <div className="w-[140px]">
                        <Input
                          value={ai.owner}
                          onChange={(e) =>
                            updateActionItem(idx, "owner", e.target.value)
                          }
                          placeholder="Owner"
                        />
                      </div>
                      <div className="w-[160px]">
                        <input
                          type="date"
                          value={ai.dueDate}
                          onChange={(e) =>
                            updateActionItem(idx, "dueDate", e.target.value)
                          }
                          className="flex h-10 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeActionItem(idx)}
                        aria-label="Remove action item"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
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
                  : "Create Inspection"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
