import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid account ID' }, { status: 400 });
    }

    const account = await Account.findById(id).lean();

    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    // Fetch associated contacts and opportunities
    const [contacts, opportunities] = await Promise.all([
      Contact.find({ accountId: id }).lean(),
      Opportunity.find({ accountId: id }).lean(),
    ]);

    return Response.json({
      account,
      contacts,
      opportunities,
    });
  } catch (error) {
    console.error('GET /api/accounts/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch account' },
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
      return Response.json({ error: 'Invalid account ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate required fields if they're being updated
    const errors: string[] = [];

    if (body.name !== undefined && (typeof body.name !== 'string' || body.name.trim() === '')) {
      errors.push('Name cannot be empty');
    }

    if (body.industry !== undefined && (typeof body.industry !== 'string' || body.industry.trim() === '')) {
      errors.push('Industry cannot be empty');
    }

    if (body.segment !== undefined && !body.segment) {
      errors.push('Segment cannot be empty');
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

    const account = await Account.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    return Response.json(account);
  } catch (error) {
    console.error('PUT /api/accounts/:id error:', error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update account' },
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
      return Response.json({ error: 'Invalid account ID' }, { status: 400 });
    }

    const account = await Account.findById(id);

    if (!account) {
      return Response.json({ error: 'Account not found' }, { status: 404 });
    }

    // Check for associated opportunities
    const opportunityCount = await Opportunity.countDocuments({ accountId: id });

    if (opportunityCount > 0) {
      return Response.json(
        {
          error: `Cannot delete account with ${opportunityCount} associated opportunit${opportunityCount === 1 ? 'y' : 'ies'}. Please delete or reassign the opportunities first.`,
          opportunityCount,
        },
        { status: 409 }
      );
    }

    await Account.findByIdAndDelete(id);

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/accounts/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete account' },
      { status: 500 }
    );
  }
}
