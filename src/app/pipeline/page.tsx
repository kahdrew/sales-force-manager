"use client";

import { useEffect, useState, useCallback } from "react";
import {
  DollarSign,
  TrendingUp,
  Target,
  Hash,
  BarChart3,
  Trophy,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
  Cell,
} from "recharts";

// ============================================================================
// Types
// ============================================================================

interface PipelineMetrics {
  totalPipelineValue: number;
  weightedPipeline: number;
  pipelineCoverageRatio: number;
  openDealCount: number;
  averageDealSize: number;
  winRate: number;
  quota: number;
}

interface StageData {
  stage: string;
  count: number;
  value: number;
}

interface StageVelocityData {
  stage: string;
  avgDays: number;
  stuckDeals: number;
}

interface AgingBucket {
  label: string;
  count: number;
  value: number;
}

interface SizeDistribution {
  label: string;
  count: number;
  value: number;
}

interface FunnelStage {
  stage: string;
  count: number;
  conversionRate: number | null;
}

interface PipelineData {
  metrics: PipelineMetrics;
  pipelineByStage: StageData[];
  stageVelocity: StageVelocityData[];
  pipelineAging: AgingBucket[];
  dealSizeDistribution: SizeDistribution[];
  stageConversionFunnel: FunnelStage[];
}

// ============================================================================
// Constants
// ============================================================================

const STAGE_COLORS: Record<string, string> = {
  Prospect: "#94a3b8",       // slate
  Discovery: "#60a5fa",      // blue
  Scoping: "#8b5cf6",        // violet
  "Technical Validation": "#f59e0b", // amber
  "Business Case": "#f97316", // orange
  Negotiation: "#ec4899",    // pink
  "Closed Won": "#22c55e",   // green
  "Closed Lost": "#ef4444",  // red
};

const AGING_COLORS = ["#4ade80", "#facc15", "#fb923c", "#ef4444"];
const SIZE_COLORS = [
  "#60a5fa",
  "#818cf8",
  "#a78bfa",
  "#f472b6",
  "#fb923c",
  "#4ade80",
];

const FUNNEL_COLORS = [
  "#60a5fa",
  "#818cf8",
  "#a78bfa",
  "#f472b6",
  "#fb923c",
  "#4ade80",
  "#22c55e",
];

/** Polling interval in ms (30 seconds). */
const POLL_INTERVAL = 30_000;

// ============================================================================
// Custom Tooltip Components
// ============================================================================

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  payload?: Record<string, unknown>;
  dataKey?: string;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function StageBarTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-medium text-zinc-900">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm text-zinc-600">
          {entry.name === "value"
            ? `Value: ${formatCurrency(entry.value ?? 0)}`
            : `Count: ${entry.value}`}
        </p>
      ))}
    </div>
  );
}

function AgingTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-medium text-zinc-900">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm text-zinc-600">
          {entry.dataKey === "value"
            ? `Value: ${formatCurrency(entry.value ?? 0)}`
            : `Deals: ${entry.value}`}
        </p>
      ))}
    </div>
  );
}

function SizeTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-medium text-zinc-900">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm text-zinc-600">
          {entry.dataKey === "value"
            ? `Total: ${formatCurrency(entry.value ?? 0)}`
            : `Deals: ${entry.value}`}
        </p>
      ))}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function PipelinePage() {
  const [data, setData] = useState<PipelineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const qs = params.toString();
      const url = `/api/pipeline${qs ? `?${qs}` : ""}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch pipeline data");
      }
      const json = await response.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  // Initial fetch + polling
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      await fetchData();
      if (cancelled) return;
    };

    load();
    const interval = setInterval(fetchData, POLL_INTERVAL);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [fetchData]);

  if (loading && !data) {
    return (
      <div>
        <PageHeader />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 w-24 animate-pulse rounded bg-zinc-200" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-32 animate-pulse rounded bg-zinc-200" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader />
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-300 bg-white px-6 py-16 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900">
            Error loading pipeline data
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-500">{error}</p>
          <Button
            className="mt-4"
            onClick={() => {
              setLoading(true);
              fetchData();
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { metrics } = data;

  return (
    <div>
      <PageHeader />

      {/* Date Range Filter */}
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="startDate" className="text-sm text-zinc-600">
            Start Date
          </Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-44"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="endDate" className="text-sm text-zinc-600">
            End Date
          </Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-44"
          />
        </div>
        {(startDate || endDate) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
          >
            Clear Dates
          </Button>
        )}
      </div>

      {/* Metric Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Total Pipeline Value"
          value={formatCurrency(metrics.totalPipelineValue)}
          description="Sum of all open deal amounts"
          icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
        />
        <MetricCard
          title="Weighted Pipeline"
          value={formatCurrency(metrics.weightedPipeline)}
          description="Amount × probability for open deals"
          icon={<TrendingUp className="h-5 w-5 text-blue-500" />}
        />
        <MetricCard
          title="Pipeline Coverage Ratio"
          value={`${metrics.pipelineCoverageRatio.toFixed(2)}x`}
          description={`vs. ${formatCurrency(metrics.quota)} quota`}
          icon={<Target className="h-5 w-5 text-violet-500" />}
        />
        <MetricCard
          title="Open Deals"
          value={String(metrics.openDealCount)}
          description="Active opportunities in pipeline"
          icon={<Hash className="h-5 w-5 text-amber-500" />}
        />
        <MetricCard
          title="Average Deal Size"
          value={formatCurrency(metrics.averageDealSize)}
          description="Total pipeline / open deals"
          icon={<BarChart3 className="h-5 w-5 text-pink-500" />}
        />
        <MetricCard
          title="Win Rate"
          value={`${metrics.winRate}%`}
          description="Closed-Won / (Won + Lost)"
          icon={<Trophy className="h-5 w-5 text-yellow-500" />}
        />
      </div>

      {/* Charts Row 1: Pipeline by Stage + Conversion Funnel */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Pipeline by Stage Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pipeline by Stage</CardTitle>
            <CardDescription>Deal count and value per stage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="min-h-[300px] h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.pipelineByStage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis
                    dataKey="stage"
                    tick={{ fontSize: 11 }}
                    angle={-30}
                    textAnchor="end"
                    height={70}
                  />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v: number) =>
                      `$${(v / 1000).toFixed(0)}K`
                    }
                  />
                  <Tooltip content={<StageBarTooltip />} />
                  <Bar
                    yAxisId="left"
                    dataKey="count"
                    name="count"
                    fill="#60a5fa"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="value"
                    name="value"
                    fill="#a78bfa"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stage Conversion Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Stage Conversion Funnel
            </CardTitle>
            <CardDescription>
              Conversion rates between consecutive stages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="min-h-[300px] h-96">
              {data.stageConversionFunnel.some((f) => f.count > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <FunnelChart>
                    <Tooltip />
                    <Funnel
                      data={data.stageConversionFunnel.map((f) => ({
                        name: f.stage,
                        value: f.count,
                        conversionRate: f.conversionRate,
                      }))}
                      dataKey="value"
                      nameKey="name"
                      isAnimationActive
                    >
                      <LabelList
                        dataKey="name"
                        position="right"
                        fill="#3f3f46"
                        fontSize={11}
                      />
                      {data.stageConversionFunnel.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={FUNNEL_COLORS[idx % FUNNEL_COLORS.length]}
                        />
                      ))}
                    </Funnel>
                  </FunnelChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartState message="No conversion data available" />
              )}
            </div>
            {/* Conversion rate annotations */}
            <div className="mt-4 flex flex-wrap gap-2">
              {data.stageConversionFunnel
                .filter((f) => f.conversionRate !== null)
                .map((f) => (
                  <Badge
                    key={f.stage}
                    variant="outline"
                    className="text-xs"
                  >
                    → {f.stage}: {f.conversionRate}%
                  </Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: Stage Velocity + Pipeline Aging */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Stage Velocity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stage Velocity</CardTitle>
            <CardDescription>
              Average days per stage • Stuck deals (&gt;30 days) highlighted
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.stageVelocity.map((sv) => (
                <div
                  key={sv.stage}
                  className="flex items-center justify-between rounded-md border border-zinc-100 bg-zinc-50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          STAGE_COLORS[sv.stage] || "#94a3b8",
                      }}
                    />
                    <span className="text-sm font-medium text-zinc-800">
                      {sv.stage}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-zinc-600">
                      {sv.avgDays} avg days
                    </span>
                    {sv.stuckDeals > 0 && (
                      <Badge
                        className="bg-red-100 text-red-700 hover:bg-red-100"
                      >
                        <AlertTriangle className="mr-1 h-3 w-3" />
                        {sv.stuckDeals} stuck
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pipeline Aging */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pipeline Aging</CardTitle>
            <CardDescription>
              Deal age distribution (by creation date)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="min-h-[300px] h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.pipelineAging}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v: number) =>
                      `$${(v / 1000).toFixed(0)}K`
                    }
                  />
                  <Tooltip content={<AgingTooltip />} />
                  <Bar
                    yAxisId="left"
                    dataKey="count"
                    name="Deals"
                    radius={[4, 4, 0, 0]}
                  >
                    {data.pipelineAging.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={AGING_COLORS[idx % AGING_COLORS.length]}
                      />
                    ))}
                  </Bar>
                  <Bar
                    yAxisId="right"
                    dataKey="value"
                    name="Value"
                    radius={[4, 4, 0, 0]}
                    fill="#818cf8"
                    fillOpacity={0.4}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Aging summary */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {data.pipelineAging.map((bucket, i) => (
                <div
                  key={bucket.label}
                  className="rounded-md border border-zinc-100 p-2 text-center"
                >
                  <div
                    className="mx-auto mb-1 h-2 w-2 rounded-full"
                    style={{ backgroundColor: AGING_COLORS[i] }}
                  />
                  <p className="text-xs text-zinc-500">{bucket.label}</p>
                  <p className="text-sm font-semibold text-zinc-900">
                    {bucket.count} deals
                  </p>
                  <p className="text-xs text-zinc-500">
                    {formatCurrency(bucket.value)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 3: Deal Size Distribution */}
      <div className="mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Deal Size Distribution
            </CardTitle>
            <CardDescription>
              Open deal count and value by size range
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="min-h-[300px] h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.dealSizeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v: number) =>
                      `$${(v / 1000).toFixed(0)}K`
                    }
                  />
                  <Tooltip content={<SizeTooltip />} />
                  <Bar
                    yAxisId="left"
                    dataKey="count"
                    name="Deals"
                    radius={[4, 4, 0, 0]}
                  >
                    {data.dealSizeDistribution.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={SIZE_COLORS[idx % SIZE_COLORS.length]}
                      />
                    ))}
                  </Bar>
                  <Bar
                    yAxisId="right"
                    dataKey="value"
                    name="Value"
                    radius={[4, 4, 0, 0]}
                    fill="#e4e4e7"
                    fillOpacity={0.5}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// Sub-components
// ============================================================================

function PageHeader() {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
        Pipeline
      </h1>
      <p className="mt-1 text-sm text-zinc-500">
        Visualize and analyze your sales pipeline health
      </p>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}

function MetricCard({ title, value, description, icon }: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-zinc-600">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-zinc-900">{value}</div>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </CardContent>
    </Card>
  );
}

function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center">
      <p className="text-sm text-zinc-400">{message}</p>
    </div>
  );
}
