import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import { STAGES, STAGE_PROBABILITIES } from '@/types';
import type { Stage } from '@/types';

/**
 * Exit criteria per stage. These must be met before advancing out of a stage.
 * Each criterion maps to a field path and a check function.
 */
interface ExitCriterion {
  label: string;
  check: (opp: Record<string, unknown>) => boolean;
}

const STAGE_EXIT_CRITERIA: Partial<Record<Stage, ExitCriterion[]>> = {
  Prospect: [
    {
      label: 'Opportunity must have a description',
      check: (opp) => Boolean(opp.description && (opp.description as string).trim() !== ''),
    },
  ],
  Discovery: [
    {
      label: 'MEDDPICC Implicate Pain must be scored',
      check: (opp) => {
        const meddpicc = opp.meddpicc as Record<string, Record<string, unknown>> | undefined;
        return Boolean(meddpicc?.implicatePain?.score && (meddpicc.implicatePain.score as number) > 0);
      },
    },
  ],
  Scoping: [
    {
      label: 'MEDDPICC Decision Criteria must be scored',
      check: (opp) => {
        const meddpicc = opp.meddpicc as Record<string, Record<string, unknown>> | undefined;
        return Boolean(meddpicc?.decisionCriteria?.score && (meddpicc.decisionCriteria.score as number) > 0);
      },
    },
  ],
  'Technical Validation': [
    {
      label: 'MEDDPICC Metrics must be scored',
      check: (opp) => {
        const meddpicc = opp.meddpicc as Record<string, Record<string, unknown>> | undefined;
        return Boolean(meddpicc?.metrics?.score && (meddpicc.metrics.score as number) > 0);
      },
    },
  ],
  'Business Case': [
    {
      label: 'MEDDPICC Economic Buyer must be scored',
      check: (opp) => {
        const meddpicc = opp.meddpicc as Record<string, Record<string, unknown>> | undefined;
        return Boolean(meddpicc?.economicBuyer?.score && (meddpicc.economicBuyer.score as number) > 0);
      },
    },
  ],
  Negotiation: [
    {
      label: 'MEDDPICC Paper Process must be scored',
      check: (opp) => {
        const meddpicc = opp.meddpicc as Record<string, Record<string, unknown>> | undefined;
        return Boolean(meddpicc?.paperProcess?.score && (meddpicc.paperProcess.score as number) > 0);
      },
    },
  ],
};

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
    const { stage: newStage, changedBy, skipExitCriteria } = body as {
      stage?: string;
      changedBy?: string;
      skipExitCriteria?: boolean;
    };

    if (!newStage) {
      return Response.json({ error: 'Stage is required' }, { status: 400 });
    }

    if (!(STAGES as readonly string[]).includes(newStage)) {
      return Response.json(
        { error: `Invalid stage. Must be one of: ${STAGES.join(', ')}` },
        { status: 400 }
      );
    }

    const opportunity = await Opportunity.findById(id);

    if (!opportunity) {
      return Response.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      );
    }

    const currentStage = opportunity.stage as Stage;

    if (currentStage === newStage) {
      return Response.json(
        { error: 'Opportunity is already at this stage' },
        { status: 400 }
      );
    }

    // Check if moving to Closed Lost — requires lossReason
    if (newStage === 'Closed Lost') {
      if (!body.lossReason || (typeof body.lossReason === 'string' && body.lossReason.trim() === '')) {
        return Response.json(
          { error: 'Loss reason is required when moving to Closed Lost' },
          { status: 400 }
        );
      }
    }

    // Validate exit criteria for the current stage (only when advancing forward)
    if (!skipExitCriteria) {
      const currentStageIndex = STAGES.indexOf(currentStage);
      const newStageIndex = STAGES.indexOf(newStage as Stage);

      // Only validate exit criteria when moving forward (not backward)
      if (newStageIndex > currentStageIndex) {
        const exitCriteria = STAGE_EXIT_CRITERIA[currentStage];
        if (exitCriteria) {
          const oppObj = opportunity.toObject() as Record<string, unknown>;
          const unmetCriteria = exitCriteria.filter((c) => !c.check(oppObj));

          if (unmetCriteria.length > 0) {
            return Response.json(
              {
                error: 'Exit criteria not met for current stage',
                unmetCriteria: unmetCriteria.map((c) => c.label),
              },
              { status: 400 }
            );
          }
        }
      }
    }

    // Update the opportunity
    const newProbability = STAGE_PROBABILITIES[newStage as Stage];

    opportunity.stage = newStage as Stage;
    opportunity.probability = newProbability;

    if (newStage === 'Closed Lost' && body.lossReason) {
      opportunity.lossReason = body.lossReason;
    }

    // Append to stage history
    opportunity.stageHistory.push({
      fromStage: currentStage,
      toStage: newStage as Stage,
      changedAt: new Date(),
      changedBy: changedBy || '',
    });

    await opportunity.save();

    return Response.json(opportunity.toJSON());
  } catch (error) {
    console.error('PUT /api/opportunities/:id/stage error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update stage',
      },
      { status: 500 }
    );
  }
}
