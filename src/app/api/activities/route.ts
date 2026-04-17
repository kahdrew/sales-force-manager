import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Activity from '@/lib/models/Activity';
import { ACTIVITY_TYPES } from '@/types';

interface ActivityFilter {
  type?: string;
  opportunityId?: mongoose.Types.ObjectId;
  contactId?: mongoose.Types.ObjectId;
  accountId?: mongoose.Types.ObjectId;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const opportunityId = searchParams.get('opportunityId');
    const contactId = searchParams.get('contactId');
    const accountId = searchParams.get('accountId');

    // Build filter query
    const filter: ActivityFilter = {};

    if (type && (ACTIVITY_TYPES as readonly string[]).includes(type)) {
      filter.type = type;
    }

    if (opportunityId && mongoose.Types.ObjectId.isValid(opportunityId)) {
      filter.opportunityId = new mongoose.Types.ObjectId(opportunityId);
    }

    if (contactId && mongoose.Types.ObjectId.isValid(contactId)) {
      filter.contactId = new mongoose.Types.ObjectId(contactId);
    }

    if (accountId && mongoose.Types.ObjectId.isValid(accountId)) {
      filter.accountId = new mongoose.Types.ObjectId(accountId);
    }

    const [activities, total] = await Promise.all([
      Activity.find(filter)
        .sort({ date: -1 })
        .populate('contactId', 'name email')
        .populate('opportunityId', 'name')
        .populate('accountId', 'name')
        .lean(),
      Activity.countDocuments(filter),
    ]);

    return Response.json({ activities, total });
  } catch (error) {
    console.error('GET /api/activities error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch activities' },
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

    if (!body.type) {
      errors.push('Activity type is required');
    } else if (!(ACTIVITY_TYPES as readonly string[]).includes(body.type)) {
      errors.push(`Invalid activity type. Must be one of: ${ACTIVITY_TYPES.join(', ')}`);
    }

    if (!body.description || (typeof body.description === 'string' && body.description.trim() === '')) {
      errors.push('Description is required');
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const activity = await Activity.create(body);

    return Response.json(activity.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/activities error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create activity' },
      { status: 500 }
    );
  }
}
