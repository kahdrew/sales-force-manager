import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import CoachingSession from '@/lib/models/CoachingSession';
import Opportunity from '@/lib/models/Opportunity';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid coaching session ID' }, { status: 400 });
    }

    // Ensure Opportunity model is registered for populate
    void Opportunity;

    const session = await CoachingSession.findById(id)
      .populate('opportunityId', 'name stage amount')
      .lean();

    if (!session) {
      return Response.json({ error: 'Coaching session not found' }, { status: 404 });
    }

    return Response.json({ session });
  } catch (error) {
    console.error('GET /api/coaching/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch coaching session' },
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
      return Response.json({ error: 'Invalid coaching session ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate scores if provided
    if (body.meddpiccScore !== undefined) {
      const score = Number(body.meddpiccScore);
      if (isNaN(score) || score < 0 || score > 100) {
        return Response.json({ error: 'MEDDPICC score must be a number between 0 and 100' }, { status: 400 });
      }
    }

    if (body.cotmAlignmentScore !== undefined) {
      const score = Number(body.cotmAlignmentScore);
      if (isNaN(score) || score < 0 || score > 100) {
        return Response.json({ error: 'CoTM alignment score must be a number between 0 and 100' }, { status: 400 });
      }
    }

    // Handle clearing the opportunityId: if explicitly set to null or empty string, unset it
    const updateOps: Record<string, unknown> = {};
    if (body.opportunityId === null || body.opportunityId === '') {
      const rest = Object.fromEntries(
        Object.entries(body).filter(([key]) => key !== 'opportunityId')
      );
      Object.assign(updateOps, { $set: rest, $unset: { opportunityId: 1 } });
    } else {
      updateOps.$set = body;
    }

    const session = await CoachingSession.findByIdAndUpdate(id, updateOps, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!session) {
      return Response.json({ error: 'Coaching session not found' }, { status: 404 });
    }

    return Response.json(session);
  } catch (error) {
    console.error('PUT /api/coaching/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update coaching session' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid coaching session ID' }, { status: 400 });
    }

    const session = await CoachingSession.findByIdAndDelete(id);

    if (!session) {
      return Response.json({ error: 'Coaching session not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/coaching/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete coaching session' },
      { status: 500 }
    );
  }
}
