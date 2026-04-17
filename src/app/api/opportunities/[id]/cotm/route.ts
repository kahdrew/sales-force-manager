import { type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import Opportunity from '@/lib/models/Opportunity';
import { DIFFERENTIATION_LEVELS } from '@/types';
import type {
  ICotmCapability,
  ICotmPbo,
  ICotmNc,
  ICotmMetric,
} from '@/types';

/**
 * Supported operations on array fields:
 * - { operation: 'add', item: {...} } — push a new item
 * - { operation: 'edit', index: number, item: {...} } — replace item at index
 * - { operation: 'remove', index: number } — remove item at index
 * - { operation: 'set', items: [...] } — replace entire array
 *
 * For scalar fields (beforeScenario, afterScenario):
 * - Just send the new value directly
 *
 * For discoveryQuestions (array of strings):
 * - Same array operations, but item is a string
 */

interface ArrayOperation {
  operation: 'add' | 'edit' | 'remove' | 'set';
  item?: unknown;
  items?: unknown[];
  index?: number;
}

function applyArrayOperations<T>(
  currentArray: T[],
  operations: ArrayOperation[]
): T[] {
  let result = [...currentArray];

  for (const op of operations) {
    switch (op.operation) {
      case 'add':
        if (op.item !== undefined) {
          result.push(op.item as T);
        }
        break;
      case 'edit':
        if (
          op.index !== undefined &&
          op.index >= 0 &&
          op.index < result.length &&
          op.item !== undefined
        ) {
          result[op.index] = op.item as T;
        }
        break;
      case 'remove':
        if (
          op.index !== undefined &&
          op.index >= 0 &&
          op.index < result.length
        ) {
          result.splice(op.index, 1);
        }
        break;
      case 'set':
        if (op.items !== undefined) {
          result = op.items as T[];
        }
        break;
    }
  }

  return result;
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

    const opportunity = await Opportunity.findById(id);

    if (!opportunity) {
      return Response.json(
        { error: 'Opportunity not found' },
        { status: 404 }
      );
    }

    const errors: string[] = [];

    // Process capabilities
    if (body.capabilities !== undefined) {
      if (Array.isArray(body.capabilities)) {
        const operations = body.capabilities as ArrayOperation[];
        // Validate each add/edit item has required fields
        for (const op of operations) {
          if (op.operation === 'add' || op.operation === 'edit') {
            const item = op.item as ICotmCapability | undefined;
            if (!item?.capability) {
              errors.push('Capability name is required');
            }
            if (
              item?.differentiationLevel &&
              !(DIFFERENTIATION_LEVELS as readonly string[]).includes(
                item.differentiationLevel
              )
            ) {
              errors.push(
                `Invalid differentiation level. Must be one of: ${DIFFERENTIATION_LEVELS.join(', ')}`
              );
            }
          }
        }
        if (errors.length === 0) {
          opportunity.cotm.capabilities = applyArrayOperations(
            opportunity.cotm.capabilities as ICotmCapability[],
            operations
          );
        }
      }
    }

    // Process PBOs
    if (body.pbos !== undefined) {
      if (Array.isArray(body.pbos)) {
        opportunity.cotm.pbos = applyArrayOperations(
          opportunity.cotm.pbos as ICotmPbo[],
          body.pbos as ArrayOperation[]
        );
      }
    }

    // Process NCs
    if (body.ncs !== undefined) {
      if (Array.isArray(body.ncs)) {
        opportunity.cotm.ncs = applyArrayOperations(
          opportunity.cotm.ncs as ICotmNc[],
          body.ncs as ArrayOperation[]
        );
      }
    }

    // Process metrics
    if (body.metrics !== undefined) {
      if (Array.isArray(body.metrics)) {
        opportunity.cotm.metrics = applyArrayOperations(
          opportunity.cotm.metrics as ICotmMetric[],
          body.metrics as ArrayOperation[]
        );
      }
    }

    // Process beforeScenario (scalar)
    if (body.beforeScenario !== undefined) {
      opportunity.cotm.beforeScenario = body.beforeScenario;
    }

    // Process afterScenario (scalar)
    if (body.afterScenario !== undefined) {
      opportunity.cotm.afterScenario = body.afterScenario;
    }

    // Process discoveryQuestions
    if (body.discoveryQuestions !== undefined) {
      if (Array.isArray(body.discoveryQuestions)) {
        opportunity.cotm.discoveryQuestions = applyArrayOperations(
          opportunity.cotm.discoveryQuestions as string[],
          body.discoveryQuestions as ArrayOperation[]
        );
      }
    }

    if (errors.length > 0) {
      return Response.json({ error: errors.join(', ') }, { status: 400 });
    }

    opportunity.markModified('cotm');
    await opportunity.save();

    return Response.json(opportunity.toJSON());
  } catch (error) {
    console.error('PUT /api/opportunities/:id/cotm error:', error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update CoTM',
      },
      { status: 500 }
    );
  }
}
