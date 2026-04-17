import mongoose, { Schema, type Document } from 'mongoose';
import {
  STAGES,
  FORECAST_CATEGORIES,
  DIFFERENTIATION_LEVELS,
  STAGE_PROBABILITIES,
} from '@/types';
import type { IOpportunity, Stage } from '@/types';

export type OpportunityDocument = IOpportunity & Document;

// ---- MEDDPICC Sub-schemas ----

const MeddpiccMetricsSchema = new Schema(
  {
    details: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccEconomicBuyerSchema = new Schema(
  {
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    accessLevel: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccDecisionCriteriaSchema = new Schema(
  {
    criteria: { type: [String], default: [] },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccDecisionProcessSchema = new Schema(
  {
    steps: { type: [String], default: [] },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccPaperProcessSchema = new Schema(
  {
    details: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccImplicatePainSchema = new Schema(
  {
    details: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccChampionSchema = new Schema(
  {
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    strength: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccCompetitionSchema = new Schema(
  {
    competitors: { type: [String], default: [] },
    strategy: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 10 },
  },
  { _id: false }
);

const MeddpiccSchema = new Schema(
  {
    metrics: { type: MeddpiccMetricsSchema, default: () => ({}) },
    economicBuyer: { type: MeddpiccEconomicBuyerSchema, default: () => ({}) },
    decisionCriteria: {
      type: MeddpiccDecisionCriteriaSchema,
      default: () => ({}),
    },
    decisionProcess: {
      type: MeddpiccDecisionProcessSchema,
      default: () => ({}),
    },
    paperProcess: { type: MeddpiccPaperProcessSchema, default: () => ({}) },
    implicatePain: { type: MeddpiccImplicatePainSchema, default: () => ({}) },
    champion: { type: MeddpiccChampionSchema, default: () => ({}) },
    competition: { type: MeddpiccCompetitionSchema, default: () => ({}) },
  },
  { _id: false }
);

// ---- CoTM Sub-schemas ----

const CotmCapabilitySchema = new Schema(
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

const CotmPboSchema = new Schema(
  {
    outcome: { type: String, default: '' },
    metric: { type: String, default: '' },
    targetValue: { type: String, default: '' },
    timeframe: { type: String, default: '' },
  },
  { _id: false }
);

const CotmNcSchema = new Schema(
  {
    consequence: { type: String, default: '' },
    impactArea: { type: String, default: '' },
    estimatedCost: { type: String, default: '' },
  },
  { _id: false }
);

const CotmMetricSchema = new Schema(
  {
    metric: { type: String, default: '' },
    beforeValue: { type: String, default: '' },
    afterValue: { type: String, default: '' },
  },
  { _id: false }
);

const CotmSchema = new Schema(
  {
    capabilities: { type: [CotmCapabilitySchema], default: [] },
    pbos: { type: [CotmPboSchema], default: [] },
    ncs: { type: [CotmNcSchema], default: [] },
    metrics: { type: [CotmMetricSchema], default: [] },
    beforeScenario: { type: String, default: '' },
    afterScenario: { type: String, default: '' },
    discoveryQuestions: { type: [String], default: [] },
  },
  { _id: false }
);

// ---- Stage History ----

const StageHistorySchema = new Schema(
  {
    fromStage: { type: String, enum: STAGES, required: true },
    toStage: { type: String, enum: STAGES, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, default: '' },
  },
  { _id: false }
);

// ---- Main Opportunity Schema ----

const OpportunitySchema = new Schema<OpportunityDocument>(
  {
    name: {
      type: String,
      required: [true, 'Opportunity name is required'],
      trim: true,
    },
    accountId: {
      type: Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Account ID is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    closeDate: {
      type: Date,
      required: [true, 'Close date is required'],
    },
    stage: {
      type: String,
      enum: {
        values: STAGES,
        message: '{VALUE} is not a valid stage',
      },
      default: 'Prospect',
    },
    probability: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
    },
    owner: {
      type: String,
      required: [true, 'Owner is required'],
      trim: true,
    },
    forecastCategory: {
      type: String,
      enum: {
        values: FORECAST_CATEGORIES,
        message: '{VALUE} is not a valid forecast category',
      },
      default: 'Pipeline',
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    source: {
      type: String,
      default: '',
      trim: true,
    },
    nextStep: {
      type: String,
      default: '',
      trim: true,
    },
    stageHistory: {
      type: [StageHistorySchema],
      default: [],
    },
    lossReason: {
      type: String,
      default: '',
      trim: true,
    },
    meddpicc: {
      type: MeddpiccSchema,
      default: () => ({}),
    },
    cotm: {
      type: CotmSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

// Set probability based on stage before saving
OpportunitySchema.pre('save', function () {
  if (this.isModified('stage')) {
    this.probability = STAGE_PROBABILITIES[this.stage as Stage];
  }
});

const Opportunity =
  mongoose.models.Opportunity ||
  mongoose.model<OpportunityDocument>('Opportunity', OpportunitySchema);

export default Opportunity;
