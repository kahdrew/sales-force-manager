import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import WinLoss from '@/lib/models/WinLoss';
import Opportunity from '@/lib/models/Opportunity';
import { WIN_LOSS_OUTCOMES } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    // Ensure Opportunity model is registered for populate
    void Opportunity;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid win/loss record ID' }, { status: 400 });
    }

    const record = await WinLoss.findById(id)
      .populate('opportunityId', 'name stage amount accountId')
      .lean();

    if (!record) {
      return Response.json({ error: 'Win/loss record not found' }, { status: 404 });
    }

    return Response.json({ record });
  } catch (error) {
    console.error('GET /api/win-loss/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch win/loss record' },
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
      return Response.json({ error: 'Invalid win/loss record ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate outcome if provided
    if (body.outcome && !(WIN_LOSS_OUTCOMES as readonly string[]).includes(body.outcome)) {
      return Response.json(
        { error: `Invalid outcome. Must be one of: ${WIN_LOSS_OUTCOMES.join(', ')}` },
        { status: 400 }
      );
    }

    const record = await WinLoss.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!record) {
      return Response.json({ error: 'Win/loss record not found' }, { status: 404 });
    }

    return Response.json(record);
  } catch (error) {
    console.error('PUT /api/win-loss/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update win/loss record' },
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
      return Response.json({ error: 'Invalid win/loss record ID' }, { status: 400 });
    }

    const record = await WinLoss.findByIdAndDelete(id);

    if (!record) {
      return Response.json({ error: 'Win/loss record not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/win-loss/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete win/loss record' },
      { status: 500 }
    );
  }
}
