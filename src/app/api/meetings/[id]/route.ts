import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Meeting from '@/lib/models/Meeting';
import { MEETING_TYPES } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid meeting ID' }, { status: 400 });
    }

    const meeting = await Meeting.findById(id)
      .populate('opportunityId', 'name accountId')
      .populate('attendees', 'name email title role')
      .lean();

    if (!meeting) {
      return Response.json({ error: 'Meeting not found' }, { status: 404 });
    }

    return Response.json({ meeting });
  } catch (error) {
    console.error('GET /api/meetings/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch meeting' },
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
      return Response.json({ error: 'Invalid meeting ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate type if provided
    if (body.type && !(MEETING_TYPES as readonly string[]).includes(body.type)) {
      return Response.json(
        { error: `Invalid meeting type. Must be one of: ${MEETING_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate dateTime if provided
    if (body.dateTime) {
      const dt = new Date(body.dateTime);
      if (isNaN(dt.getTime())) {
        return Response.json({ error: 'Invalid date/time format' }, { status: 400 });
      }
    }

    const meeting = await Meeting.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!meeting) {
      return Response.json({ error: 'Meeting not found' }, { status: 404 });
    }

    return Response.json(meeting);
  } catch (error) {
    console.error('PUT /api/meetings/:id error:', error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update meeting' },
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
      return Response.json({ error: 'Invalid meeting ID' }, { status: 400 });
    }

    const meeting = await Meeting.findByIdAndDelete(id);

    if (!meeting) {
      return Response.json({ error: 'Meeting not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/meetings/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete meeting' },
      { status: 500 }
    );
  }
}
