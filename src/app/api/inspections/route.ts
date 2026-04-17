import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import DealInspection from '@/lib/models/DealInspection';
import Opportunity from '@/lib/models/Opportunity';
import { RISK_LEVELS } from '@/types';

interface InspectionFilter {
  opportunityId?: mongoose.Types.ObjectId;
  riskLevel?: string;
  inspectionDate?: { $gte?: Date; $lte?: Date };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    // Ensure Opportunity model is registered for populate
    void Opportunity;

    const searchParams = request.nextUrl.searchParams;
    const opportunityId = searchParams.get('opportunityId');
    const riskLevel = searchParams.get('riskLevel');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const sortBy = searchParams.get('sortBy') || 'inspectionDate';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const filter: InspectionFilter = {};

    if (opportunityId && mongoose.Types.ObjectId.isValid(opportunityId)) {
      filter.opportunityId = new mongoose.Types.ObjectId(opportunityId);
    }

    if (riskLevel && (RISK_LEVELS as readonly string[]).includes(riskLevel)) {
      filter.riskLevel = riskLevel;
    }

    if (dateFrom || dateTo) {
      filter.inspectionDate = {};
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (!isNaN(from.getTime())) {
          filter.inspectionDate.$gte = from;
        }
      }
      if (dateTo) {
        const to = new Date(dateTo);
        if (!isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999);
          filter.inspectionDate.$lte = to;
        }
      }
    }

    const allowedSortFields = ['inspectionDate', 'inspector', 'riskLevel', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'inspectionDate';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDirection };

    const [inspections, total] = await Promise.all([
      DealInspection.find(filter)
        .sort(sort)
        .populate('opportunityId', 'name stage amount')
        .lean(),
      DealInspection.countDocuments(filter),
    ]);

    return Response.json({ inspections, total });
  } catch (error) {
    console.error('GET /api/inspections error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch inspections' },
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

    if (!body.inspectionDate) {
      errors.push('Inspection date is required');
    } else {
      const dt = new Date(body.inspectionDate);
      if (isNaN(dt.getTime())) {
        errors.push('Invalid inspection date format');
      }
    }

    if (!body.inspector || (typeof body.inspector === 'string' && body.inspector.trim() === '')) {
      errors.push('Inspector name is required');
    }

    if (!body.riskLevel) {
      errors.push('Risk level is required');
    } else if (!(RISK_LEVELS as readonly string[]).includes(body.riskLevel)) {
      errors.push(`Invalid risk level. Must be one of: ${RISK_LEVELS.join(', ')}`);
    }

    if (!body.opportunityId) {
      errors.push('Opportunity ID is required');
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const inspection = await DealInspection.create(body);
    return Response.json(inspection.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/inspections error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create inspection' },
      { status: 500 }
    );
  }
}
