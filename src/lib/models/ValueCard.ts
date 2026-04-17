import mongoose, { Schema, type Document } from 'mongoose';
import { DIFFERENTIATION_LEVELS } from '@/types';
import type { IValueCard } from '@/types';

export type ValueCardDocument = IValueCard & Document;

const ValueCardProblemSchema = new Schema(
  {
    problem: { type: String, required: true },
    persona: { type: String, default: '' },
    industry: { type: String, default: '' },
  },
  { _id: false }
);

const ValueCardCapabilitySchema = new Schema(
  {
    capability: { type: String, required: true },
    differentiationLevel: {
      type: String,
      enum: DIFFERENTIATION_LEVELS,
      required: true,
    },
  },
  { _id: false }
);

const ValueCardPboSchema = new Schema(
  {
    outcome: { type: String, default: '' },
    quantifiedExample: { type: String, default: '' },
  },
  { _id: false }
);

const ValueCardNcSchema = new Schema(
  {
    consequence: { type: String, default: '' },
    costOfInaction: { type: String, default: '' },
  },
  { _id: false }
);

const ValueCardProofPointSchema = new Schema(
  {
    customer: { type: String, default: '' },
    metric: { type: String, default: '' },
    result: { type: String, default: '' },
  },
  { _id: false }
);

const ValueCardDifferentiatorSchema = new Schema(
  {
    us: { type: String, default: '' },
    competitor: { type: String, default: '' },
    gap: { type: String, default: '' },
  },
  { _id: false }
);

const ValueCardSchema = new Schema<ValueCardDocument>(
  {
    solutionName: {
      type: String,
      required: [true, 'Solution name is required'],
      trim: true,
    },
    elevatorPitch: {
      type: String,
      default: '',
      trim: true,
    },
    problemsWeSolve: {
      type: [ValueCardProblemSchema],
      default: [],
    },
    requiredCapabilities: {
      type: [ValueCardCapabilitySchema],
      default: [],
    },
    pbos: {
      type: [ValueCardPboSchema],
      default: [],
    },
    ncs: {
      type: [ValueCardNcSchema],
      default: [],
    },
    proofPoints: {
      type: [ValueCardProofPointSchema],
      default: [],
    },
    trapSettingQuestions: {
      type: [String],
      default: [],
    },
    competitiveDifferentiators: {
      type: [ValueCardDifferentiatorSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const ValueCard =
  mongoose.models.ValueCard ||
  mongoose.model<ValueCardDocument>('ValueCard', ValueCardSchema);

export default ValueCard;
