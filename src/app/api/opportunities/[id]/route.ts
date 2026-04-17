import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import { FORECAST_CATEGORIES } from '@/types';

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

    // Strip 'stage' field — stage changes must go through /api/opportunities/[id]/stage
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { stage: _ignoredStage, ...updateBody } = body as Record<string, unknown>;

    // Validate fields if they're being updated
    const errors: string[] = [];

    if (
      updateBody.name !== undefined &&
      (typeof updateBody.name !== 'string' || (updateBody.name as string).trim() === '')
    ) {
      errors.push('Name cannot be empty');
    }

    if (updateBody.accountId !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(updateBody.accountId as string)) {
        errors.push('Invalid Account ID');
      } else {
        const account = await Account.findById(updateBody.accountId).lean();
        if (!account) {
          errors.push('Account not found');
        }
      }
    }

    if (updateBody.amount !== undefined) {
      if (typeof updateBody.amount !== 'number' || (updateBody.amount as number) < 0) {
        errors.push('Amount must be a positive number');
      }
    }

    if (updateBody.closeDate !== undefined) {
      const date = new Date(updateBody.closeDate as string);
      if (isNaN(date.getTime())) {
        errors.push('Invalid close date');
      }
    }

    if (updateBody.owner !== undefined) {
      if (typeof updateBody.owner !== 'string' || (updateBody.owner as string).trim() === '') {
        errors.push('Owner cannot be empty');
      }
    }

    if (updateBody.forecastCategory !== undefined) {
      if (
        !(FORECAST_CATEGORIES as readonly string[]).includes(
          updateBody.forecastCategory as typeof FORECAST_CATEGORIES[number]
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

    // Enforce forecast auto-rules for closed stages:
    // Closed Won → forecastCategory must be 'Commit'
    // Closed Lost → forecastCategory must be 'Omitted'
    const existingOpp = await Opportunity.findById(id).lean();
    if (!existingOpp) {
      return Response.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      );
    }

    const currentStage = (existingOpp as Record<string, unknown>).stage as string;
    if (currentStage === 'Closed Won') {
      delete (updateBody as Record<string, unknown>).forecastCategory;
      (updateBody as Record<string, unknown>).forecastCategory = 'Commit';
    } else if (currentStage === 'Closed Lost') {
      delete (updateBody as Record<string, unknown>).forecastCategory;
      (updateBody as Record<string, unknown>).forecastCategory = 'Omitted';
    }

    const opportunity = await Opportunity.findByIdAndUpdate(id, updateBody, {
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
