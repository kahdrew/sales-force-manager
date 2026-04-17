import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import { STAGES, FORECAST_CATEGORIES } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid opportunity ID' }, { status: 400 });
    }

    const opportunity = await Opportunity.findById(id)
      .populate('accountId', 'name industry segment icpTier arr')
      .lean();

    if (!opportunity) {
      return Response.json({ error: 'Opportunity not found' }, { status: 404 });
    }

    // Fetch contacts associated with the same account
    const contacts = await Contact.find({
      accountId: opportunity.accountId._id || opportunity.accountId,
    }).lean();

    return Response.json({
      opportunity,
      contacts,
    });
  } catch (error) {
    console.error('GET /api/opportunities/:id error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch opportunity',
      },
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
      return Response.json({ error: 'Invalid opportunity ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate fields if they're being updated
    const errors: string[] = [];

    if (
      body.name !== undefined &&
      (typeof body.name !== 'string' || body.name.trim() === '')
    ) {
      errors.push('Name cannot be empty');
    }

    if (body.accountId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(body.accountId)) {
        errors.push('Invalid Account ID');
      } else {
        const account = await Account.findById(body.accountId).lean();
        if (!account) {
          errors.push('Account not found');
        }
      }
    }

    if (body.amount !== undefined) {
      if (typeof body.amount !== 'number' || body.amount < 0) {
        errors.push('Amount must be a non-negative number');
      }
    }

    if (body.closeDate !== undefined) {
      const date = new Date(body.closeDate);
      if (isNaN(date.getTime())) {
        errors.push('Invalid close date');
      }
    }

    if (body.stage !== undefined) {
      if (!(STAGES as readonly string[]).includes(body.stage)) {
        errors.push(`Invalid stage. Must be one of: ${STAGES.join(', ')}`);
      }
    }

    if (body.owner !== undefined) {
      if (typeof body.owner !== 'string' || body.owner.trim() === '') {
        errors.push('Owner cannot be empty');
      }
    }

    if (body.forecastCategory !== undefined) {
      if (
        !(FORECAST_CATEGORIES as readonly string[]).includes(
          body.forecastCategory
        )
      ) {
        errors.push(
          `Invalid forecast category. Must be one of: ${FORECAST_CATEGORIES.join(', ')}`
        );
      }
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const opportunity = await Opportunity.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!opportunity) {
      return Response.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      );
    }

    return Response.json(opportunity);
  } catch (error) {
    console.error('PUT /api/opportunities/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update opportunity',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid opportunity ID' }, { status: 400 });
    }

    const opportunity = await Opportunity.findByIdAndDelete(id);

    if (!opportunity) {
      return Response.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      );
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/opportunities/:id error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to delete opportunity',
      },
      { status: 500 }
    );
  }
}
