import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Contact from '@/lib/models/Contact';
import { ENGAGEMENT_LEVELS, RELATIONSHIP_STRENGTHS } from '@/types';

interface ContactFilter {
  $or?: Array<{ name?: { $regex: string; $options: string }; email?: { $regex: string; $options: string } }>;
  engagementLevel?: string;
  relationshipStrength?: string;
  accountId?: mongoose.Types.ObjectId;
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const engagementLevel = searchParams.get('engagementLevel');
    const relationshipStrength = searchParams.get('relationshipStrength');
    const accountId = searchParams.get('accountId');
    const sortBy = searchParams.get('sortBy') || 'name';
    const sortOrder = searchParams.get('sortOrder') || 'asc';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '10', 10)));

    // Build filter query
    const filter: ContactFilter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (engagementLevel) {
      filter.engagementLevel = engagementLevel;
    }

    if (relationshipStrength) {
      filter.relationshipStrength = relationshipStrength;
    }

    if (accountId && mongoose.Types.ObjectId.isValid(accountId)) {
      filter.accountId = new mongoose.Types.ObjectId(accountId);
    }

    // Build sort object
    const allowedSortFields = ['name', 'account'];
    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy === 'account' ? 'accountId' : sortBy
      : 'name';
    const sortDirection = sortOrder === 'desc' ? -1 : 1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection };

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const [contacts, total] = await Promise.all([
      Contact.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('accountId', 'name')
        .lean(),
      Contact.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return Response.json({
      contacts,
      total,
      page,
      limit,
      totalPages,
    });
  } catch (error) {
    console.error('GET /api/contacts error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    const errors: string[] = [];

    if (!body.name || (typeof body.name === 'string' && body.name.trim() === '')) {
      errors.push('Name is required');
    }

    if (!body.email || (typeof body.email === 'string' && body.email.trim() === '')) {
      errors.push('Email is required');
    } else if (typeof body.email === 'string' && !EMAIL_REGEX.test(body.email.trim())) {
      errors.push('Please provide a valid email address');
    }

    if (body.engagementLevel && !(ENGAGEMENT_LEVELS as readonly string[]).includes(body.engagementLevel)) {
      errors.push(`Invalid engagement level. Must be one of: ${ENGAGEMENT_LEVELS.join(', ')}`);
    }

    if (body.relationshipStrength && !(RELATIONSHIP_STRENGTHS as readonly string[]).includes(body.relationshipStrength)) {
      errors.push(`Invalid relationship strength. Must be one of: ${RELATIONSHIP_STRENGTHS.join(', ')}`);
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const contact = await Contact.create(body);

    return Response.json(contact.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/contacts error:', error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create contact' },
      { status: 500 }
    );
  }
}
