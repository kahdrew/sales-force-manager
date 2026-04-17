import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Activity from '@/lib/models/Activity';
import { ACTIVITY_TYPES } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid activity ID' }, { status: 400 });
    }

    const activity = await Activity.findById(id)
      .populate('contactId', 'name email')
      .populate('opportunityId', 'name')
      .populate('accountId', 'name')
      .lean();

    if (!activity) {
      return Response.json({ error: 'Activity not found' }, { status: 404 });
    }

    return Response.json({ activity });
  } catch (error) {
    console.error('GET /api/activities/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch activity' },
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
      return Response.json({ error: 'Invalid activity ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate type if provided
    if (body.type && !(ACTIVITY_TYPES as readonly string[]).includes(body.type)) {
      return Response.json(
        { error: `Invalid activity type. Must be one of: ${ACTIVITY_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    const activity = await Activity.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!activity) {
      return Response.json({ error: 'Activity not found' }, { status: 404 });
    }

    return Response.json(activity.toJSON());
  } catch (error) {
    console.error('PUT /api/activities/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update activity' },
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
      return Response.json({ error: 'Invalid activity ID' }, { status: 400 });
    }

    const activity = await Activity.findByIdAndDelete(id);

    if (!activity) {
      return Response.json({ error: 'Activity not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/activities/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete activity' },
      { status: 500 }
    );
  }
}
