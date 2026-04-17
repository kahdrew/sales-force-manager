import mongoose, { Schema, type Document } from 'mongoose';
import { MAP_MILESTONE_STATUSES, MAP_MILESTONE_OWNERS } from '@/types';
import type { IMutualActionPlan } from '@/types';

export type MutualActionPlanDocument = IMutualActionPlan & Document;

const MapMilestoneSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Milestone name is required'],
    },
    targetDate: {
      type: Date,
      required: [true, 'Target date is required'],
    },
    actualDate: {
      type: Date,
    },
    owner: {
      type: String,
      enum: {
        values: MAP_MILESTONE_OWNERS,
        message: '{VALUE} is not a valid milestone owner',
      },
      required: [true, 'Owner is required'],
    },
    status: {
      type: String,
      enum: {
        values: MAP_MILESTONE_STATUSES,
        message: '{VALUE} is not a valid milestone status',
      },
      default: 'pending',
    },
    dependencies: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const MutualActionPlanSchema = new Schema<MutualActionPlanDocument>(
  {
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: [true, 'Opportunity ID is required'],
    },
    targetCloseDate: {
      type: Date,
      required: [true, 'Target close date is required'],
    },
    milestones: {
      type: [MapMilestoneSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const MutualActionPlan =
  mongoose.models.MutualActionPlan ||
  mongoose.model<MutualActionPlanDocument>(
    'MutualActionPlan',
    MutualActionPlanSchema
  );

export default MutualActionPlan;
