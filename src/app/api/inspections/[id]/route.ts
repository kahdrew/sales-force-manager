import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import DealInspection from '@/lib/models/DealInspection';
import Opportunity from '@/lib/models/Opportunity';
import { RISK_LEVELS } from '@/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    // Ensure Opportunity model is registered for populate
    void Opportunity;

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid inspection ID' }, { status: 400 });
    }

    const inspection = await DealInspection.findById(id)
      .populate('opportunityId', 'name stage amount accountId')
      .lean();

    if (!inspection) {
      return Response.json({ error: 'Inspection not found' }, { status: 404 });
    }

    return Response.json({ inspection });
  } catch (error) {
    console.error('GET /api/inspections/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch inspection' },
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
      return Response.json({ error: 'Invalid inspection ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate riskLevel if provided
    if (body.riskLevel && !(RISK_LEVELS as readonly string[]).includes(body.riskLevel)) {
      return Response.json(
        { error: `Invalid risk level. Must be one of: ${RISK_LEVELS.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate inspectionDate if provided
    if (body.inspectionDate) {
      const dt = new Date(body.inspectionDate);
      if (isNaN(dt.getTime())) {
        return Response.json({ error: 'Invalid inspection date format' }, { status: 400 });
      }
    }

    const inspection = await DealInspection.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!inspection) {
      return Response.json({ error: 'Inspection not found' }, { status: 404 });
    }

    return Response.json(inspection);
  } catch (error) {
    console.error('PUT /api/inspections/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update inspection' },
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
      return Response.json({ error: 'Invalid inspection ID' }, { status: 400 });
    }

    const inspection = await DealInspection.findByIdAndDelete(id);

    if (!inspection) {
      return Response.json({ error: 'Inspection not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/inspections/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete inspection' },
      { status: 500 }
    );
  }
}
