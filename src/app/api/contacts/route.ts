import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Contact from '@/lib/models/Contact';
import { ENGAGEMENT_LEVELS, RELATIONSHIP_STRENGTHS } from '@/types';

/** Escape regex metacharacters so user input is treated as a literal string. */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Normalize an enum filter value to match stored casing (e.g. 'champion' → 'Champion'). */
function normalizeEnum<T extends string>(value: string, validValues: readonly T[]): T | null {
  const lower = value.toLowerCase();
  return validValues.find((v) => v.toLowerCase() === lower) ?? null;
}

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
      const escaped = escapeRegex(search);
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    if (engagementLevel) {
      const normalized = normalizeEnum(engagementLevel, ENGAGEMENT_LEVELS);
      if (normalized) {
        filter.engagementLevel = normalized;
      }
    }

    if (relationshipStrength) {
      const normalized = normalizeEnum(relationshipStrength, RELATIONSHIP_STRENGTHS);
      if (normalized) {
        filter.relationshipStrength = normalized;
      }
    }

    if (accountId && mongoose.Types.ObjectId.isValid(accountId)) {
      filter.accountId = new mongoose.Types.ObjectId(accountId);
    }

    // Build sort
    const allowedSortFields = ['name', 'account'];
    const effectiveSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const sortDirection = sortOrder === 'desc' ? -1 : 1;

    // When sorting by account, use aggregation pipeline with $lookup to sort by account name
    if (effectiveSortBy === 'account') {
      const skip = (page - 1) * limit;

      // Build the match stage from our filter
      const matchStage: Record<string, unknown> = {};
      if (filter.$or) matchStage.$or = filter.$or;
      if (filter.engagementLevel) matchStage.engagementLevel = filter.engagementLevel;
      if (filter.relationshipStrength) matchStage.relationshipStrength = filter.relationshipStrength;
      if (filter.accountId) matchStage.accountId = filter.accountId;

      const pipeline: mongoose.PipelineStage[] = [
        { $match: matchStage },
        {
          $lookup: {
            from: 'accounts',
            localField: 'accountId',
            foreignField: '_id',
            as: 'accountData',
          },
        },
        {
          $addFields: {
            accountName: { $ifNull: [{ $arrayElemAt: ['$accountData.name', 0] }, ''] },
          },
        },
        { $sort: { accountName: sortDirection as 1 | -1 } },
        {
          $facet: {
            data: [{ $skip: skip }, { $limit: limit }],
            totalCount: [{ $count: 'count' }],
          },
        },
      ];

      const [result] = await Contact.aggregate(pipeline);
      const contacts = result?.data ?? [];
      const total = result?.totalCount?.[0]?.count ?? 0;

      // Populate accountId field to match the regular query format
      // Replace accountData lookup result with the standard accountId populated format
      const populatedContacts = contacts.map((c: Record<string, unknown>) => {
        const accountData = (c.accountData as Array<Record<string, unknown>>)?.[0];
        return {
          ...c,
          accountId: accountData ? { _id: accountData._id, name: accountData.name } : c.accountId,
          accountData: undefined,
          accountName: undefined,
        };
      });

      const totalPages = Math.ceil(total / limit);

      return Response.json({
        contacts: populatedContacts,
        total,
        page,
        limit,
        totalPages,
      });
    }

    // Standard find-based query for non-account sorting
    const sort: Record<string, 1 | -1> = { [effectiveSortBy]: sortDirection as 1 | -1 };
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
