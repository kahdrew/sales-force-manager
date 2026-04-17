import mongoose, { Schema, type Document } from 'mongoose';
import { COACHING_SESSION_TYPES } from '@/types';
import type { ICoachingSession } from '@/types';

export type CoachingSessionDocument = ICoachingSession & Document;

const CoachingActionSchema = new Schema(
  {
    action: { type: String, required: [true, 'Action is required'] },
    skillArea: { type: String, default: '' },
    followUpDate: { type: Date },
  },
  { _id: false }
);

const CoachingSessionSchema = new Schema<CoachingSessionDocument>(
  {
    repName: {
      type: String,
      required: [true, 'Rep name is required'],
      trim: true,
    },
    managerName: {
      type: String,
      required: [true, 'Manager name is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    type: {
      type: String,
      enum: {
        values: COACHING_SESSION_TYPES,
        message: '{VALUE} is not a valid coaching session type',
      },
      required: [true, 'Session type is required'],
    },
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'Opportunity',
    },
    gapsIdentified: {
      meddpicc: { type: [String], default: [] },
      messaging: { type: [String], default: [] },
    },
    coachingActions: {
      type: [CoachingActionSchema],
      default: [],
    },
    meddpiccScore: {
      type: Number,
      default: 0,
      min: [0, 'MEDDPICC score cannot be negative'],
      max: [100, 'MEDDPICC score cannot exceed 100'],
    },
    cotmAlignmentScore: {
      type: Number,
      default: 0,
      min: [0, 'CoTM alignment score cannot be negative'],
      max: [100, 'CoTM alignment score cannot exceed 100'],
    },
    nextBestAction: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const CoachingSession =
  mongoose.models.CoachingSession ||
  mongoose.model<CoachingSessionDocument>(
    'CoachingSession',
    CoachingSessionSchema
  );

export default CoachingSession;
