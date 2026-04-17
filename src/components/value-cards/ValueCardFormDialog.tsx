"use client";

import React, { useState, useEffect, useRef } from "react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pencil, Check } from "lucide-react";
import { DIFFERENTIATION_LEVELS, type DifferentiationLevel } from "@/types";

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
  differentiationLevel: DifferentiationLevel;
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

interface ValueCardFormData {
  solutionName: string;
  elevatorPitch: string;
  problemsWeSolve: ProblemEntry[];
  requiredCapabilities: CapabilityEntry[];
  pbos: PboEntry[];
  ncs: NcEntry[];
  proofPoints: ProofPointEntry[];
  trapSettingQuestions: string[];
  competitiveDifferentiators: DifferentiatorEntry[];
}

interface ValueCardFormErrors {
  solutionName?: string;
}

export interface ValueCardLike {
  _id?: string;
  solutionName?: string;
  elevatorPitch?: string;
  problemsWeSolve?: ProblemEntry[];
  requiredCapabilities?: CapabilityEntry[];
  pbos?: PboEntry[];
  ncs?: NcEntry[];
  proofPoints?: ProofPointEntry[];
  trapSettingQuestions?: string[];
  competitiveDifferentiators?: DifferentiatorEntry[];
}

interface ValueCardFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card?: ValueCardLike | null;
  onSuccess: () => void;
}

// ============================================================================
// Helpers
// ============================================================================

function getInitialFormData(card?: ValueCardLike | null): ValueCardFormData {
  if (card) {
    return {
      solutionName: card.solutionName || "",
      elevatorPitch: card.elevatorPitch || "",
      problemsWeSolve: card.problemsWeSolve || [],
      requiredCapabilities: card.requiredCapabilities || [],
      pbos: card.pbos || [],
      ncs: card.ncs || [],
      proofPoints: card.proofPoints || [],
      trapSettingQuestions: card.trapSettingQuestions || [],
      competitiveDifferentiators: card.competitiveDifferentiators || [],
    };
  }
  return {
    solutionName: "",
    elevatorPitch: "",
    problemsWeSolve: [],
    requiredCapabilities: [],
    pbos: [],
    ncs: [],
    proofPoints: [],
    trapSettingQuestions: [],
    competitiveDifferentiators: [],
  };
}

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

// ============================================================================
// Generic Array Section Sub-Components
// ============================================================================

function ArraySectionHeader({
  title,
  onAdd,
}: {
  title: string;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-semibold text-zinc-700">{title}</h3>
      <Button type="button" variant="outline" size="sm" onClick={onAdd}>
        <Plus className="h-3 w-3" />
        Add
      </Button>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function ValueCardFormDialog({
  open,
  onOpenChange,
  card,
  onSuccess,
}: ValueCardFormDialogProps) {
  const isEditing = !!card;
  const [form, setForm] = useState<ValueCardFormData>(() =>
    getInitialFormData(card)
  );
  const [errors, setErrors] = useState<ValueCardFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  // Inline editing state
  const [editingIdx, setEditingIdx] = useState<{
    section: string;
    index: number;
  } | null>(null);

  const prevOpenRef = useRef(false);

  useEffect(() => {
    const wasOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;

    if (wasOpened) {
      setForm(getInitialFormData(card));
      setErrors({});
      setServerError("");
      setEditingIdx(null);
    }
  }, [open, card]);

  function validate(): boolean {
    const newErrors: ValueCardFormErrors = {};
    if (!form.solutionName.trim()) {
      newErrors.solutionName = "Solution name is required";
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
      const payload = {
        solutionName: form.solutionName.trim(),
        elevatorPitch: form.elevatorPitch.trim(),
        problemsWeSolve: form.problemsWeSolve,
        requiredCapabilities: form.requiredCapabilities,
        pbos: form.pbos,
        ncs: form.ncs,
        proofPoints: form.proofPoints,
        trapSettingQuestions: form.trapSettingQuestions.filter((q) => q.trim()),
        competitiveDifferentiators: form.competitiveDifferentiators,
      };

      const url = isEditing
        ? `/api/value-cards/${(card as ValueCardLike & { _id: string })._id}`
        : "/api/value-cards";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(data.error || "Failed to save value card");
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

  // ---- Problems We Solve ----
  function addProblem() {
    setForm((prev) => ({
      ...prev,
      problemsWeSolve: [
        ...prev.problemsWeSolve,
        { problem: "", persona: "", industry: "" },
      ],
    }));
    setEditingIdx({
      section: "problems",
      index: form.problemsWeSolve.length,
    });
  }

  function updateProblem(index: number, field: keyof ProblemEntry, value: string) {
    setForm((prev) => ({
      ...prev,
      problemsWeSolve: prev.problemsWeSolve.map((p, i) =>
        i === index ? { ...p, [field]: value } : p
      ),
    }));
  }

  function removeProblem(index: number) {
    setForm((prev) => ({
      ...prev,
      problemsWeSolve: prev.problemsWeSolve.filter((_, i) => i !== index),
    }));
    setEditingIdx(null);
  }

  // ---- Required Capabilities ----
  function addCapability() {
    setForm((prev) => ({
      ...prev,
      requiredCapabilities: [
        ...prev.requiredCapabilities,
        { capability: "", differentiationLevel: "Parity" as DifferentiationLevel },
      ],
    }));
    setEditingIdx({
      section: "capabilities",
      index: form.requiredCapabilities.length,
    });
  }

  function updateCapability(
    index: number,
    field: keyof CapabilityEntry,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      requiredCapabilities: prev.requiredCapabilities.map((c, i) =>
        i === index ? { ...c, [field]: value } : c
      ),
    }));
  }

  function removeCapability(index: number) {
    setForm((prev) => ({
      ...prev,
      requiredCapabilities: prev.requiredCapabilities.filter(
        (_, i) => i !== index
      ),
    }));
    setEditingIdx(null);
  }

  // ---- PBOs ----
  function addPbo() {
    setForm((prev) => ({
      ...prev,
      pbos: [...prev.pbos, { outcome: "", quantifiedExample: "" }],
    }));
    setEditingIdx({ section: "pbos", index: form.pbos.length });
  }

  function updatePbo(index: number, field: keyof PboEntry, value: string) {
    setForm((prev) => ({
      ...prev,
      pbos: prev.pbos.map((p, i) =>
        i === index ? { ...p, [field]: value } : p
      ),
    }));
  }

  function removePbo(index: number) {
    setForm((prev) => ({
      ...prev,
      pbos: prev.pbos.filter((_, i) => i !== index),
    }));
    setEditingIdx(null);
  }

  // ---- NCs ----
  function addNc() {
    setForm((prev) => ({
      ...prev,
      ncs: [...prev.ncs, { consequence: "", costOfInaction: "" }],
    }));
    setEditingIdx({ section: "ncs", index: form.ncs.length });
  }

  function updateNc(index: number, field: keyof NcEntry, value: string) {
    setForm((prev) => ({
      ...prev,
      ncs: prev.ncs.map((n, i) =>
        i === index ? { ...n, [field]: value } : n
      ),
    }));
  }

  function removeNc(index: number) {
    setForm((prev) => ({
      ...prev,
      ncs: prev.ncs.filter((_, i) => i !== index),
    }));
    setEditingIdx(null);
  }

  // ---- Proof Points ----
  function addProofPoint() {
    setForm((prev) => ({
      ...prev,
      proofPoints: [
        ...prev.proofPoints,
        { customer: "", metric: "", result: "" },
      ],
    }));
    setEditingIdx({
      section: "proofPoints",
      index: form.proofPoints.length,
    });
  }

  function updateProofPoint(
    index: number,
    field: keyof ProofPointEntry,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      proofPoints: prev.proofPoints.map((p, i) =>
        i === index ? { ...p, [field]: value } : p
      ),
    }));
  }

  function removeProofPoint(index: number) {
    setForm((prev) => ({
      ...prev,
      proofPoints: prev.proofPoints.filter((_, i) => i !== index),
    }));
    setEditingIdx(null);
  }

  // ---- Trap Setting Questions ----
  function addQuestion() {
    setForm((prev) => ({
      ...prev,
      trapSettingQuestions: [...prev.trapSettingQuestions, ""],
    }));
    setEditingIdx({
      section: "questions",
      index: form.trapSettingQuestions.length,
    });
  }

  function updateQuestion(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      trapSettingQuestions: prev.trapSettingQuestions.map((q, i) =>
        i === index ? value : q
      ),
    }));
  }

  function removeQuestion(index: number) {
    setForm((prev) => ({
      ...prev,
      trapSettingQuestions: prev.trapSettingQuestions.filter(
        (_, i) => i !== index
      ),
    }));
    setEditingIdx(null);
  }

  // ---- Competitive Differentiators ----
  function addDifferentiator() {
    setForm((prev) => ({
      ...prev,
      competitiveDifferentiators: [
        ...prev.competitiveDifferentiators,
        { us: "", competitor: "", gap: "" },
      ],
    }));
    setEditingIdx({
      section: "differentiators",
      index: form.competitiveDifferentiators.length,
    });
  }

  function updateDifferentiator(
    index: number,
    field: keyof DifferentiatorEntry,
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      competitiveDifferentiators: prev.competitiveDifferentiators.map((d, i) =>
        i === index ? { ...d, [field]: value } : d
      ),
    }));
  }

  function removeDifferentiator(index: number) {
    setForm((prev) => ({
      ...prev,
      competitiveDifferentiators: prev.competitiveDifferentiators.filter(
        (_, i) => i !== index
      ),
    }));
    setEditingIdx(null);
  }

  function isEditable(section: string, index: number) {
    return (
      editingIdx?.section === section && editingIdx?.index === index
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Value Card" : "New Value Card"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <DialogBody className="max-h-[70vh] overflow-y-auto space-y-6">
            {/* Solution Name */}
            <div>
              <Label htmlFor="solution-name">Solution Name *</Label>
              <Input
                id="solution-name"
                value={form.solutionName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    solutionName: e.target.value,
                  }))
                }
                placeholder="e.g., Cloud Analytics Platform"
                error={errors.solutionName}
              />
            </div>

            {/* Elevator Pitch */}
            <div>
              <Label htmlFor="elevator-pitch">Elevator Pitch</Label>
              <Textarea
                id="elevator-pitch"
                value={form.elevatorPitch}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    elevatorPitch: e.target.value,
                  }))
                }
                rows={3}
                placeholder="A concise description of the solution's value proposition..."
              />
            </div>

            {/* Problems We Solve */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Problems We Solve"
                onAdd={addProblem}
              />
              {form.problemsWeSolve.length === 0 && (
                <p className="text-xs text-zinc-400">
                  No problems added yet. Click &ldquo;Add&rdquo; to get started.
                </p>
              )}
              {form.problemsWeSolve.map((p, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3 space-y-2"
                >
                  {isEditable("problems", i) ? (
                    <>
                      <Input
                        value={p.problem}
                        onChange={(e) =>
                          updateProblem(i, "problem", e.target.value)
                        }
                        placeholder="Problem description"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={p.persona}
                          onChange={(e) =>
                            updateProblem(i, "persona", e.target.value)
                          }
                          placeholder="Persona (e.g., CTO)"
                        />
                        <Input
                          value={p.industry}
                          onChange={(e) =>
                            updateProblem(i, "industry", e.target.value)
                          }
                          placeholder="Industry"
                        />
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProblem(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          {p.problem || "(empty)"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {[p.persona, p.industry]
                            .filter(Boolean)
                            .join(" · ") || "No persona/industry"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({ section: "problems", index: i })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProblem(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            {/* Required Capabilities */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Required Capabilities"
                onAdd={addCapability}
              />
              {form.requiredCapabilities.length === 0 && (
                <p className="text-xs text-zinc-400">
                  No capabilities added yet.
                </p>
              )}
              {form.requiredCapabilities.map((c, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3 space-y-2"
                >
                  {isEditable("capabilities", i) ? (
                    <>
                      <Input
                        value={c.capability}
                        onChange={(e) =>
                          updateCapability(i, "capability", e.target.value)
                        }
                        placeholder="Capability description"
                      />
                      <Select
                        value={c.differentiationLevel}
                        onChange={(e) =>
                          updateCapability(
                            i,
                            "differentiationLevel",
                            e.target.value
                          )
                        }
                        options={DIFFERENTIATION_LEVELS.map((l) => ({
                          value: l,
                          label: l,
                        }))}
                        placeholder="Select level"
                      />
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCapability(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-zinc-900">
                          {c.capability || "(empty)"}
                        </span>
                        <Badge
                          variant="outline"
                          className={getDiffBadgeClass(c.differentiationLevel)}
                        >
                          {c.differentiationLevel}
                        </Badge>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({
                              section: "capabilities",
                              index: i,
                            })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCapability(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            {/* Positive Business Outcomes */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Positive Business Outcomes (PBOs)"
                onAdd={addPbo}
              />
              {form.pbos.length === 0 && (
                <p className="text-xs text-zinc-400">No PBOs added yet.</p>
              )}
              {form.pbos.map((p, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3 space-y-2"
                >
                  {isEditable("pbos", i) ? (
                    <>
                      <Input
                        value={p.outcome}
                        onChange={(e) =>
                          updatePbo(i, "outcome", e.target.value)
                        }
                        placeholder="Business outcome"
                      />
                      <Input
                        value={p.quantifiedExample}
                        onChange={(e) =>
                          updatePbo(i, "quantifiedExample", e.target.value)
                        }
                        placeholder="Quantified example (e.g., 80% reduction)"
                      />
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removePbo(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          {p.outcome || "(empty)"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {p.quantifiedExample || "No quantified example"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({ section: "pbos", index: i })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removePbo(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            {/* Negative Consequences */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Negative Consequences (NCs)"
                onAdd={addNc}
              />
              {form.ncs.length === 0 && (
                <p className="text-xs text-zinc-400">No NCs added yet.</p>
              )}
              {form.ncs.map((n, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3 space-y-2"
                >
                  {isEditable("ncs", i) ? (
                    <>
                      <Input
                        value={n.consequence}
                        onChange={(e) =>
                          updateNc(i, "consequence", e.target.value)
                        }
                        placeholder="Negative consequence"
                      />
                      <Input
                        value={n.costOfInaction}
                        onChange={(e) =>
                          updateNc(i, "costOfInaction", e.target.value)
                        }
                        placeholder="Cost of inaction"
                      />
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeNc(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          {n.consequence || "(empty)"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          Cost: {n.costOfInaction || "—"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({ section: "ncs", index: i })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeNc(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            {/* Proof Points */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Proof Points"
                onAdd={addProofPoint}
              />
              {form.proofPoints.length === 0 && (
                <p className="text-xs text-zinc-400">
                  No proof points added yet.
                </p>
              )}
              {form.proofPoints.map((p, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3 space-y-2"
                >
                  {isEditable("proofPoints", i) ? (
                    <>
                      <Input
                        value={p.customer}
                        onChange={(e) =>
                          updateProofPoint(i, "customer", e.target.value)
                        }
                        placeholder="Customer name"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={p.metric}
                          onChange={(e) =>
                            updateProofPoint(i, "metric", e.target.value)
                          }
                          placeholder="Metric"
                        />
                        <Input
                          value={p.result}
                          onChange={(e) =>
                            updateProofPoint(i, "result", e.target.value)
                          }
                          placeholder="Result"
                        />
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProofPoint(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          {p.customer || "(empty)"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {p.metric || "—"} → {p.result || "—"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({
                              section: "proofPoints",
                              index: i,
                            })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeProofPoint(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            {/* Trap Setting Questions */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Trap Setting Questions"
                onAdd={addQuestion}
              />
              {form.trapSettingQuestions.length === 0 && (
                <p className="text-xs text-zinc-400">
                  No questions added yet.
                </p>
              )}
              {form.trapSettingQuestions.map((q, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3"
                >
                  {isEditable("questions", i) ? (
                    <div className="space-y-2">
                      <Input
                        value={q}
                        onChange={(e) => updateQuestion(i, e.target.value)}
                        placeholder="Enter a trap-setting question..."
                      />
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-zinc-900">
                        {q || "(empty)"}
                      </p>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({ section: "questions", index: i })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

            {/* Competitive Differentiators */}
            <fieldset className="rounded-md border border-zinc-200 p-4 space-y-3">
              <ArraySectionHeader
                title="Competitive Differentiators"
                onAdd={addDifferentiator}
              />
              {form.competitiveDifferentiators.length === 0 && (
                <p className="text-xs text-zinc-400">
                  No differentiators added yet.
                </p>
              )}
              {form.competitiveDifferentiators.map((d, i) => (
                <div
                  key={i}
                  className="rounded border border-zinc-100 bg-zinc-50 p-3 space-y-2"
                >
                  {isEditable("differentiators", i) ? (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <Input
                          value={d.us}
                          onChange={(e) =>
                            updateDifferentiator(i, "us", e.target.value)
                          }
                          placeholder="Us (our capability)"
                        />
                        <Input
                          value={d.competitor}
                          onChange={(e) =>
                            updateDifferentiator(
                              i,
                              "competitor",
                              e.target.value
                            )
                          }
                          placeholder="Competitor"
                        />
                        <Input
                          value={d.gap}
                          onChange={(e) =>
                            updateDifferentiator(i, "gap", e.target.value)
                          }
                          placeholder="Gap / advantage"
                        />
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIdx(null)}
                        >
                          <Check className="h-3 w-3" />
                          Done
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeDifferentiator(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div className="grid grid-cols-3 gap-4 flex-1 text-sm">
                        <div>
                          <span className="text-xs font-medium text-zinc-500">
                            Us
                          </span>
                          <p className="text-zinc-900">{d.us || "—"}</p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-zinc-500">
                            Competitor
                          </span>
                          <p className="text-zinc-900">
                            {d.competitor || "—"}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs font-medium text-zinc-500">
                            Gap
                          </span>
                          <p className="text-zinc-900">{d.gap || "—"}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 ml-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEditingIdx({
                              section: "differentiators",
                              index: i,
                            })
                          }
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeDifferentiator(i)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </fieldset>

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
                  : "Create Value Card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
