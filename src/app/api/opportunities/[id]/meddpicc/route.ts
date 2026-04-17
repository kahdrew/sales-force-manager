import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';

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

    const opportunity = await Opportunity.findById(id);

    if (!opportunity) {
      return Response.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      );
    }

    // Allowed MEDDPICC component keys
    const allowedComponents = [
      'metrics',
      'economicBuyer',
      'decisionCriteria',
      'decisionProcess',
      'paperProcess',
      'implicatePain',
      'champion',
      'competition',
    ] as const;

    // Update only the provided MEDDPICC fields
    for (const component of allowedComponents) {
      if (body[component] !== undefined) {
        const currentComponent = opportunity.meddpicc[component] as Record<string, unknown>;
        const updates = body[component] as Record<string, unknown>;

        // Merge updates into existing component
        for (const [key, value] of Object.entries(updates)) {
          (currentComponent as Record<string, unknown>)[key] = value;
        }
      }
    }

    opportunity.markModified('meddpicc');
    await opportunity.save();

    return Response.json(opportunity.toJSON());
  } catch (error) {
    console.error('PUT /api/opportunities/:id/meddpicc error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update MEDDPICC',
      },
      { status: 500 }
    );
  }
}
