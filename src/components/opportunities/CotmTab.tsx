"use client";

import React, { useState, useCallback } from "react";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { DIFFERENTIATION_LEVELS } from "@/types";
import type {
  ICotm,
  ICotmCapability,
  ICotmPbo,
  ICotmNc,
  ICotmMetric,
  DifferentiationLevel,
} from "@/types";

// ============================================================================
// Types
// ============================================================================

interface CotmTabProps {
  opportunityId: string;
  cotm: ICotm;
  onUpdate: () => void;
}

type SectionKey =
  | "capabilities"
  | "pbos"
  | "ncs"
  | "metrics"
  | "beforeScenario"
  | "afterScenario"
  | "discoveryQuestions";

interface ArrayOperation {
  operation: "add" | "edit" | "remove" | "set";
  item?: unknown;
  items?: unknown[];
  index?: number;
}

// ============================================================================
// Constants
// ============================================================================

const SECTION_LABELS: Record<SectionKey, { icon: string; name: string }> = {
  capabilities: { icon: "🎯", name: "Required Capabilities" },
  pbos: { icon: "📈", name: "Positive Business Outcomes" },
  ncs: { icon: "⚠️", name: "Negative Consequences" },
  metrics: { icon: "📊", name: "Metrics / Measures" },
  beforeScenario: { icon: "📋", name: "Before Scenario" },
  afterScenario: { icon: "🚀", name: "After Scenario" },
  discoveryQuestions: { icon: "❓", name: "Discovery Questions" },
};

function getDifferentiationColor(level: DifferentiationLevel): string {
  switch (level) {
    case "Unique":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "Advantage":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "Parity":
      return "bg-zinc-100 text-zinc-600 border-zinc-200";
    default:
      return "bg-zinc-100 text-zinc-600 border-zinc-200";
  }
}

// ============================================================================
// CollapsibleSection component
// ============================================================================

function CollapsibleSection({
  sectionKey,
  expanded,
  onToggle,
  itemCount,
  children,
}: {
  sectionKey: SectionKey;
  expanded: boolean;
  onToggle: () => void;
  itemCount?: number;
  children: React.ReactNode;
}) {
  const label = SECTION_LABELS[sectionKey];

  return (
    <Card className="overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between p-4 text-left hover:bg-zinc-50 transition-colors"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-zinc-500 shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" />
          )}
          <div className="flex items-center gap-2">
            <span className="text-lg">{label.icon}</span>
            <span className="text-sm font-semibold text-zinc-900">
              {label.name}
            </span>
          </div>
        </div>
        {itemCount !== undefined && (
          <Badge variant="outline" className="text-xs">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </Badge>
        )}
      </button>
      {expanded && (
        <CardContent className="border-t border-zinc-100 pt-4">
          {children}
        </CardContent>
      )}
    </Card>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function CotmTab({
  opportunityId,
  cotm,
  onUpdate,
}: CotmTabProps) {
  const [expandedSections, setExpandedSections] = useState<Set<SectionKey>>(
    new Set()
  );
  const [saving, setSaving] = useState<SectionKey | null>(null);
  const [saveError, setSaveError] = useState("");

  const toggleSection = useCallback((key: SectionKey) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const saveCotm = useCallback(
    async (data: Record<string, unknown>) => {
      const sectionKey = Object.keys(data)[0] as SectionKey;
      setSaving(sectionKey);
      setSaveError("");
      try {
        const res = await fetch(
          `/api/opportunities/${opportunityId}/cotm`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
        if (!res.ok) {
          const errData = await res.json();
          setSaveError(errData.error || "Failed to save");
          return;
        }
        onUpdate();
      } catch {
        setSaveError("Network error. Please try again.");
      } finally {
        setSaving(null);
      }
    },
    [opportunityId, onUpdate]
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            <CardTitle className="text-lg">Command of the Message</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-500">
            Define the value framework for this opportunity — required
            capabilities, business outcomes, consequences, and discovery
            questions to drive the sales process.
          </p>
        </CardContent>
      </Card>

      {saveError && (
        <div
          className="rounded-md bg-red-50 p-3 text-sm text-red-600"
          role="alert"
        >
          {saveError}
        </div>
      )}

      {/* Required Capabilities */}
      <CollapsibleSection
        sectionKey="capabilities"
        expanded={expandedSections.has("capabilities")}
        onToggle={() => toggleSection("capabilities")}
        itemCount={cotm.capabilities.length}
      >
        <CapabilitiesSection
          capabilities={cotm.capabilities}
          saving={saving === "capabilities"}
          onSave={saveCotm}
        />
      </CollapsibleSection>

      {/* Positive Business Outcomes */}
      <CollapsibleSection
        sectionKey="pbos"
        expanded={expandedSections.has("pbos")}
        onToggle={() => toggleSection("pbos")}
        itemCount={cotm.pbos.length}
      >
        <PbosSection
          pbos={cotm.pbos}
          saving={saving === "pbos"}
          onSave={saveCotm}
        />
      </CollapsibleSection>

      {/* Negative Consequences */}
      <CollapsibleSection
        sectionKey="ncs"
        expanded={expandedSections.has("ncs")}
        onToggle={() => toggleSection("ncs")}
        itemCount={cotm.ncs.length}
      >
        <NcsSection
          ncs={cotm.ncs}
          saving={saving === "ncs"}
          onSave={saveCotm}
        />
      </CollapsibleSection>

      {/* Metrics / Measures */}
      <CollapsibleSection
        sectionKey="metrics"
        expanded={expandedSections.has("metrics")}
        onToggle={() => toggleSection("metrics")}
        itemCount={cotm.metrics.length}
      >
        <MetricsSection
          metrics={cotm.metrics}
          saving={saving === "metrics"}
          onSave={saveCotm}
        />
      </CollapsibleSection>

      {/* Before Scenario */}
      <CollapsibleSection
        sectionKey="beforeScenario"
        expanded={expandedSections.has("beforeScenario")}
        onToggle={() => toggleSection("beforeScenario")}
      >
        <ScenarioSection
          label="Before Scenario"
          description="Describe the customer's current state — pain points, inefficiencies, and challenges they face today."
          field="beforeScenario"
          value={cotm.beforeScenario}
          saving={saving === "beforeScenario"}
          onSave={saveCotm}
        />
      </CollapsibleSection>

      {/* After Scenario */}
      <CollapsibleSection
        sectionKey="afterScenario"
        expanded={expandedSections.has("afterScenario")}
        onToggle={() => toggleSection("afterScenario")}
      >
        <ScenarioSection
          label="After Scenario"
          description="Describe the desired future state — how the customer's world improves with your solution."
          field="afterScenario"
          value={cotm.afterScenario}
          saving={saving === "afterScenario"}
          onSave={saveCotm}
        />
      </CollapsibleSection>

      {/* Discovery Questions */}
      <CollapsibleSection
        sectionKey="discoveryQuestions"
        expanded={expandedSections.has("discoveryQuestions")}
        onToggle={() => toggleSection("discoveryQuestions")}
        itemCount={cotm.discoveryQuestions.length}
      >
        <DiscoveryQuestionsSection
          questions={cotm.discoveryQuestions}
          saving={saving === "discoveryQuestions"}
          onSave={saveCotm}
        />
      </CollapsibleSection>
    </div>
  );
}

// ============================================================================
// Required Capabilities Section
// ============================================================================

function CapabilitiesSection({
  capabilities,
  saving,
  onSave,
}: {
  capabilities: ICotmCapability[];
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [items, setItems] = useState<ICotmCapability[]>(capabilities);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [newCapability, setNewCapability] = useState("");
  const [newLevel, setNewLevel] = useState<DifferentiationLevel>("Unique");
  const [editCapability, setEditCapability] = useState("");
  const [editLevel, setEditLevel] = useState<DifferentiationLevel>("Unique");
  const [showAddForm, setShowAddForm] = useState(false);

  function handleAdd() {
    if (!newCapability.trim()) return;
    const updated = [
      ...items,
      { capability: newCapability.trim(), differentiationLevel: newLevel },
    ];
    setItems(updated);
    const ops: ArrayOperation[] = [
      {
        operation: "add",
        item: { capability: newCapability.trim(), differentiationLevel: newLevel },
      },
    ];
    onSave({ capabilities: ops });
    setNewCapability("");
    setNewLevel("Unique");
    setShowAddForm(false);
  }

  function handleStartEdit(idx: number) {
    setEditingIdx(idx);
    setEditCapability(items[idx].capability);
    setEditLevel(items[idx].differentiationLevel);
  }

  function handleSaveEdit(idx: number) {
    if (!editCapability.trim()) return;
    const updated = items.map((item, i) =>
      i === idx
        ? { capability: editCapability.trim(), differentiationLevel: editLevel }
        : item
    );
    setItems(updated);
    const ops: ArrayOperation[] = [
      {
        operation: "edit",
        index: idx,
        item: { capability: editCapability.trim(), differentiationLevel: editLevel },
      },
    ];
    onSave({ capabilities: ops });
    setEditingIdx(null);
  }

  function handleDelete(idx: number) {
    const updated = items.filter((_, i) => i !== idx);
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "remove", index: idx }];
    onSave({ capabilities: ops });
    if (editingIdx === idx) setEditingIdx(null);
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && !showAddForm && (
        <p className="text-sm text-zinc-500">
          No required capabilities added yet.
        </p>
      )}

      {items.map((cap, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between rounded-md border border-zinc-200 p-3"
        >
          {editingIdx === idx ? (
            <div className="flex flex-1 items-center gap-2">
              <Input
                value={editCapability}
                onChange={(e) => setEditCapability(e.target.value)}
                placeholder="Capability name"
                className="flex-1"
              />
              <Select
                value={editLevel}
                onChange={(e) =>
                  setEditLevel(e.target.value as DifferentiationLevel)
                }
                options={DIFFERENTIATION_LEVELS.map((l) => ({
                  value: l,
                  label: l,
                }))}
                className="w-32"
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => handleSaveEdit(idx)}
                disabled={saving}
              >
                <Check className="h-4 w-4 text-emerald-600" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setEditingIdx(null)}
              >
                <X className="h-4 w-4 text-zinc-500" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-900">{cap.capability}</span>
                <Badge
                  variant="outline"
                  className={getDifferentiationColor(cap.differentiationLevel)}
                >
                  {cap.differentiationLevel}
                </Badge>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleStartEdit(idx)}
                >
                  <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleDelete(idx)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>
            </>
          )}
        </div>
      ))}

      {showAddForm && (
        <div className="rounded-md border border-dashed border-zinc-300 p-3 space-y-2">
          <Input
            label="Capability Name"
            value={newCapability}
            onChange={(e) => setNewCapability(e.target.value)}
            placeholder="e.g., Real-time analytics dashboard"
          />
          <Select
            label="Differentiation Level"
            value={newLevel}
            onChange={(e) =>
              setNewLevel(e.target.value as DifferentiationLevel)
            }
            options={DIFFERENTIATION_LEVELS.map((l) => ({
              value: l,
              label: l,
            }))}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAdd} disabled={saving}>
              {saving ? "Saving…" : "Add"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowAddForm(false);
                setNewCapability("");
                setNewLevel("Unique");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {!showAddForm && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="h-4 w-4" />
          Add Capability
        </Button>
      )}
    </div>
  );
}

// ============================================================================
// Positive Business Outcomes Section
// ============================================================================

function PbosSection({
  pbos,
  saving,
  onSave,
}: {
  pbos: ICotmPbo[];
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [items, setItems] = useState<ICotmPbo[]>(pbos);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<ICotmPbo>({
    outcome: "",
    metric: "",
    targetValue: "",
    timeframe: "",
  });

  function handleAdd() {
    if (!formData.outcome.trim()) return;
    const newItem = {
      outcome: formData.outcome.trim(),
      metric: formData.metric.trim(),
      targetValue: formData.targetValue.trim(),
      timeframe: formData.timeframe.trim(),
    };
    const updated = [...items, newItem];
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "add", item: newItem }];
    onSave({ pbos: ops });
    setFormData({ outcome: "", metric: "", targetValue: "", timeframe: "" });
    setShowAddForm(false);
  }

  function handleStartEdit(idx: number) {
    setEditingIdx(idx);
    setFormData({ ...items[idx] });
  }

  function handleSaveEdit(idx: number) {
    if (!formData.outcome.trim()) return;
    const editedItem = {
      outcome: formData.outcome.trim(),
      metric: formData.metric.trim(),
      targetValue: formData.targetValue.trim(),
      timeframe: formData.timeframe.trim(),
    };
    const updated = items.map((item, i) => (i === idx ? editedItem : item));
    setItems(updated);
    const ops: ArrayOperation[] = [
      { operation: "edit", index: idx, item: editedItem },
    ];
    onSave({ pbos: ops });
    setEditingIdx(null);
  }

  function handleDelete(idx: number) {
    const updated = items.filter((_, i) => i !== idx);
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "remove", index: idx }];
    onSave({ pbos: ops });
    if (editingIdx === idx) setEditingIdx(null);
  }

  function renderForm(onSubmit: () => void, submitLabel: string) {
    return (
      <div className="rounded-md border border-dashed border-zinc-300 p-3 space-y-2">
        <Input
          label="Outcome Description"
          value={formData.outcome}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, outcome: e.target.value }))
          }
          placeholder="e.g., Increase revenue by reducing churn"
        />
        <div className="grid grid-cols-3 gap-2">
          <Input
            label="Metric"
            value={formData.metric}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, metric: e.target.value }))
            }
            placeholder="e.g., Churn rate"
          />
          <Input
            label="Target Value"
            value={formData.targetValue}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, targetValue: e.target.value }))
            }
            placeholder="e.g., < 5%"
          />
          <Input
            label="Timeframe"
            value={formData.timeframe}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, timeframe: e.target.value }))
            }
            placeholder="e.g., 6 months"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={onSubmit} disabled={saving}>
            {saving ? "Saving…" : submitLabel}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setShowAddForm(false);
              setEditingIdx(null);
              setFormData({ outcome: "", metric: "", targetValue: "", timeframe: "" });
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && !showAddForm && (
        <p className="text-sm text-zinc-500">
          No positive business outcomes added yet.
        </p>
      )}

      {items.map((pbo, idx) => (
        <div key={idx}>
          {editingIdx === idx ? (
            renderForm(() => handleSaveEdit(idx), "Save")
          ) : (
            <div className="rounded-md border border-zinc-200 p-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-900">
                    {pbo.outcome}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
                    {pbo.metric && (
                      <span>
                        <span className="font-medium">Metric:</span>{" "}
                        {pbo.metric}
                      </span>
                    )}
                    {pbo.targetValue && (
                      <span>
                        <span className="font-medium">Target:</span>{" "}
                        {pbo.targetValue}
                      </span>
                    )}
                    {pbo.timeframe && (
                      <span>
                        <span className="font-medium">Timeframe:</span>{" "}
                        {pbo.timeframe}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleStartEdit(idx)}
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleDelete(idx)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {showAddForm &&
        editingIdx === null &&
        renderForm(handleAdd, "Add")}

      {!showAddForm && editingIdx === null && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="h-4 w-4" />
          Add Outcome
        </Button>
      )}
    </div>
  );
}

// ============================================================================
// Negative Consequences Section
// ============================================================================

function NcsSection({
  ncs,
  saving,
  onSave,
}: {
  ncs: ICotmNc[];
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [items, setItems] = useState<ICotmNc[]>(ncs);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<ICotmNc>({
    consequence: "",
    impactArea: "",
    estimatedCost: "",
  });

  function handleAdd() {
    if (!formData.consequence.trim()) return;
    const newItem = {
      consequence: formData.consequence.trim(),
      impactArea: formData.impactArea.trim(),
      estimatedCost: formData.estimatedCost.trim(),
    };
    const updated = [...items, newItem];
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "add", item: newItem }];
    onSave({ ncs: ops });
    setFormData({ consequence: "", impactArea: "", estimatedCost: "" });
    setShowAddForm(false);
  }

  function handleStartEdit(idx: number) {
    setEditingIdx(idx);
    setFormData({ ...items[idx] });
  }

  function handleSaveEdit(idx: number) {
    if (!formData.consequence.trim()) return;
    const editedItem = {
      consequence: formData.consequence.trim(),
      impactArea: formData.impactArea.trim(),
      estimatedCost: formData.estimatedCost.trim(),
    };
    const updated = items.map((item, i) => (i === idx ? editedItem : item));
    setItems(updated);
    const ops: ArrayOperation[] = [
      { operation: "edit", index: idx, item: editedItem },
    ];
    onSave({ ncs: ops });
    setEditingIdx(null);
  }

  function handleDelete(idx: number) {
    const updated = items.filter((_, i) => i !== idx);
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "remove", index: idx }];
    onSave({ ncs: ops });
    if (editingIdx === idx) setEditingIdx(null);
  }

  function renderForm(onSubmit: () => void, submitLabel: string) {
    return (
      <div className="rounded-md border border-dashed border-zinc-300 p-3 space-y-2">
        <Input
          label="Consequence Description"
          value={formData.consequence}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, consequence: e.target.value }))
          }
          placeholder="e.g., Continued revenue loss from manual processes"
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            label="Impact Area"
            value={formData.impactArea}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, impactArea: e.target.value }))
            }
            placeholder="e.g., Operations"
          />
          <Input
            label="Estimated Cost"
            value={formData.estimatedCost}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                estimatedCost: e.target.value,
              }))
            }
            placeholder="e.g., $500K annually"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={onSubmit} disabled={saving}>
            {saving ? "Saving…" : submitLabel}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setShowAddForm(false);
              setEditingIdx(null);
              setFormData({ consequence: "", impactArea: "", estimatedCost: "" });
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && !showAddForm && (
        <p className="text-sm text-zinc-500">
          No negative consequences added yet.
        </p>
      )}

      {items.map((nc, idx) => (
        <div key={idx}>
          {editingIdx === idx ? (
            renderForm(() => handleSaveEdit(idx), "Save")
          ) : (
            <div className="rounded-md border border-zinc-200 p-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-900">
                    {nc.consequence}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
                    {nc.impactArea && (
                      <span>
                        <span className="font-medium">Impact:</span>{" "}
                        {nc.impactArea}
                      </span>
                    )}
                    {nc.estimatedCost && (
                      <span>
                        <span className="font-medium">Cost:</span>{" "}
                        {nc.estimatedCost}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleStartEdit(idx)}
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleDelete(idx)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {showAddForm &&
        editingIdx === null &&
        renderForm(handleAdd, "Add")}

      {!showAddForm && editingIdx === null && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="h-4 w-4" />
          Add Consequence
        </Button>
      )}
    </div>
  );
}

// ============================================================================
// Metrics / Measures Section
// ============================================================================

function MetricsSection({
  metrics,
  saving,
  onSave,
}: {
  metrics: ICotmMetric[];
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [items, setItems] = useState<ICotmMetric[]>(metrics);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<ICotmMetric>({
    metric: "",
    beforeValue: "",
    afterValue: "",
  });

  function computeDelta(before: string, after: string): string | null {
    const b = parseFloat(before);
    const a = parseFloat(after);
    if (isNaN(b) || isNaN(a)) return null;
    const delta = a - b;
    const prefix = delta >= 0 ? "+" : "";
    return `${prefix}${delta}`;
  }

  function handleAdd() {
    if (!formData.metric.trim()) return;
    const newItem = {
      metric: formData.metric.trim(),
      beforeValue: formData.beforeValue.trim(),
      afterValue: formData.afterValue.trim(),
    };
    const updated = [...items, newItem];
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "add", item: newItem }];
    onSave({ metrics: ops });
    setFormData({ metric: "", beforeValue: "", afterValue: "" });
    setShowAddForm(false);
  }

  function handleStartEdit(idx: number) {
    setEditingIdx(idx);
    setFormData({ ...items[idx] });
  }

  function handleSaveEdit(idx: number) {
    if (!formData.metric.trim()) return;
    const editedItem = {
      metric: formData.metric.trim(),
      beforeValue: formData.beforeValue.trim(),
      afterValue: formData.afterValue.trim(),
    };
    const updated = items.map((item, i) => (i === idx ? editedItem : item));
    setItems(updated);
    const ops: ArrayOperation[] = [
      { operation: "edit", index: idx, item: editedItem },
    ];
    onSave({ metrics: ops });
    setEditingIdx(null);
  }

  function handleDelete(idx: number) {
    const updated = items.filter((_, i) => i !== idx);
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "remove", index: idx }];
    onSave({ metrics: ops });
    if (editingIdx === idx) setEditingIdx(null);
  }

  function renderForm(onSubmit: () => void, submitLabel: string) {
    return (
      <div className="rounded-md border border-dashed border-zinc-300 p-3 space-y-2">
        <Input
          label="Metric Name"
          value={formData.metric}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, metric: e.target.value }))
          }
          placeholder="e.g., Customer response time"
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            label="Before Value"
            value={formData.beforeValue}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                beforeValue: e.target.value,
              }))
            }
            placeholder="e.g., 48 hours"
          />
          <Input
            label="After Value"
            value={formData.afterValue}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                afterValue: e.target.value,
              }))
            }
            placeholder="e.g., 4 hours"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={onSubmit} disabled={saving}>
            {saving ? "Saving…" : submitLabel}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setShowAddForm(false);
              setEditingIdx(null);
              setFormData({ metric: "", beforeValue: "", afterValue: "" });
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && !showAddForm && (
        <p className="text-sm text-zinc-500">
          No metrics or measures added yet.
        </p>
      )}

      {items.map((m, idx) => (
        <div key={idx}>
          {editingIdx === idx ? (
            renderForm(() => handleSaveEdit(idx), "Save")
          ) : (
            <div className="rounded-md border border-zinc-200 p-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-900">
                    {m.metric}
                  </p>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-zinc-500">
                      <span className="font-medium">Before:</span>{" "}
                      {m.beforeValue || "—"}
                    </span>
                    <span className="text-zinc-400">→</span>
                    <span className="text-zinc-500">
                      <span className="font-medium">After:</span>{" "}
                      {m.afterValue || "—"}
                    </span>
                    {(() => {
                      const delta = computeDelta(m.beforeValue, m.afterValue);
                      if (delta === null) return null;
                      const isPositive = delta.startsWith("+");
                      return (
                        <Badge
                          variant="outline"
                          className={
                            isPositive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }
                        >
                          Δ {delta}
                        </Badge>
                      );
                    })()}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleStartEdit(idx)}
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleDelete(idx)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      {showAddForm &&
        editingIdx === null &&
        renderForm(handleAdd, "Add")}

      {!showAddForm && editingIdx === null && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="h-4 w-4" />
          Add Metric
        </Button>
      )}
    </div>
  );
}

// ============================================================================
// Before/After Scenario Section
// ============================================================================

function ScenarioSection({
  label,
  description,
  field,
  value,
  saving,
  onSave,
}: {
  label: string;
  description: string;
  field: "beforeScenario" | "afterScenario";
  value: string;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [text, setText] = useState(value);
  const [isDirty, setIsDirty] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setText(e.target.value);
    setIsDirty(true);
  }

  function handleSave() {
    onSave({ [field]: text });
    setIsDirty(false);
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-zinc-500">{description}</p>
      <Textarea
        label={label}
        value={text}
        onChange={handleChange}
        placeholder={
          field === "beforeScenario"
            ? "Describe the current state, pain points, and challenges…"
            : "Describe the desired future state with your solution…"
        }
        rows={5}
      />
      <Button
        size="sm"
        onClick={handleSave}
        disabled={saving || !isDirty}
      >
        {saving ? "Saving…" : "Save"}
      </Button>
    </div>
  );
}

// ============================================================================
// Discovery Questions Section (with reorder)
// ============================================================================

function DiscoveryQuestionsSection({
  questions,
  saving,
  onSave,
}: {
  questions: string[];
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [items, setItems] = useState<string[]>(questions);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  function persistOrder(updated: string[]) {
    setItems(updated);
    const ops: ArrayOperation[] = [{ operation: "set", items: updated }];
    onSave({ discoveryQuestions: ops });
  }

  function handleAdd() {
    if (!newQuestion.trim()) return;
    const updated = [...items, newQuestion.trim()];
    persistOrder(updated);
    setNewQuestion("");
    setShowAddForm(false);
  }

  function handleStartEdit(idx: number) {
    setEditingIdx(idx);
    setEditText(items[idx]);
  }

  function handleSaveEdit(idx: number) {
    if (!editText.trim()) return;
    const updated = items.map((q, i) => (i === idx ? editText.trim() : q));
    persistOrder(updated);
    setEditingIdx(null);
  }

  function handleDelete(idx: number) {
    const updated = items.filter((_, i) => i !== idx);
    persistOrder(updated);
    if (editingIdx === idx) setEditingIdx(null);
  }

  function handleMoveUp(idx: number) {
    if (idx <= 0) return;
    const updated = [...items];
    [updated[idx - 1], updated[idx]] = [updated[idx], updated[idx - 1]];
    persistOrder(updated);
  }

  function handleMoveDown(idx: number) {
    if (idx >= items.length - 1) return;
    const updated = [...items];
    [updated[idx], updated[idx + 1]] = [updated[idx + 1], updated[idx]];
    persistOrder(updated);
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && !showAddForm && (
        <p className="text-sm text-zinc-500">
          No discovery questions added yet.
        </p>
      )}

      {items.map((question, idx) => (
        <div
          key={idx}
          className="flex items-center gap-2 rounded-md border border-zinc-200 p-3"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-medium text-zinc-600">
            {idx + 1}
          </span>

          {editingIdx === idx ? (
            <div className="flex flex-1 items-center gap-2">
              <Input
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="Question text"
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => handleSaveEdit(idx)}
                disabled={saving}
              >
                <Check className="h-4 w-4 text-emerald-600" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setEditingIdx(null)}
              >
                <X className="h-4 w-4 text-zinc-500" />
              </Button>
            </div>
          ) : (
            <>
              <span className="flex-1 text-sm text-zinc-900">{question}</span>
              <div className="flex items-center gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleMoveUp(idx)}
                  disabled={idx === 0}
                  title="Move up"
                >
                  <ArrowUp className="h-3.5 w-3.5 text-zinc-500" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleMoveDown(idx)}
                  disabled={idx === items.length - 1}
                  title="Move down"
                >
                  <ArrowDown className="h-3.5 w-3.5 text-zinc-500" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleStartEdit(idx)}
                >
                  <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleDelete(idx)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>
            </>
          )}
        </div>
      ))}

      {showAddForm && (
        <div className="rounded-md border border-dashed border-zinc-300 p-3 space-y-2">
          <Input
            label="Question"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="e.g., What happens if you don't solve this problem in the next 6 months?"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAdd} disabled={saving}>
              {saving ? "Saving…" : "Add"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowAddForm(false);
                setNewQuestion("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {!showAddForm && editingIdx === null && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="h-4 w-4" />
          Add Question
        </Button>
      )}
    </div>
  );
}
