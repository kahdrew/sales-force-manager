import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import type { ForecastCategory } from '@/types';
import { FORECAST_CATEGORIES } from '@/types';

/**
 * Quarter date ranges using UTC dates for consistent timezone handling.
 * Uses $gte start and $lt nextStart for a clean, non-overlapping range.
 */
function getQuarterDateRange(
  quarter: string,
  year: number
): { start: Date; end: Date } | null {
  switch (quarter) {
    case 'Q1':
      return {
        start: new Date(Date.UTC(year, 0, 1)),
        end: new Date(Date.UTC(year, 3, 1)),
      };
    case 'Q2':
      return {
        start: new Date(Date.UTC(year, 3, 1)),
        end: new Date(Date.UTC(year, 6, 1)),
      };
    case 'Q3':
      return {
        start: new Date(Date.UTC(year, 6, 1)),
        end: new Date(Date.UTC(year, 9, 1)),
      };
    case 'Q4':
      return {
        start: new Date(Date.UTC(year, 9, 1)),
        end: new Date(Date.UTC(year + 1, 0, 1)),
      };
    default:
      return null;
  }
}

interface OpportunityRow {
  _id: string;
  name: string;
  amount: number;
  closeDate: string;
  stage: string;
  forecastCategory: ForecastCategory;
  accountId: { _id: string; name: string } | string;
}

interface CategoryGroup {
  category: ForecastCategory;
  opportunities: OpportunityRow[];
  subtotal: number;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const quarter = searchParams.get('quarter');
    const yearParam = searchParams.get('year');

    const year = yearParam ? parseInt(yearParam, 10) : new Date().getFullYear();

    // Build query filter based on quarter
    const query: Record<string, unknown> = {};

    if (quarter) {
      const range = getQuarterDateRange(quarter, year);
      if (range) {
        query.closeDate = { $gte: range.start, $lt: range.end };
      }
    }

    const opportunities: OpportunityRow[] = await Opportunity.find(query)
      .populate('accountId', 'name')
      .select('name amount closeDate stage forecastCategory accountId')
      .sort({ amount: -1 })
      .lean<OpportunityRow[]>();

    // Group by forecast category
    const groups: CategoryGroup[] = FORECAST_CATEGORIES.map((category) => {
      const categoryOpps = opportunities.filter(
        (o) => o.forecastCategory === category
      );
      const subtotal = categoryOpps.reduce((sum, o) => sum + o.amount, 0);
      return {
        category,
        opportunities: categoryOpps,
        subtotal,
      };
    });

    const grandTotal = groups.reduce((sum, g) => sum + g.subtotal, 0);

    return Response.json({
      groups,
      grandTotal,
      quarter: quarter || null,
      year,
    });
  } catch (error) {
    console.error('GET /api/forecasts error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch forecast data',
      },
      { status: 500 }
    );
  }
}
