import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Account from '@/lib/models/Account';

/** Escape regex metacharacters so user input is treated as a literal string. */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface AccountFilter {
  name?: { $regex: string; $options: string };
  segment?: string;
  icpTier?: string;
  industry?: string;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const segment = searchParams.get('segment');
    const icpTier = searchParams.get('icpTier');
    const industry = searchParams.get('industry');
    const sortBy = searchParams.get('sortBy') || 'name';
    const sortOrder = searchParams.get('sortOrder') || 'asc';
    const parsedPage = parseInt(searchParams.get('page') || '1', 10);
    const parsedLimit = parseInt(searchParams.get('limit') || '10', 10);
    const page = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(100, parsedLimit)) : 10;

    // Build filter query
    const filter: AccountFilter = {};

    if (search) {
      filter.name = { $regex: escapeRegex(search), $options: 'i' };
    }

    if (segment) {
      filter.segment = segment;
    }

    if (icpTier) {
      filter.icpTier = icpTier;
    }

    if (industry) {
      filter.industry = industry;
    }

    // Build sort object
    const allowedSortFields = ['name', 'arr', 'employeeCount'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const sortDirection = sortOrder === 'desc' ? -1 : 1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection };

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const [accounts, total] = await Promise.all([
      Account.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Account.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return Response.json({
      accounts,
      total,
      page,
      limit,
      totalPages,
    });
  } catch (error) {
    console.error('GET /api/accounts error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch accounts' },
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

    if (!body.name || (typeof body.name === 'string' && body.name.trim() === '')) {
      errors.push('Name is required');
    }

    if (!body.industry || (typeof body.industry === 'string' && body.industry.trim() === '')) {
      errors.push('Industry is required');
    }

    if (!body.segment) {
      errors.push('Segment is required');
    }

    // Validate numeric fields
    if (body.employeeCount !== undefined && body.employeeCount !== null) {
      if (typeof body.employeeCount !== 'number' || body.employeeCount < 0) {
        errors.push('Employee count must be a non-negative number');
      }
    }

    if (body.arr !== undefined && body.arr !== null) {
      if (typeof body.arr !== 'number' || body.arr < 0) {
        errors.push('ARR must be a non-negative number');
      }
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const account = await Account.create(body);

    return Response.json(account.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/accounts error:', error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create account' },
      { status: 500 }
    );
  }
}
