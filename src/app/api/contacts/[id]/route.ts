import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Contact from '@/lib/models/Contact';
import Meeting from '@/lib/models/Meeting';
import { ENGAGEMENT_LEVELS, RELATIONSHIP_STRENGTHS } from '@/types';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid contact ID' }, { status: 400 });
    }

    const contact = await Contact.findById(id)
      .populate('accountId', 'name industry segment')
      .lean();

    if (!contact) {
      return Response.json({ error: 'Contact not found' }, { status: 404 });
    }

    return Response.json(contact);
  } catch (error) {
    console.error('GET /api/contacts/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch contact' },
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
      return Response.json({ error: 'Invalid contact ID' }, { status: 400 });
    }

    const body = await request.json();

    // Validate fields if they're being updated
    const errors: string[] = [];

    if (body.name !== undefined && (typeof body.name !== 'string' || body.name.trim() === '')) {
      errors.push('Name cannot be empty');
    }

    if (body.email !== undefined) {
      if (typeof body.email !== 'string' || body.email.trim() === '') {
        errors.push('Email cannot be empty');
      } else if (!EMAIL_REGEX.test(body.email.trim())) {
        errors.push('Please provide a valid email address');
      }
    }

    if (body.engagementLevel !== undefined && !(ENGAGEMENT_LEVELS as readonly string[]).includes(body.engagementLevel)) {
      errors.push(`Invalid engagement level. Must be one of: ${ENGAGEMENT_LEVELS.join(', ')}`);
    }

    if (body.relationshipStrength !== undefined && !(RELATIONSHIP_STRENGTHS as readonly string[]).includes(body.relationshipStrength)) {
      errors.push(`Invalid relationship strength. Must be one of: ${RELATIONSHIP_STRENGTHS.join(', ')}`);
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    const contact = await Contact.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!contact) {
      return Response.json({ error: 'Contact not found' }, { status: 404 });
    }

    return Response.json(contact);
  } catch (error) {
    console.error('PUT /api/contacts/:id error:', error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update contact' },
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
      return Response.json({ error: 'Invalid contact ID' }, { status: 400 });
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return Response.json({ error: 'Contact not found' }, { status: 404 });
    }

    // Remove contact from any meeting attendees
    await Meeting.updateMany(
      { attendees: id },
      { $pull: { attendees: id } }
    );

    await Contact.findByIdAndDelete(id);

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/contacts/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete contact' },
      { status: 500 }
    );
  }
}
