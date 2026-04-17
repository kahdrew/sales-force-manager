import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import { STAGES } from '@/types';
import type { Stage } from '@/types';

/** Active (open) pipeline stages — excludes Closed Won and Closed Lost. */
const OPEN_STAGES: readonly Stage[] = STAGES.filter(
  (s) => s !== 'Closed Won' && s !== 'Closed Lost'
);

/** Pipeline stage order used for the conversion funnel. */
const PIPELINE_STAGE_ORDER: readonly Stage[] = [
  'Prospect',
  'Discovery',
  'Scoping',
  'Technical Validation',
  'Business Case',
  'Negotiation',
  'Closed Won',
];

/** Default quota used for coverage ratio when none is specified. */
const DEFAULT_QUOTA = 5_000_000;

/** Age bucket boundaries in days. */
const AGE_BUCKETS = [
  { label: '0-30 days', min: 0, max: 30 },
  { label: '31-60 days', min: 31, max: 60 },
  { label: '61-90 days', min: 61, max: 90 },
  { label: '90+ days', min: 91, max: Infinity },
] as const;

/** Deal-size distribution ranges. */
const SIZE_RANGES = [
  { label: '$0-$50K', min: 0, max: 50_000 },
  { label: '$50K-$100K', min: 50_000, max: 100_000 },
  { label: '$100K-$250K', min: 100_000, max: 250_000 },
  { label: '$250K-$500K', min: 250_000, max: 500_000 },
  { label: '$500K-$1M', min: 500_000, max: 1_000_000 },
  { label: '$1M+', min: 1_000_000, max: Infinity },
] as const;

/** Stuck-deal threshold in days. */
const STUCK_THRESHOLD_DAYS = 30;

interface OpportunityDoc {
  _id: string;
  stage: Stage;
  amount: number;
  probability: number;
  closeDate: string | Date;
  createdAt: string | Date;
  updatedAt: string | Date;
  stageHistory: Array<{
    fromStage: string;
    toStage: string;
    changedAt: string | Date;
  }>;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');
    const quotaParam = searchParams.get('quota');

    const quota =
      quotaParam && Number.isFinite(Number(quotaParam))
        ? Number(quotaParam)
        : DEFAULT_QUOTA;

    // Build date filter for createdAt if date range is provided
    const dateFilter: Record<string, unknown> = {};
    if (startDateParam) {
      const startDate = new Date(startDateParam);
      if (!isNaN(startDate.getTime())) {
        dateFilter.$gte = startDate;
      }
    }
    if (endDateParam) {
      const endDate = new Date(endDateParam);
      if (!isNaN(endDate.getTime())) {
        // Use next-day exclusive $lt so the end date is inclusive of the full day
        const nextDay = new Date(endDate);
        nextDay.setDate(nextDay.getDate() + 1);
        dateFilter.$lt = nextDay;
      }
    }

    const query: Record<string, unknown> = {};
    if (Object.keys(dateFilter).length > 0) {
      query.createdAt = dateFilter;
    }

    const opportunities: OpportunityDoc[] = await Opportunity.find(query)
      .lean<OpportunityDoc[]>();

    const now = new Date();

    // ------- Partition opportunities -------
    const openOpps = opportunities.filter(
      (o) => o.stage !== 'Closed Won' && o.stage !== 'Closed Lost'
    );
    const closedWon = opportunities.filter((o) => o.stage === 'Closed Won');
    const closedLost = opportunities.filter((o) => o.stage === 'Closed Lost');

    // ======== 1. Metric Cards ========
    const totalPipelineValue = openOpps.reduce((sum, o) => sum + o.amount, 0);
    const weightedPipeline = openOpps.reduce(
      (sum, o) => sum + o.amount * (o.probability / 100),
      0
    );
    const openDealCount = openOpps.length;
    const averageDealSize = openDealCount > 0 ? totalPipelineValue / openDealCount : 0;
    const pipelineCoverageRatio = quota > 0 ? totalPipelineValue / quota : 0;

    const closedTotal = closedWon.length + closedLost.length;
    const winRate = closedTotal > 0 ? closedWon.length / closedTotal : 0;

    // ======== 2. Pipeline by Stage ========
    const pipelineByStage = STAGES.filter((s) => s !== 'Closed Lost').map(
      (stage) => {
        const stageOpps = opportunities.filter((o) => o.stage === stage);
        return {
          stage,
          count: stageOpps.length,
          value: stageOpps.reduce((sum, o) => sum + o.amount, 0),
        };
      }
    );

    // ======== 3. Stage Velocity ========
    // Average days spent in each stage + stuck deals (open opps in stage > threshold)
    const stageVelocity = (OPEN_STAGES as readonly string[]).map((stage) => {
      // Calculate average days from stage history entries
      const durationsInStage: number[] = [];

      for (const opp of opportunities) {
        const history = opp.stageHistory || [];
        for (let i = 0; i < history.length; i++) {
          if (history[i].toStage === stage) {
            const enteredAt = new Date(history[i].changedAt);
            // Find when they left this stage (next entry)
            let exitedAt: Date | null = null;
            for (let j = i + 1; j < history.length; j++) {
              if (history[j].fromStage === stage) {
                exitedAt = new Date(history[j].changedAt);
                break;
              }
            }
            // If still in this stage, use now
            if (!exitedAt && opp.stage === stage) {
              exitedAt = now;
            }
            if (exitedAt) {
              const days = Math.max(
                0,
                (exitedAt.getTime() - enteredAt.getTime()) / (1000 * 60 * 60 * 24)
              );
              durationsInStage.push(days);
            }
          }
        }
      }

      const avgDays =
        durationsInStage.length > 0
          ? durationsInStage.reduce((a, b) => a + b, 0) / durationsInStage.length
          : 0;

      // Stuck deals — open opps currently in this stage for > threshold
      const stuckDeals = openOpps.filter((o) => {
        if (o.stage !== stage) return false;
        const history = o.stageHistory || [];
        // Find when they entered this stage
        for (let i = history.length - 1; i >= 0; i--) {
          if (history[i].toStage === stage) {
            const enteredAt = new Date(history[i].changedAt);
            const daysInStage =
              (now.getTime() - enteredAt.getTime()) / (1000 * 60 * 60 * 24);
            return daysInStage > STUCK_THRESHOLD_DAYS;
          }
        }
        // Fallback: use createdAt
        const daysInStage =
          (now.getTime() - new Date(o.createdAt).getTime()) / (1000 * 60 * 60 * 24);
        return daysInStage > STUCK_THRESHOLD_DAYS;
      });

      return {
        stage,
        avgDays: Math.round(avgDays * 10) / 10,
        stuckDeals: stuckDeals.length,
      };
    });

    // ======== 4. Pipeline Aging ========
    const pipelineAging = AGE_BUCKETS.map((bucket) => {
      const bucketOpps = openOpps.filter((o) => {
        const days =
          (now.getTime() - new Date(o.createdAt).getTime()) /
          (1000 * 60 * 60 * 24);
        return days >= bucket.min && days <= bucket.max;
      });
      return {
        label: bucket.label,
        count: bucketOpps.length,
        value: bucketOpps.reduce((sum, o) => sum + o.amount, 0),
      };
    });

    // ======== 5. Deal Size Distribution ========
    const dealSizeDistribution = SIZE_RANGES.map((range) => {
      const rangeOpps = openOpps.filter(
        (o) => o.amount >= range.min && o.amount < range.max
      );
      return {
        label: range.label,
        count: rangeOpps.length,
        value: rangeOpps.reduce((sum, o) => sum + o.amount, 0),
      };
    });

    // ======== 6. Stage Conversion Funnel ========
    const stageConversionFunnel = PIPELINE_STAGE_ORDER.map((stage, i) => {
      const count = opportunities.filter((o) => {
        // Count opportunities that reached this stage at any point
        if (o.stage === stage) return true;
        const stageIdx = PIPELINE_STAGE_ORDER.indexOf(stage);
        const oppStageIdx = PIPELINE_STAGE_ORDER.indexOf(o.stage as Stage);
        // If the opp is at a later stage, it must have passed through this one
        if (oppStageIdx > stageIdx) return true;
        // Check history
        return (o.stageHistory || []).some((h) => h.toStage === stage);
      }).length;

      let conversionRate: number | null = null;
      if (i > 0) {
        const prevStage = PIPELINE_STAGE_ORDER[i - 1];
        const prevCount = opportunities.filter((o) => {
          if (o.stage === prevStage) return true;
          const prevIdx = PIPELINE_STAGE_ORDER.indexOf(prevStage);
          const oppIdx = PIPELINE_STAGE_ORDER.indexOf(o.stage as Stage);
          if (oppIdx > prevIdx) return true;
          return (o.stageHistory || []).some((h) => h.toStage === prevStage);
        }).length;
        conversionRate = prevCount > 0 ? (count / prevCount) * 100 : 0;
      }

      return {
        stage,
        count,
        conversionRate:
          conversionRate !== null
            ? Math.round(conversionRate * 10) / 10
            : null,
      };
    });

    return Response.json({
      metrics: {
        totalPipelineValue,
        weightedPipeline,
        pipelineCoverageRatio: Math.round(pipelineCoverageRatio * 100) / 100,
        openDealCount,
        averageDealSize: Math.round(averageDealSize),
        winRate: Math.round(winRate * 1000) / 10, // percentage with 1 decimal
        quota,
      },
      pipelineByStage,
      stageVelocity,
      pipelineAging,
      dealSizeDistribution,
      stageConversionFunnel,
    });
  } catch (error) {
    console.error('GET /api/pipeline error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch pipeline data',
      },
      { status: 500 }
    );
  }
}
