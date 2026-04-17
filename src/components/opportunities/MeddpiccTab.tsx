"use client";

import React, { useState, useCallback } from "react";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  BarChart3,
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
import type {
  IMeddpicc,
  IMeddpiccMetrics,
  IMeddpiccEconomicBuyer,
  IMeddpiccDecisionCriteria,
  IMeddpiccDecisionProcess,
  IMeddpiccPaperProcess,
  IMeddpiccImplicatePain,
  IMeddpiccChampion,
  IMeddpiccCompetition,
  IDecisionCriterionItem,
  IDecisionProcessStep,
  ICompetitorEntry,
} from "@/types";
import {
  ACCESS_LEVELS,
  COMPETITIVE_POSITIONS,
  CHAMPION_STRENGTHS,
} from "@/types";

// ============================================================================
// Types
// ============================================================================

interface MeddpiccTabProps {
  opportunityId: string;
  meddpicc: IMeddpicc;
  onUpdate: () => void;
}

type ComponentKey = keyof IMeddpicc;

// ============================================================================
// Constants
// ============================================================================

const SCORE_OPTIONS = [
  { value: "0", label: "0 – Not Started" },
  { value: "1", label: "1 – Identified" },
  { value: "2", label: "2 – Confirmed" },
  { value: "3", label: "3 – Validated" },
];

const COMPONENT_LABELS: Record<ComponentKey, { letter: string; name: string }> = {
  metrics: { letter: "M", name: "Metrics" },
  economicBuyer: { letter: "E", name: "Economic Buyer" },
  decisionCriteria: { letter: "D", name: "Decision Criteria" },
  decisionProcess: { letter: "D", name: "Decision Process" },
  paperProcess: { letter: "P", name: "Paper Process" },
  implicatePain: { letter: "I", name: "Implicate Pain" },
  champion: { letter: "C", name: "Champion" },
  competition: { letter: "C", name: "Competition" },
};

const COMPONENT_KEYS: ComponentKey[] = [
  "metrics",
  "economicBuyer",
  "decisionCriteria",
  "decisionProcess",
  "paperProcess",
  "implicatePain",
  "champion",
  "competition",
];

// ============================================================================
// Helper: compute overall completion %
// ============================================================================

function computeCompletionPercentage(meddpicc: IMeddpicc): number {
  const maxPerComponent = 3;
  const totalMax = COMPONENT_KEYS.length * maxPerComponent;

  let totalScore = 0;
  for (const key of COMPONENT_KEYS) {
    const component = meddpicc[key];
    if (component && typeof component === "object" && "score" in component) {
      const score = (component as { score: number }).score;
      totalScore += Math.min(score, maxPerComponent);
    }
  }

  if (totalMax === 0) return 0;
  return Math.round((totalScore / totalMax) * 100);
}

function getScoreColor(score: number): string {
  if (score === 0) return "bg-zinc-100 text-zinc-500";
  if (score === 1) return "bg-amber-100 text-amber-700";
  if (score === 2) return "bg-blue-100 text-blue-700";
  return "bg-emerald-100 text-emerald-700";
}

function getCompletionColor(pct: number): string {
  if (pct === 0) return "bg-zinc-200";
  if (pct < 40) return "bg-red-500";
  if (pct < 70) return "bg-amber-500";
  if (pct < 100) return "bg-blue-500";
  return "bg-emerald-500";
}

// ============================================================================
// CollapsibleSection component
// ============================================================================

function CollapsibleSection({
  componentKey,
  score,
  expanded,
  onToggle,
  children,
}: {
  componentKey: ComponentKey;
  score: number;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const label = COMPONENT_LABELS[componentKey];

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
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">
              {label.letter}
            </span>
            <span className="text-sm font-semibold text-zinc-900">
              {label.name}
            </span>
          </div>
        </div>
        <Badge variant="outline" className={getScoreColor(score)}>
          {score}/3
        </Badge>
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

export default function MeddpiccTab({
  opportunityId,
  meddpicc,
  onUpdate,
}: MeddpiccTabProps) {
  const [expandedSections, setExpandedSections] = useState<Set<ComponentKey>>(
    new Set()
  );
  const [saving, setSaving] = useState<ComponentKey | null>(null);
  const [saveError, setSaveError] = useState("");

  const toggleSection = useCallback((key: ComponentKey) => {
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

  const saveMeddpicc = useCallback(
    async (componentKey: ComponentKey, data: Record<string, unknown>) => {
      setSaving(componentKey);
      setSaveError("");
      try {
        const res = await fetch(
          `/api/opportunities/${opportunityId}/meddpicc`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ [componentKey]: data }),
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

  const completionPct = computeCompletionPercentage(meddpicc);

  return (
    <div className="space-y-4">
      {/* Overall Completion */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5" />
              MEDDPICC Completion
            </CardTitle>
            <span className="text-2xl font-bold text-zinc-900">
              {completionPct}%
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${getCompletionColor(completionPct)}`}
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {COMPONENT_KEYS.map((key) => {
              const score = (meddpicc[key] as { score: number }).score;
              const label = COMPONENT_LABELS[key];
              return (
                <Badge
                  key={key}
                  variant="outline"
                  className={`text-xs ${getScoreColor(score)}`}
                >
                  {label.letter}: {score}/3
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {saveError && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600" role="alert">
          {saveError}
        </div>
      )}

      {/* Metrics */}
      <CollapsibleSection
        componentKey="metrics"
        score={meddpicc.metrics.score}
        expanded={expandedSections.has("metrics")}
        onToggle={() => toggleSection("metrics")}
      >
        <MetricsSection
          data={meddpicc.metrics}
          saving={saving === "metrics"}
          onSave={(data) => saveMeddpicc("metrics", data)}
        />
      </CollapsibleSection>

      {/* Economic Buyer */}
      <CollapsibleSection
        componentKey="economicBuyer"
        score={meddpicc.economicBuyer.score}
        expanded={expandedSections.has("economicBuyer")}
        onToggle={() => toggleSection("economicBuyer")}
      >
        <EconomicBuyerSection
          data={meddpicc.economicBuyer}
          saving={saving === "economicBuyer"}
          onSave={(data) => saveMeddpicc("economicBuyer", data)}
        />
      </CollapsibleSection>

      {/* Decision Criteria */}
      <CollapsibleSection
        componentKey="decisionCriteria"
        score={meddpicc.decisionCriteria.score}
        expanded={expandedSections.has("decisionCriteria")}
        onToggle={() => toggleSection("decisionCriteria")}
      >
        <DecisionCriteriaSection
          data={meddpicc.decisionCriteria}
          saving={saving === "decisionCriteria"}
          onSave={(data) => saveMeddpicc("decisionCriteria", data)}
        />
      </CollapsibleSection>

      {/* Decision Process */}
      <CollapsibleSection
        componentKey="decisionProcess"
        score={meddpicc.decisionProcess.score}
        expanded={expandedSections.has("decisionProcess")}
        onToggle={() => toggleSection("decisionProcess")}
      >
        <DecisionProcessSection
          data={meddpicc.decisionProcess}
          saving={saving === "decisionProcess"}
          onSave={(data) => saveMeddpicc("decisionProcess", data)}
        />
      </CollapsibleSection>

      {/* Paper Process */}
      <CollapsibleSection
        componentKey="paperProcess"
        score={meddpicc.paperProcess.score}
        expanded={expandedSections.has("paperProcess")}
        onToggle={() => toggleSection("paperProcess")}
      >
        <PaperProcessSection
          data={meddpicc.paperProcess}
          saving={saving === "paperProcess"}
          onSave={(data) => saveMeddpicc("paperProcess", data)}
        />
      </CollapsibleSection>

      {/* Implicate Pain */}
      <CollapsibleSection
        componentKey="implicatePain"
        score={meddpicc.implicatePain.score}
        expanded={expandedSections.has("implicatePain")}
        onToggle={() => toggleSection("implicatePain")}
      >
        <ImplicatePainSection
          data={meddpicc.implicatePain}
          saving={saving === "implicatePain"}
          onSave={(data) => saveMeddpicc("implicatePain", data)}
        />
      </CollapsibleSection>

      {/* Champion */}
      <CollapsibleSection
        componentKey="champion"
        score={meddpicc.champion.score}
        expanded={expandedSections.has("champion")}
        onToggle={() => toggleSection("champion")}
      >
        <ChampionSection
          data={meddpicc.champion}
          saving={saving === "champion"}
          onSave={(data) => saveMeddpicc("champion", data)}
        />
      </CollapsibleSection>

      {/* Competition */}
      <CollapsibleSection
        componentKey="competition"
        score={meddpicc.competition.score}
        expanded={expandedSections.has("competition")}
        onToggle={() => toggleSection("competition")}
      >
        <CompetitionSection
          data={meddpicc.competition}
          saving={saving === "competition"}
          onSave={(data) => saveMeddpicc("competition", data)}
        />
      </CollapsibleSection>
    </div>
  );
}

// ============================================================================
// Score Selector (reusable)
// ============================================================================

function ScoreSelector({
  score,
  onChange,
}: {
  score: number;
  onChange: (score: number) => void;
}) {
  return (
    <div className="mt-4 pt-4 border-t border-zinc-100">
      <Select
        label="Score"
        value={String(score)}
        onChange={(e) => onChange(Number(e.target.value))}
        options={SCORE_OPTIONS}
      />
    </div>
  );
}

// ============================================================================
// Metrics Section
// ============================================================================

function MetricsSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccMetrics;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [whatMeasured, setWhatMeasured] = useState(data.whatMeasured);
  const [currentValue, setCurrentValue] = useState(data.currentValue);
  const [targetValue, setTargetValue] = useState(data.targetValue);
  const [score, setScore] = useState(data.score);

  return (
    <div className="space-y-3">
      <Textarea
        label="What is being measured?"
        value={whatMeasured}
        onChange={(e) => setWhatMeasured(e.target.value)}
        placeholder="e.g., Annual revenue growth, customer churn rate"
        rows={2}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Current Value"
          value={currentValue}
          onChange={(e) => setCurrentValue(e.target.value)}
          placeholder="e.g., $2M, 15%"
        />
        <Input
          label="Target Value"
          value={targetValue}
          onChange={(e) => setTargetValue(e.target.value)}
          placeholder="e.g., $3M, 10%"
        />
      </div>
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() =>
          onSave({ whatMeasured, currentValue, targetValue, score })
        }
      >
        {saving ? "Saving…" : "Save Metrics"}
      </Button>
    </div>
  );
}

// ============================================================================
// Economic Buyer Section
// ============================================================================

function EconomicBuyerSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccEconomicBuyer;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [name, setName] = useState(data.name);
  const [title, setTitle] = useState(data.title);
  const [accessLevel, setAccessLevel] = useState(data.accessLevel || "");
  const [score, setScore] = useState(data.score);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Jane Smith"
        />
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., CFO"
        />
      </div>
      <Select
        label="Access Level"
        value={accessLevel}
        onChange={(e) => setAccessLevel(e.target.value)}
        options={ACCESS_LEVELS.map((l) => ({ value: l, label: l }))}
        placeholder="Select access level"
      />
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ name, title, accessLevel, score })}
      >
        {saving ? "Saving…" : "Save Economic Buyer"}
      </Button>
    </div>
  );
}

// ============================================================================
// Decision Criteria Section (dynamic list)
// ============================================================================

function DecisionCriteriaSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccDecisionCriteria;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [criteria, setCriteria] = useState<IDecisionCriterionItem[]>(
    data.criteria.length > 0 ? data.criteria : []
  );
  const [score, setScore] = useState(data.score);

  function addCriterion() {
    setCriteria([
      ...criteria,
      { description: "", weight: "", ourRating: "", competitorRating: "" },
    ]);
  }

  function updateCriterion(
    idx: number,
    field: keyof IDecisionCriterionItem,
    value: string
  ) {
    setCriteria((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c))
    );
  }

  function removeCriterion(idx: number) {
    setCriteria((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      {criteria.length === 0 && (
        <p className="text-sm text-zinc-500">
          No decision criteria added yet.
        </p>
      )}
      {criteria.map((c, idx) => (
        <div
          key={idx}
          className="rounded-md border border-zinc-200 p-3 space-y-2"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Criterion #{idx + 1}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => removeCriterion(idx)}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-500" />
            </Button>
          </div>
          <Input
            label="Description"
            value={c.description}
            onChange={(e) =>
              updateCriterion(idx, "description", e.target.value)
            }
            placeholder="e.g., API integration support"
          />
          <div className="grid grid-cols-3 gap-2">
            <Input
              label="Weight"
              value={c.weight}
              onChange={(e) =>
                updateCriterion(idx, "weight", e.target.value)
              }
              placeholder="e.g., High"
            />
            <Input
              label="Our Rating"
              value={c.ourRating}
              onChange={(e) =>
                updateCriterion(idx, "ourRating", e.target.value)
              }
              placeholder="e.g., 9/10"
            />
            <Input
              label="Competitor Rating"
              value={c.competitorRating}
              onChange={(e) =>
                updateCriterion(idx, "competitorRating", e.target.value)
              }
              placeholder="e.g., 6/10"
            />
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addCriterion}>
        <Plus className="h-4 w-4" />
        Add Criterion
      </Button>
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ criteria, score })}
      >
        {saving ? "Saving…" : "Save Decision Criteria"}
      </Button>
    </div>
  );
}

// ============================================================================
// Decision Process Section (dynamic list)
// ============================================================================

function DecisionProcessSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccDecisionProcess;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [steps, setSteps] = useState<IDecisionProcessStep[]>(
    data.steps.length > 0 ? data.steps : []
  );
  const [score, setScore] = useState(data.score);

  function addStep() {
    setSteps([...steps, { description: "", owner: "", targetDate: "" }]);
  }

  function updateStep(
    idx: number,
    field: keyof IDecisionProcessStep,
    value: string
  ) {
    setSteps((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  }

  function removeStep(idx: number) {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      {steps.length === 0 && (
        <p className="text-sm text-zinc-500">
          No decision process steps defined yet.
        </p>
      )}
      {steps.map((s, idx) => (
        <div
          key={idx}
          className="rounded-md border border-zinc-200 p-3 space-y-2"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Step #{idx + 1}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => removeStep(idx)}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-500" />
            </Button>
          </div>
          <Input
            label="Step Description"
            value={s.description}
            onChange={(e) =>
              updateStep(idx, "description", e.target.value)
            }
            placeholder="e.g., Security review with IT team"
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Owner"
              value={s.owner}
              onChange={(e) =>
                updateStep(idx, "owner", e.target.value)
              }
              placeholder="e.g., VP Engineering"
            />
            <Input
              label="Target Date"
              type="date"
              value={s.targetDate}
              onChange={(e) =>
                updateStep(idx, "targetDate", e.target.value)
              }
            />
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addStep}>
        <Plus className="h-4 w-4" />
        Add Step
      </Button>
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ steps, score })}
      >
        {saving ? "Saving…" : "Save Decision Process"}
      </Button>
    </div>
  );
}

// ============================================================================
// Paper Process Section (toggle checkboxes)
// ============================================================================

function PaperProcessSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccPaperProcess;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [legal, setLegal] = useState(data.legal);
  const [procurement, setProcurement] = useState(data.procurement);
  const [security, setSecurity] = useState(data.security);
  const [score, setScore] = useState(data.score);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={legal}
            onChange={(e) => setLegal(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
          />
          <span className="text-sm text-zinc-700">Legal Review Required</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={procurement}
            onChange={(e) => setProcurement(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
          />
          <span className="text-sm text-zinc-700">
            Procurement Review Required
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={security}
            onChange={(e) => setSecurity(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
          />
          <span className="text-sm text-zinc-700">
            Security Review Required
          </span>
        </label>
      </div>
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ legal, procurement, security, score })}
      >
        {saving ? "Saving…" : "Save Paper Process"}
      </Button>
    </div>
  );
}

// ============================================================================
// Implicate Pain Section
// ============================================================================

function ImplicatePainSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccImplicatePain;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [pain, setPain] = useState(data.pain);
  const [source, setSource] = useState(data.source);
  const [quantified, setQuantified] = useState(data.quantified);
  const [score, setScore] = useState(data.score);

  return (
    <div className="space-y-3">
      <Textarea
        label="Identified Pain"
        value={pain}
        onChange={(e) => setPain(e.target.value)}
        placeholder="e.g., Losing 20% of revenue due to manual processes"
        rows={2}
      />
      <Input
        label="Pain Source"
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="e.g., CTO revealed during discovery call"
      />
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={quantified}
          onChange={(e) => setQuantified(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
        />
        <span className="text-sm text-zinc-700">Pain has been quantified</span>
      </label>
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ pain, source, quantified, score })}
      >
        {saving ? "Saving…" : "Save Implicate Pain"}
      </Button>
    </div>
  );
}

// ============================================================================
// Champion Section
// ============================================================================

function ChampionSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccChampion;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [name, setName] = useState(data.name);
  const [title, setTitle] = useState(data.title);
  const [strength, setStrength] = useState(data.strength || "");
  const [score, setScore] = useState(data.score);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Champion Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Sarah Johnson"
        />
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., VP of Engineering"
        />
      </div>
      <Select
        label="Strength Level"
        value={strength}
        onChange={(e) => setStrength(e.target.value)}
        options={CHAMPION_STRENGTHS.map((s) => ({ value: s, label: s }))}
        placeholder="Select strength level"
      />
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ name, title, strength, score })}
      >
        {saving ? "Saving…" : "Save Champion"}
      </Button>
    </div>
  );
}

// ============================================================================
// Competition Section (dynamic list)
// ============================================================================

function CompetitionSection({
  data,
  saving,
  onSave,
}: {
  data: IMeddpiccCompetition;
  saving: boolean;
  onSave: (data: Record<string, unknown>) => void;
}) {
  const [competitors, setCompetitors] = useState<ICompetitorEntry[]>(
    data.competitors.length > 0 ? data.competitors : []
  );
  const [score, setScore] = useState(data.score);

  function addCompetitor() {
    setCompetitors([...competitors, { name: "", position: "" }]);
  }

  function updateCompetitor(
    idx: number,
    field: keyof ICompetitorEntry,
    value: string
  ) {
    setCompetitors((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c))
    );
  }

  function removeCompetitor(idx: number) {
    setCompetitors((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-3">
      {competitors.length === 0 && (
        <p className="text-sm text-zinc-500">
          No competitors added yet.
        </p>
      )}
      {competitors.map((c, idx) => (
        <div
          key={idx}
          className="rounded-md border border-zinc-200 p-3 space-y-2"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Competitor #{idx + 1}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => removeCompetitor(idx)}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-500" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Competitor Name"
              value={c.name}
              onChange={(e) =>
                updateCompetitor(idx, "name", e.target.value)
              }
              placeholder="e.g., Competitor A"
            />
            <Select
              label="Position"
              value={c.position}
              onChange={(e) =>
                updateCompetitor(idx, "position", e.target.value)
              }
              options={COMPETITIVE_POSITIONS.map((p) => ({
                value: p,
                label: p,
              }))}
              placeholder="Select position"
            />
          </div>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addCompetitor}>
        <Plus className="h-4 w-4" />
        Add Competitor
      </Button>
      <ScoreSelector score={score} onChange={setScore} />
      <Button
        size="sm"
        className="mt-3"
        disabled={saving}
        onClick={() => onSave({ competitors, score })}
      >
        {saving ? "Saving…" : "Save Competition"}
      </Button>
    </div>
  );
}
