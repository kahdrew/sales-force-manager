import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';
import {
  STAGES,
  FORECAST_CATEGORIES,
  STAGE_PROBABILITIES,
} from '@/types';
import type { Stage } from '@/types';

/** Escape regex metacharacters so user input is treated as a literal string. */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface OpportunityFilter {
  $or?: Array<Record<string, unknown>>;
  stage?: string;
  forecastCategory?: string;
  owner?: { $regex: string; $options: string };
  amount?: { $gte?: number; $lte?: number };
  closeDate?: { $gte?: Date; $lte?: Date };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');
    const stage = searchParams.get('stage');
    const forecastCategory = searchParams.get('forecastCategory');
    const owner = searchParams.get('owner');
    const amountMin = searchParams.get('amountMin');
    const amountMax = searchParams.get('amountMax');
    const closeDateMin = searchParams.get('closeDateMin');
    const closeDateMax = searchParams.get('closeDateMax');
    const sortBy = searchParams.get('sortBy') || 'name';
    const sortOrder = searchParams.get('sortOrder') || 'asc';
    const parsedPage = parseInt(searchParams.get('page') || '1', 10);
    const parsedLimit = parseInt(searchParams.get('limit') || '10', 10);
    const page = Number.isFinite(parsedPage) ? Math.max(1, parsedPage) : 1;
    const limit = Number.isFinite(parsedLimit)
      ? Math.max(1, Math.min(100, parsedLimit))
      : 10;

    // Build filter query
    const filter: OpportunityFilter = {};

    if (search) {
      const escaped = escapeRegex(search);
      // Search by name or account name via lookup
      // We'll do a two-step: first find accounts matching search, then filter opps
      const matchingAccounts = await Account.find({
        name: { $regex: escaped, $options: 'i' },
      })
        .select('_id')
        .lean();
      const accountIds = matchingAccounts.map((a) => a._id);

      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { accountId: { $in: accountIds } },
      ];
    }

    if (stage && (STAGES as readonly string[]).includes(stage)) {
      filter.stage = stage;
    }

    if (
      forecastCategory &&
      (FORECAST_CATEGORIES as readonly string[]).includes(forecastCategory)
    ) {
      filter.forecastCategory = forecastCategory;
    }

    if (owner) {
      filter.owner = { $regex: escapeRegex(owner), $options: 'i' };
    }

    // Amount range filter
    if (amountMin || amountMax) {
      const amountFilter: { $gte?: number; $lte?: number } = {};
      if (amountMin) {
        const min = parseFloat(amountMin);
        if (Number.isFinite(min)) amountFilter.$gte = min;
      }
      if (amountMax) {
        const max = parseFloat(amountMax);
        if (Number.isFinite(max)) amountFilter.$lte = max;
      }
      if (Object.keys(amountFilter).length > 0) {
        filter.amount = amountFilter;
      }
    }

    // Close date range filter
    if (closeDateMin || closeDateMax) {
      const dateFilter: { $gte?: Date; $lte?: Date } = {};
      if (closeDateMin) {
        const minDate = new Date(closeDateMin);
        if (!isNaN(minDate.getTime())) dateFilter.$gte = minDate;
      }
      if (closeDateMax) {
        const maxDate = new Date(closeDateMax);
        if (!isNaN(maxDate.getTime())) dateFilter.$lte = maxDate;
      }
      if (Object.keys(dateFilter).length > 0) {
        filter.closeDate = dateFilter;
      }
    }

    // Build sort object
    const allowedSortFields = ['name', 'amount', 'closeDate', 'stage', 'owner'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const sortDirection = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const skip = (page - 1) * limit;

    // When sorting by stage, use aggregation with canonical pipeline order
    // instead of lexicographic sort
    const stageOrderMap: Record<string, number> = {
      'Prospect': 0,
      'Discovery': 1,
      'Scoping': 2,
      'Technical Validation': 3,
      'Business Case': 4,
      'Negotiation': 5,
      'Closed Won': 6,
      'Closed Lost': 7,
    };

    let opportunities;
    let total: number;

    if (sortField === 'stage') {
      // Use aggregation pipeline for stage sorting by canonical order
      const matchStage = Object.keys(filter).length > 0 ? [{ $match: filter }] : [];
      const pipeline = [
        ...matchStage,
        {
          $addFields: {
            stageOrder: {
              $switch: {
                branches: Object.entries(stageOrderMap).map(([stage, order]) => ({
                  case: { $eq: ['$stage', stage] },
                  then: order,
                })),
                default: 99,
              },
            },
          },
        },
        { $sort: { stageOrder: sortDirection as 1 | -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'accounts',
            localField: 'accountId',
            foreignField: '_id',
            as: '_accountLookup',
            pipeline: [{ $project: { name: 1 } }],
          },
        },
        {
          $addFields: {
            accountId: { $arrayElemAt: ['$_accountLookup', 0] },
          },
        },
        { $project: { _accountLookup: 0, stageOrder: 0 } },
      ];

      [opportunities, total] = await Promise.all([
        Opportunity.aggregate(pipeline),
        Opportunity.countDocuments(filter),
      ]);
    } else {
      const sort: Record<string, 1 | -1> = { [sortField]: sortDirection as 1 | -1 };
      [opportunities, total] = await Promise.all([
        Opportunity.find(filter)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .populate('accountId', 'name')
          .lean(),
        Opportunity.countDocuments(filter),
      ]);
    }

    const totalPages = Math.ceil(total / limit);

    return Response.json({
      opportunities,
      total,
      page,
      limit,
      totalPages,
    });
  } catch (error) {
    console.error('GET /api/opportunities error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch opportunities',
      },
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

    if (!body.accountId) {
      errors.push('Account ID is required');
    } else if (!mongoose.Types.ObjectId.isValid(body.accountId)) {
      errors.push('Invalid Account ID');
    } else {
      // Verify account exists
      const account = await Account.findById(body.accountId).lean();
      if (!account) {
        errors.push('Account not found');
      }
    }

    if (body.amount === undefined || body.amount === null) {
      errors.push('Amount is required');
    } else if (typeof body.amount !== 'number' || body.amount < 0) {
      errors.push('Amount must be a non-negative number');
    }

    if (!body.closeDate) {
      errors.push('Close date is required');
    } else {
      const date = new Date(body.closeDate);
      if (isNaN(date.getTime())) {
        errors.push('Invalid close date');
      }
    }

    if (!body.stage) {
      errors.push('Stage is required');
    } else if (!(STAGES as readonly string[]).includes(body.stage)) {
      errors.push(
        `Invalid stage. Must be one of: ${STAGES.join(', ')}`
      );
    }

    if (!body.owner || (typeof body.owner === 'string' && body.owner.trim() === '')) {
      errors.push('Owner is required');
    }

    if (
      body.forecastCategory &&
      !(FORECAST_CATEGORIES as readonly string[]).includes(body.forecastCategory)
    ) {
      errors.push(
        `Invalid forecast category. Must be one of: ${FORECAST_CATEGORIES.join(', ')}`
      );
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    // Set initial probability based on stage (stage is validated as required above)
    const stage = body.stage as Stage;
    const probability = STAGE_PROBABILITIES[stage];

    // Initialize stage history with the initial stage
    const opportunityData = {
      ...body,
      probability,
      stageHistory: [
        {
          fromStage: stage,
          toStage: stage,
          changedAt: new Date(),
          changedBy: body.owner || '',
        },
      ],
    };

    const opportunity = await Opportunity.create(opportunityData);

    return Response.json(opportunity.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/opportunities error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create opportunity',
      },
      { status: 500 }
    );
  }
}
