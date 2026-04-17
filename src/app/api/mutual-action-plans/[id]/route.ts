import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import MutualActionPlan from '@/lib/models/MutualActionPlan';
import Opportunity from '@/lib/models/Opportunity';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    void Opportunity;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid plan ID' }, { status: 400 });
    }

    const plan = await MutualActionPlan.findById(id)
      .populate('opportunityId', 'name stage amount closeDate')
      .lean();

    if (!plan) {
      return Response.json({ error: 'Mutual action plan not found' }, { status: 404 });
    }

    return Response.json({ plan });
  } catch (error) {
    console.error('GET /api/mutual-action-plans/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch mutual action plan' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid plan ID' }, { status: 400 });
    }

    const body = await request.json();

    const updateData: Record<string, unknown> = {};

    if (body.targetCloseDate !== undefined) {
      const d = new Date(body.targetCloseDate);
      if (isNaN(d.getTime())) {
        return Response.json({ error: 'Invalid target close date' }, { status: 400 });
      }
      updateData.targetCloseDate = d;
    }

    if (body.milestones !== undefined) {
      updateData.milestones = (body.milestones as Record<string, unknown>[]).map((m) => ({
        name: m.name,
        targetDate: m.targetDate ? new Date(m.targetDate as string) : undefined,
        actualDate: m.actualDate ? new Date(m.actualDate as string) : undefined,
        owner: m.owner || 'seller',
        status: m.status || 'pending',
        dependencies: m.dependencies || '',
      }));
    }

    const plan = await MutualActionPlan.findByIdAndUpdate(id, updateData, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!plan) {
      return Response.json({ error: 'Mutual action plan not found' }, { status: 404 });
    }

    return Response.json(plan);
  } catch (error) {
    console.error('PUT /api/mutual-action-plans/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update mutual action plan' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid plan ID' }, { status: 400 });
    }

    const plan = await MutualActionPlan.findByIdAndDelete(id);

    if (!plan) {
      return Response.json({ error: 'Mutual action plan not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/mutual-action-plans/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete mutual action plan' },
      { status: 500 }
    );
  }
}
