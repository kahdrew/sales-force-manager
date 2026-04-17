import { type NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import ValueCard from '@/lib/models/ValueCard';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search');

    const filter: Record<string, unknown> = {};

    if (search && search.trim()) {
      filter.solutionName = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const [valueCards, total] = await Promise.all([
      ValueCard.find(filter)
        .sort({ updatedAt: -1 })
        .lean(),
      ValueCard.countDocuments(filter),
    ]);

    return Response.json({ valueCards, total });
  } catch (error) {
    console.error('GET /api/value-cards error:', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch value cards' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Validate required fields
    if (!body.solutionName || (typeof body.solutionName === 'string' && body.solutionName.trim() === '')) {
      return Response.json({ error: 'Solution name is required' }, { status: 400 });
    }

    const card = await ValueCard.create(body);
    return Response.json(card.toJSON(), { status: 201 });
  } catch (error) {
    console.error('POST /api/value-cards error:', error);

    if (error instanceof Error && error.name === 'ValidationError') {
      return Response.json({ error: error.message }, { status: 400 });
    }

    return Response.json(
      { error: error instanceof Error ? error.message : 'Failed to create value card' },
      { status: 500 }
    );
  }
}
