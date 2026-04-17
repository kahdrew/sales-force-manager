import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import WinLoss from '@/lib/models/WinLoss';
import Opportunity from '@/lib/models/Opportunity';
import { WIN_LOSS_OUTCOMES } from '@/types';

interface WinLossFilter {
  outcome?: string;
  competitor?: { $regex: string; $options: string };
  createdAt?: { $gte?: Date; $lte?: Date };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    // Ensure Opportunity model is registered for populate
    void Opportunity;

    const searchParams = request.nextUrl.searchParams;
    const outcome = searchParams.get('outcome');
    const competitor = searchParams.get('competitor');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const analytics = searchParams.get('analytics');

    // If analytics requested, return aggregated data
    if (analytics === 'true') {
      return getAnalytics();
    }

    const filter: WinLossFilter = {};

    if (outcome && (WIN_LOSS_OUTCOMES as readonly string[]).includes(outcome)) {
      filter.outcome = outcome;
    }

    if (competitor && competitor.trim()) {
      filter.competitor = { $regex: competitor.trim(), $options: 'i' };
    }

    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!isNaN(from.getTime())) {
          filter.createdAt.$gte = from;
        }
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (!isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          filter.createdAt.$lte = to;
        }
      }
    }

    const [records, total] = await Promise.all([
      WinLoss.find(filter)
        .sort({ createdAt: -1 })
        .populate('opportunityId', 'name stage amount')
        .lean(),
      WinLoss.countDocuments(filter),
    ]);

    return Response.json({ records, total });
  } catch (error) {
    console.error('GET /api/win-loss error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch win/loss records' },
      { status: 500 }
    );
  }
}

async function getAnalytics() {
  try {
    const allRecords = await WinLoss.find({}).lean();

    // Win rate by competitor
    const competitorMap = new Map<string, { won: number; lost: number }>();
    const lossReasonMap = new Map<string, number>();
    const gapPatternMap = new Map<string, number>();

    for (const record of allRecords) {
      if (record.outcome === 'lost' && record.competitor) {
        if (!competitorMap.has(record.competitor)) {
          competitorMap.set(record.competitor, { won: 0, lost: 0 });
        }
        const entry = competitorMap.get(record.competitor)!;
        entry.lost += 1;
      }

      if (record.outcome === 'won' && record.competitor) {
        if (!competitorMap.has(record.competitor)) {
          competitorMap.set(record.competitor, { won: 0, lost: 0 });
        }
        const entry = competitorMap.get(record.competitor)!;
        entry.won += 1;
      }

      // Also count wins/losses against "No Competitor" when competitor is empty
      if (!record.competitor) {
        if (!competitorMap.has('No Competitor')) {
          competitorMap.set('No Competitor', { won: 0, lost: 0 });
        }
        const entry = competitorMap.get('No Competitor')!;
        if (record.outcome === 'won') entry.won += 1;
        else entry.lost += 1;
      }

      // Loss reasons
      if (record.outcome === 'lost' && record.primaryReason) {
        const count = lossReasonMap.get(record.primaryReason) || 0;
        lossReasonMap.set(record.primaryReason, count + 1);
      }

      // MEDDPICC gap patterns (only for losses)
      if (record.outcome === 'lost' && record.meddpiccGapsAtLoss) {
        for (const gap of record.meddpiccGapsAtLoss) {
          const count = gapPatternMap.get(gap) || 0;
          gapPatternMap.set(gap, count + 1);
        }
      }
    }

    const winRateByCompetitor = Array.from(competitorMap.entries()).map(
      ([competitor, { won, lost }]) => ({
        competitor,
        won,
        lost,
        total: won + lost,
        winRate: won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 0,
      })
    );

    const lossReasons = Array.from(lossReasonMap.entries())
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count);

    const gapPatterns = Array.from(gapPatternMap.entries())
      .map(([gap, count]) => ({ gap, count }))
      .sort((a, b) => b.count - a.count);

    const totalWon = allRecords.filter((r) => r.outcome === 'won').length;
    const totalLost = allRecords.filter((r) => r.outcome === 'lost').length;
    const overallWinRate =
      totalWon + totalLost > 0
        ? Math.round((totalWon / (totalWon + totalLost)) * 100)
        : 0;

    return Response.json({
      analytics: {
        overallWinRate,
        totalWon,
        totalLost,
        winRateByCompetitor,
        lossReasons,
        gapPatterns,
      },
    });
  } catch (error) {
    console.error('GET /api/win-loss analytics error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to compute analytics' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    const errors: string[] = [];

    if (!body.opportunityId) {
      errors.push('Opportunity ID is required');
    } else if (!mongoose.Types.ObjectId.isValid(body.opportunityId)) {
      errors.push('Invalid opportunity ID');
    }

    if (!body.outcome) {
      errors.push('Outcome is required');
    } else if (!(WIN_LOSS_OUTCOMES as readonly string[]).includes(body.outcome)) {
      errors.push(`Invalid outcome. Must be one of: ${WIN_LOSS_OUTCOMES.join(', ')}`);
    }

    if (!body.primaryReason || (typeof body.primaryReason === 'string' && body.primaryReason.trim() === '')) {
      errors.push('Primary reason is required');
    }

    if (body.outcome === 'lost' && (!body.competitor || (typeof body.competitor === 'string' && body.competitor.trim() === ''))) {
      errors.push('Competitor is required when outcome is lost');
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    // Check that the opportunity is closed (Closed Won or Closed Lost)
    const opportunity = await Opportunity.findById(body.opportunityId).lean();
    if (!opportunity) {
      return Response.json({ error: 'Opportunity not found' }, { status: 404 });
    }

    if (opportunity.stage !== 'Closed Won' && opportunity.stage !== 'Closed Lost') {
      return Response.json(
        { error: 'Win/loss records can only be created for closed opportunities (Closed Won or Closed Lost)' },
        { status: 400 }
      );
    }

    const record = await WinLoss.create(body);
    return Response.json(record.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/win-loss error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create win/loss record' },
      { status: 500 }
    );
  }
}
