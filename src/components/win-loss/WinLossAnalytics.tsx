"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Trophy, TrendingDown, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface CompetitorWinRate {
  competitor: string;
  won: number;
  lost: number;
  total: number;
  winRate: number;
}

interface LossReason {
  reason: string;
  count: number;
}

interface GapPattern {
  gap: string;
  count: number;
}

interface AnalyticsData {
  overallWinRate: number;
  totalWon: number;
  totalLost: number;
  winRateByCompetitor: CompetitorWinRate[];
  lossReasons: LossReason[];
  gapPatterns: GapPattern[];
}

interface AnalyticsResponse {
  analytics: AnalyticsData;
}

const CHART_COLORS = [
  "#3b82f6",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#f97316",
];

export default function WinLossAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch("/api/win-loss?analytics=true");
      if (!res.ok) throw new Error("Failed to fetch analytics");
      const json: AnalyticsResponse = await res.json();
      setData(json.analytics);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchAnalytics();
    };
    load();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-300 bg-red-50 px-6 py-16 text-center">
        <AlertTriangle className="h-12 w-12 text-red-400" />
        <h3 className="mt-4 text-lg font-semibold text-red-900">
          Failed to load analytics
        </h3>
        <p className="mt-2 max-w-md text-sm text-red-600">{error}</p>
        <Button className="mt-6" variant="outline" onClick={fetchAnalytics}>
          Retry
        </Button>
      </div>
    );
  }

  const hasData = data.totalWon + data.totalLost > 0;

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
        <Trophy className="h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">
          No data for analytics
        </h3>
        <p className="mt-2 max-w-md text-sm text-zinc-500">
          Create win/loss records to see analytics insights.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-500">
                  Overall Win Rate
                </p>
                <p className="mt-1 text-3xl font-bold text-zinc-900">
                  {data.overallWinRate}%
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                  data.overallWinRate >= 50
                    ? "bg-emerald-100"
                    : "bg-red-100"
                }`}
              >
                <Trophy
                  className={`h-6 w-6 ${
                    data.overallWinRate >= 50
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-500">Total Wins</p>
                <p className="mt-1 text-3xl font-bold text-emerald-600">
                  {data.totalWon}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                <TrendingUp className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-500">
                  Total Losses
                </p>
                <p className="mt-1 text-3xl font-bold text-red-600">
                  {data.totalLost}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <TrendingDown className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Win Rate by Competitor */}
      {data.winRateByCompetitor.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Win Rate by Competitor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.winRateByCompetitor}
                  margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis
                    dataKey="competitor"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 12, fill: "#71717a" }}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#71717a" }}
                    domain={[0, 100]}
                    label={{
                      value: "Win Rate %",
                      angle: -90,
                      position: "insideLeft",
                      style: { fontSize: 12, fill: "#71717a" },
                    }}
                  />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "winRate")
                        return [`${value}%`, "Win Rate"];
                      return [value, String(name)];
                    }}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e4e4e7",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Bar
                    dataKey="winRate"
                    name="winRate"
                    radius={[4, 4, 0, 0]}
                  >
                    {data.winRateByCompetitor.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.winRate >= 50
                            ? "#10b981"
                            : entry.winRate >= 30
                              ? "#f59e0b"
                              : "#ef4444"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Table below chart */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="py-2 text-left font-medium text-zinc-500">
                      Competitor
                    </th>
                    <th className="py-2 text-right font-medium text-zinc-500">
                      Won
                    </th>
                    <th className="py-2 text-right font-medium text-zinc-500">
                      Lost
                    </th>
                    <th className="py-2 text-right font-medium text-zinc-500">
                      Win Rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.winRateByCompetitor.map((entry) => (
                    <tr
                      key={entry.competitor}
                      className="border-b border-zinc-100"
                    >
                      <td className="py-2 text-zinc-900">
                        {entry.competitor}
                      </td>
                      <td className="py-2 text-right text-emerald-600">
                        {entry.won}
                      </td>
                      <td className="py-2 text-right text-red-600">
                        {entry.lost}
                      </td>
                      <td className="py-2 text-right font-medium text-zinc-900">
                        {entry.winRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Common Loss Reasons */}
        {data.lossReasons.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Common Loss Reasons (Ranked)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.lossReasons}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e4e4e7"
                    />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 12, fill: "#71717a" }}
                    />
                    <YAxis
                      dataKey="reason"
                      type="category"
                      width={140}
                      tick={{ fontSize: 11, fill: "#71717a" }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e4e4e7",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Bar dataKey="count" name="Occurrences" radius={[0, 4, 4, 0]}>
                      {data.lossReasons.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* MEDDPICC Gap Patterns */}
        {data.gapPatterns.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                MEDDPICC Gap Patterns (Losses)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.gapPatterns}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e4e4e7"
                    />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 12, fill: "#71717a" }}
                    />
                    <YAxis
                      dataKey="gap"
                      type="category"
                      width={130}
                      tick={{ fontSize: 11, fill: "#71717a" }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e4e4e7",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Frequency"
                      fill="#f59e0b"
                      radius={[0, 4, 4, 0]}
                    >
                      {data.gapPatterns.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            index === 0
                              ? "#ef4444"
                              : index === 1
                                ? "#f97316"
                                : "#f59e0b"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
