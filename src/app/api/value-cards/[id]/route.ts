import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import ValueCard from '@/lib/models/ValueCard';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid value card ID' }, { status: 400 });
    }

    const valueCard = await ValueCard.findById(id).lean();

    if (!valueCard) {
      return Response.json({ error: 'Value card not found' }, { status: 404 });
    }

    return Response.json({ valueCard });
  } catch (error) {
    console.error('GET /api/value-cards/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch value card' },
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
      return Response.json({ error: 'Invalid value card ID' }, { status: 400 });
    }

    const body = await request.json();

    const card = await ValueCard.findByIdAndUpdate(id, body, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();

    if (!card) {
      return Response.json({ error: 'Value card not found' }, { status: 404 });
    }

    return Response.json(card);
  } catch (error) {
    console.error('PUT /api/value-cards/:id error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to update value card' },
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
      return Response.json({ error: 'Invalid value card ID' }, { status: 400 });
    }

    const card = await ValueCard.findByIdAndDelete(id);

    if (!card) {
      return Response.json({ error: 'Value card not found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('DELETE /api/value-cards/:id error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to delete value card' },
      { status: 500 }
    );
  }
}
