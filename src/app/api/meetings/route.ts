import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Meeting from '@/lib/models/Meeting';
import Activity from '@/lib/models/Activity';
import { MEETING_TYPES } from '@/types';

interface MeetingFilter {
  type?: string;
  dateTime?: { $gte?: Date; $lte?: Date };
  opportunityId?: mongoose.Types.ObjectId;
  attendees?: mongoose.Types.ObjectId;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const opportunityId = searchParams.get('opportunityId');
    const contactId = searchParams.get('contactId');
    const sortBy = searchParams.get('sortBy') || 'dateTime';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Build filter query
    const filter: MeetingFilter = {};

    if (type && (MEETING_TYPES as readonly string[]).includes(type)) {
      filter.type = type;
    }

    if (dateFrom || dateTo) {
      filter.dateTime = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!isNaN(from.getTime())) {
          filter.dateTime.$gte = from;
        }
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (!isNaN(to.getTime())) {
          // Set to end of day
          to.setHours(23, 59, 59, 999);
          filter.dateTime.$lte = to;
        }
      }
    }

    if (opportunityId && mongoose.Types.ObjectId.isValid(opportunityId)) {
      filter.opportunityId = new mongoose.Types.ObjectId(opportunityId);
    }

    if (contactId && mongoose.Types.ObjectId.isValid(contactId)) {
      filter.attendees = new mongoose.Types.ObjectId(contactId);
    }

    // Build sort object
    const allowedSortFields = ['dateTime', 'title', 'type', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'dateTime';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection };

    const [meetings, total] = await Promise.all([
      Meeting.find(filter)
        .sort(sort)
        .populate('opportunityId', 'name accountId')
        .populate('attendees', 'name email')
        .lean(),
      Meeting.countDocuments(filter),
    ]);

    return Response.json({
      meetings,
      total,
    });
  } catch (error) {
    console.error('GET /api/meetings error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch meetings' },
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

    if (!body.title || (typeof body.title === 'string' && body.title.trim() === '')) {
      errors.push('Title is required');
    }

    if (!body.type) {
      errors.push('Type is required');
    } else if (!(MEETING_TYPES as readonly string[]).includes(body.type)) {
      errors.push(`Invalid meeting type. Must be one of: ${MEETING_TYPES.join(', ')}`);
    }

    if (!body.dateTime) {
      errors.push('Date/time is required');
    } else {
      const dt = new Date(body.dateTime);
      if (isNaN(dt.getTime())) {
        errors.push('Invalid date/time format');
      }
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const meeting = await Meeting.create(body);

    // Auto-create a 'Meeting' type activity when a meeting is logged
    try {
      const activityData: Record<string, unknown> = {
        type: 'Meeting',
        description: `Meeting: ${body.title} (${body.type})`,
        date: body.dateTime ? new Date(body.dateTime) : new Date(),
      };

      if (meeting.opportunityId) {
        activityData.opportunityId = meeting.opportunityId;

        // Look up the opportunity to get the accountId
        const Opportunity = mongoose.models.Opportunity;
        if (Opportunity) {
          const opp = await Opportunity.findById(meeting.opportunityId).select('accountId').lean();
          if (opp && (opp as { accountId?: mongoose.Types.ObjectId }).accountId) {
            activityData.accountId = (opp as { accountId: mongoose.Types.ObjectId }).accountId;
          }
        }
      }

      if (meeting.attendees && meeting.attendees.length > 0) {
        activityData.contactId = meeting.attendees[0];
      }

      await Activity.create(activityData);
    } catch (activityError) {
      // Log but don't fail the meeting creation
      console.error('Failed to auto-create activity for meeting:', activityError);
    }

    return Response.json(meeting.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/meetings error:', error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create meeting' },
      { status: 500 }
    );
  }
}
