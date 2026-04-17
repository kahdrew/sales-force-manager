import mongoose, { Schema, type Document } from 'mongoose';
import { RISK_LEVELS } from '@/types';
import type { IDealInspection } from '@/types';

export type DealInspectionDocument = IDealInspection & Document;

const InspectionActionItemSchema = new Schema(
  {
    action: { type: String, required: [true, 'Action is required'] },
    owner: { type: String, default: '' },
    dueDate: { type: Date },
  },
  { _id: false }
);

const MeddpiccGapsSchema = new Schema(
  {
    hasIdentifiedPain: { type: Boolean, default: false },
    painQuantified: { type: Boolean, default: false },
    championConfirmed: { type: Boolean, default: false },
    economicBuyerEngaged: { type: Boolean, default: false },
    decisionCriteriaSet: { type: Boolean, default: false },
    decisionProcessMapped: { type: Boolean, default: false },
    paperProcessUnderstood: { type: Boolean, default: false },
    competitionIdentified: { type: Boolean, default: false },
    nextStepsConfirmed: { type: Boolean, default: false },
    mutualActionPlanActive: { type: Boolean, default: false },
  },
  { _id: false }
);

const CotmAlignmentSchema = new Schema(
  {
    pboArticulated: { type: Boolean, default: false },
    ncArticulated: { type: Boolean, default: false },
    beforeAfterDocumented: { type: Boolean, default: false },
    requiredCapabilitiesMapped: { type: Boolean, default: false },
  },
  { _id: false }
);

const DealInspectionSchema = new Schema<DealInspectionDocument>(
  {
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: [true, 'Opportunity ID is required'],
    },
    inspectionDate: {
      type: Date,
      required: [true, 'Inspection date is required'],
    },
    inspector: {
      type: String,
      required: [true, 'Inspector name is required'],
      trim: true,
    },
    riskLevel: {
      type: String,
      enum: {
        values: RISK_LEVELS,
        message: '{VALUE} is not a valid risk level',
      },
      required: [true, 'Risk level is required'],
    },
    riskFactors: {
      type: String,
      default: '',
    },
    coachingNotes: {
      type: String,
      default: '',
    },
    meddpiccGaps: {
      type: MeddpiccGapsSchema,
      default: () => ({}),
    },
    cotmAlignment: {
      type: CotmAlignmentSchema,
      default: () => ({}),
    },
    actionItems: {
      type: [InspectionActionItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const DealInspection =
  mongoose.models.DealInspection ||
  mongoose.model<DealInspectionDocument>(
    'DealInspection',
    DealInspectionSchema
  );

export default DealInspection;
