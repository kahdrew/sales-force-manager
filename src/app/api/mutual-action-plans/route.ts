import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import MutualActionPlan from '@/lib/models/MutualActionPlan';
import Opportunity from '@/lib/models/Opportunity';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    // Register Opportunity model for populate
    void Opportunity;

    const searchParams = request.nextUrl.searchParams;
    const opportunityId = searchParams.get('opportunityId');

    const filter: Record<string, unknown> = {};

    if (opportunityId && mongoose.Types.ObjectId.isValid(opportunityId)) {
      filter.opportunityId = new mongoose.Types.ObjectId(opportunityId);
    }

    const plans = await MutualActionPlan.find(filter)
      .populate('opportunityId', 'name stage amount closeDate')
      .sort({ createdAt: -1 })
      .lean();

    return Response.json({ plans, total: plans.length });
  } catch (error) {
    console.error('GET /api/mutual-action-plans error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch mutual action plans' },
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
      errors.push('Opportunity is required');
    } else if (!mongoose.Types.ObjectId.isValid(body.opportunityId)) {
      errors.push('Invalid opportunity ID');
    }

    if (!body.targetCloseDate) {
      errors.push('Target close date is required');
    } else {
      const d = new Date(body.targetCloseDate);
      if (isNaN(d.getTime())) {
        errors.push('Invalid target close date');
      }
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    // Check the opportunity exists
    const opp = await Opportunity.findById(body.opportunityId);
    if (!opp) {
      return Response.json({ error: 'Opportunity not found' }, { status: 404 });
    }

    const plan = await MutualActionPlan.create({
      opportunityId: body.opportunityId,
      targetCloseDate: new Date(body.targetCloseDate),
      milestones: (body.milestones || []).map((m: Record<string, unknown>) => ({
        name: m.name,
        targetDate: m.targetDate ? new Date(m.targetDate as string) : undefined,
        actualDate: m.actualDate ? new Date(m.actualDate as string) : undefined,
        owner: m.owner || 'seller',
        status: m.status || 'pending',
        dependencies: m.dependencies || '',
      })),
    });

    return Response.json(plan, { status: 201 });
  } catch (error) {
    console.error('POST /api/mutual-action-plans error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create mutual action plan' },
      { status: 500 }
    );
  }
}
