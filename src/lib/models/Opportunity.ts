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
    whatMeasured: { type: String, default: '' },
    currentValue: { type: String, default: '' },
    targetValue: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const MeddpiccEconomicBuyerSchema = new Schema(
  {
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    accessLevel: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const DecisionCriterionItemSchema = new Schema(
  {
    description: { type: String, default: '' },
    weight: { type: String, default: '' },
    ourRating: { type: String, default: '' },
    competitorRating: { type: String, default: '' },
  },
  { _id: false }
);

const MeddpiccDecisionCriteriaSchema = new Schema(
  {
    criteria: { type: [DecisionCriterionItemSchema], default: [] },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const DecisionProcessStepSchema = new Schema(
  {
    description: { type: String, default: '' },
    owner: { type: String, default: '' },
    targetDate: { type: String, default: '' },
  },
  { _id: false }
);

const MeddpiccDecisionProcessSchema = new Schema(
  {
    steps: { type: [DecisionProcessStepSchema], default: [] },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const MeddpiccPaperProcessSchema = new Schema(
  {
    legal: { type: Boolean, default: false },
    procurement: { type: Boolean, default: false },
    security: { type: Boolean, default: false },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const MeddpiccImplicatePainSchema = new Schema(
  {
    pain: { type: String, default: '' },
    source: { type: String, default: '' },
    quantified: { type: Boolean, default: false },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const MeddpiccChampionSchema = new Schema(
  {
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    strength: { type: String, default: '' },
    score: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const CompetitorEntrySchema = new Schema(
  {
    name: { type: String, default: '' },
    position: { type: String, default: '' },
  },
  { _id: false }
);

const MeddpiccCompetitionSchema = new Schema(
  {
    competitors: { type: [CompetitorEntrySchema], default: [] },
    score: { type: Number, default: 0, min: 0, max: 3 },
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

// Set probability and auto-assign forecast category based on stage before saving
// Auto-rules per forecast spec:
//   - Closed Won → forecastCategory = 'Commit'
//   - Closed Lost → forecastCategory = 'Omitted'
OpportunitySchema.pre('save', function () {
  if (this.isModified('stage')) {
    this.probability = STAGE_PROBABILITIES[this.stage as Stage];
    if (this.stage === 'Closed Won') {
      this.forecastCategory = 'Commit';
    } else if (this.stage === 'Closed Lost') {
      this.forecastCategory = 'Omitted';
    }
  }
});

const Opportunity =
  mongoose.models.Opportunity ||
  mongoose.model<OpportunityDocument>('Opportunity', OpportunitySchema);

export default Opportunity;
