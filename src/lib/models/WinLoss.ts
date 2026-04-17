import mongoose, { Schema, type Document } from 'mongoose';
import { WIN_LOSS_OUTCOMES } from '@/types';
import type { IWinLoss } from '@/types';

export type WinLossDocument = IWinLoss & Document;

const CotmRetrospectiveSchema = new Schema(
  {
    attachedToBiggestProblem: { type: Boolean, default: false },
    pbosQuantified: { type: Boolean, default: false },
    ncsArticulated: { type: Boolean, default: false },
    championSoldInternally: { type: Boolean, default: false },
  },
  { _id: false }
);

const WinLossSchema = new Schema<WinLossDocument>(
  {
    opportunityId: {
      type: Schema.Types.ObjectId,
      ref: 'Opportunity',
      required: [true, 'Opportunity ID is required'],
    },
    outcome: {
      type: String,
      enum: {
        values: WIN_LOSS_OUTCOMES,
        message: '{VALUE} is not a valid outcome',
      },
      required: [true, 'Outcome is required'],
    },
    primaryReason: {
      type: String,
      required: [true, 'Primary reason is required'],
      trim: true,
    },
    competitor: {
      type: String,
      default: '',
      trim: true,
    },
    meddpiccGapsAtLoss: {
      type: [String],
      default: [],
    },
    cotmRetrospective: {
      type: CotmRetrospectiveSchema,
      default: () => ({}),
    },
    lessonsLearned: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const WinLoss =
  mongoose.models.WinLoss ||
  mongoose.model<WinLossDocument>('WinLoss', WinLossSchema);

export default WinLoss;
