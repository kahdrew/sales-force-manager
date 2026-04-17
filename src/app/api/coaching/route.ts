import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import CoachingSession from '@/lib/models/CoachingSession';
import Opportunity from '@/lib/models/Opportunity';
import { COACHING_SESSION_TYPES } from '@/types';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type');
    const rep = searchParams.get('rep');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    const filter: Record<string, unknown> = {};

    if (type && COACHING_SESSION_TYPES.includes(type as typeof COACHING_SESSION_TYPES[number])) {
      filter.type = type;
    }

    if (rep && rep.trim()) {
      filter.repName = { $regex: rep.trim(), $options: 'i' };
    }

    if (dateFrom || dateTo) {
      const dateFilter: Record<string, Date> = {};
      if (dateFrom) {
        dateFilter.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        const endDate = new Date(dateTo);
        endDate.setDate(endDate.getDate() + 1);
        dateFilter.$lt = endDate;
      }
      filter.date = dateFilter;
    }

    // Ensure Opportunity model is registered for populate
    void Opportunity;

    const [sessions, total] = await Promise.all([
      CoachingSession.find(filter)
        .populate('opportunityId', 'name stage amount')
        .sort({ date: -1 })
        .lean(),
      CoachingSession.countDocuments(filter),
    ]);

    return Response.json({ sessions, total });
  } catch (error) {
    console.error('GET /api/coaching error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch coaching sessions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    if (!body.repName || (typeof body.repName === 'string' && body.repName.trim() === '')) {
      return Response.json({ error: 'Rep name is required' }, { status: 400 });
    }

    if (!body.managerName || (typeof body.managerName === 'string' && body.managerName.trim() === '')) {
      return Response.json({ error: 'Manager name is required' }, { status: 400 });
    }

    if (!body.date) {
      return Response.json({ error: 'Date is required' }, { status: 400 });
    }

    if (!body.type) {
      return Response.json({ error: 'Session type is required' }, { status: 400 });
    }

    if (!COACHING_SESSION_TYPES.includes(body.type)) {
      return Response.json(
        { error: `Invalid session type. Must be one of: ${COACHING_SESSION_TYPES.join(', ')}` },
        { status: 400 }
      );
    }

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

    const session = await CoachingSession.create(body);
    return Response.json(session.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/coaching error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create coaching session' },
      { status: 500 }
    );
  }
}
