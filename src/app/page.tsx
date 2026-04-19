"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  Target,
  Hash,
  BarChart3,
  Trophy,
  ArrowRight,
  Mail,
  Phone,
  Calendar,
  StickyNote,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";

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

interface PipelineData {
  metrics: PipelineMetrics;
  pipelineByStage: StageData[];
}

interface AccountRef {
  _id: string;
  name: string;
}

interface OpportunityRow {
  _id: string;
  name: string;
  accountId: AccountRef | string;
  stage: string;
  amount: number;
  closeDate: string;
}

interface OpportunitiesResponse {
  opportunities: OpportunityRow[];
  total: number;
}

interface ActivityItem {
  _id: string;
  type: string;
  description: string;
  date: string;
  contactId?: { _id: string; name: string } | null;
  opportunityId?: { _id: string; name: string } | null;
}

interface ActivitiesResponse {
  activities: ActivityItem[];
  total: number;
}

// ============================================================================
// Helpers
// ============================================================================

function getAccountName(accountId: AccountRef | string): string {
  if (typeof accountId === "object" && accountId && "name" in accountId) {
    return accountId.name;
  }
  return String(accountId);
}

function getStageBadgeVariant(
  stage: string
): "stage-prospect" | "stage-discovery" | "stage-scoping" | "stage-techval" | "stage-bizcase" | "stage-negotiation" | "stage-won" | "stage-lost" | "secondary" {
  switch (stage) {
    case "Prospect":
      return "stage-prospect";
    case "Discovery":
      return "stage-discovery";
    case "Scoping":
      return "stage-scoping";
    case "Technical Validation":
      return "stage-techval";
    case "Business Case":
      return "stage-bizcase";
    case "Negotiation":
      return "stage-negotiation";
    case "Closed Won":
      return "stage-won";
    case "Closed Lost":
      return "stage-lost";
    default:
      return "secondary";
  }
}

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "1d ago";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks}w ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months}mo ago`;
  }
  return date.toLocaleDateString();
}

function getActivityIcon(type: string) {
  switch (type) {
    case "Call":
      return <Phone className="h-4 w-4 text-blue-500" />;
    case "Email":
      return <Mail className="h-4 w-4 text-violet-500" />;
    case "Meeting":
      return <Calendar className="h-4 w-4 text-amber-500" />;
    case "Note":
      return <StickyNote className="h-4 w-4 text-green-500" />;
    default:
      return <StickyNote className="h-4 w-4 text-zinc-400" />;
  }
}

// ============================================================================
// Main Component
// ============================================================================

export default function DashboardPage() {
  const [pipelineData, setPipelineData] = useState<PipelineData | null>(null);
  const [opportunities, setOpportunities] = useState<OpportunityRow[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [pipelineRes, oppsRes, activitiesRes] = await Promise.all([
        fetch("/api/pipeline"),
        fetch("/api/opportunities?sortBy=amount&sortOrder=desc&limit=5"),
        fetch("/api/activities"),
      ]);

      if (!pipelineRes.ok) throw new Error("Failed to fetch pipeline data");

      const pipeline: PipelineData = await pipelineRes.json();
      setPipelineData(pipeline);

      if (oppsRes.ok) {
        const oppsData: OpportunitiesResponse = await oppsRes.json();
        setOpportunities(oppsData.opportunities.slice(0, 5));
      }

      if (activitiesRes.ok) {
        const activitiesData: ActivitiesResponse = await activitiesRes.json();
        setActivities(activitiesData.activities.slice(0, 5));
      }

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Compute unique accounts from pipeline stage data
  const totalAccounts = pipelineData
    ? new Set(
        opportunities
          .map((o) =>
            typeof o.accountId === "object" && o.accountId
              ? o.accountId._id
              : String(o.accountId)
          )
          .filter(Boolean)
      ).size
    : 0;

  if (loading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Overview of your sales performance and pipeline
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32" />
                <Skeleton className="mt-2 h-3 w-40" />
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
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Overview of your sales performance and pipeline
          </p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-red-500/30 bg-red-500/5 px-6 py-16 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-100">
            Error loading dashboard
          </h3>
          <p className="mt-2 max-w-md text-sm text-zinc-400">{error}</p>
          <Button
            className="mt-4"
            onClick={() => {
              setLoading(true);
              setError(null);
              fetchDashboardData();
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!pipelineData) return null;

  const { metrics } = pipelineData;

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Overview of your sales performance and pipeline
        </p>
      </div>

      {/* Metric Cards — 3x2 grid */}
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
          title="Coverage Ratio"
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
          title="Avg Deal Size"
          value={formatCurrency(metrics.averageDealSize)}
          description="Total pipeline ÷ open deals"
          icon={<BarChart3 className="h-5 w-5 text-pink-500" />}
        />
        <MetricCard
          title="Win Rate"
          value={`${metrics.winRate}%`}
          description="Closed-Won ÷ (Won + Lost)"
          icon={<Trophy className="h-5 w-5 text-yellow-500" />}
        />
      </div>

      {/* Pipeline Summary */}
      <div className="mb-8 rounded-lg border border-zinc-800 bg-zinc-900/50 px-6 py-4">
        <p className="text-sm text-zinc-300">
          <span className="font-semibold text-zinc-100">
            {metrics.openDealCount} deals
          </span>{" "}
          in pipeline
          {totalAccounts > 0 && (
            <>
              {" "}
              across{" "}
              <span className="font-semibold text-zinc-100">
                {totalAccounts} accounts
              </span>
            </>
          )}
          {" · "}
          <span className="font-semibold text-violet-400">
            {formatCurrency(metrics.totalPipelineValue)}
          </span>{" "}
          total value
        </p>
      </div>

      {/* Bottom section: Top Opportunities + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top 5 Opportunities — takes 2 cols */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle className="text-base">Top Opportunities</CardTitle>
              <CardDescription>
                Highest value deals in your pipeline
              </CardDescription>
            </div>
            <Link href="/opportunities">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {opportunities.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                No opportunities yet
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Close Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {opportunities.map((opp) => (
                    <TableRow key={opp._id}>
                      <TableCell className="font-medium text-zinc-100">
                        <Link
                          href={`/opportunities/${opp._id}`}
                          className="hover:text-violet-400 hover:underline"
                        >
                          {opp.name}
                        </Link>
                      </TableCell>
                      <TableCell className="text-zinc-400">
                        {getAccountName(opp.accountId)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStageBadgeVariant(opp.stage)}>
                          {opp.stage}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-zinc-300">
                        {formatCurrency(opp.amount)}
                      </TableCell>
                      <TableCell className="text-zinc-400">
                        {new Date(opp.closeDate).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity Feed — takes 1 col */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <CardDescription>Latest sales activities</CardDescription>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                No recent activity
              </p>
            ) : (
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity._id}
                    className="flex items-start gap-3"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-zinc-300 line-clamp-2">
                        {activity.description}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {activity.type}
                        </Badge>
                        <span>{formatRelativeDate(activity.date)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// Sub-components
// ============================================================================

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
        <CardTitle className="text-sm font-medium text-zinc-400">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-zinc-100">{value}</div>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </CardContent>
    </Card>
  );
}
