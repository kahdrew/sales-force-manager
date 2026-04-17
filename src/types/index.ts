import type { Types } from 'mongoose';

// ============================================================================
// Enums and Constants
// ============================================================================

export const ICP_TIERS = ['Tier 1', 'Tier 2', 'Tier 3'] as const;
export type IcpTier = (typeof ICP_TIERS)[number];

export const SEGMENTS = ['Enterprise', 'Mid-Market', 'SMB'] as const;
export type Segment = (typeof SEGMENTS)[number];

export const ENGAGEMENT_LEVELS = ['Champion', 'Supporter', 'Neutral', 'Blocker'] as const;
export type EngagementLevel = (typeof ENGAGEMENT_LEVELS)[number];

export const RELATIONSHIP_STRENGTHS = ['Strong', 'Medium', 'Weak'] as const;
export type RelationshipStrength = (typeof RELATIONSHIP_STRENGTHS)[number];

export const CONTACT_ROLES = [
  'Decision Maker',
  'Economic Buyer',
  'Technical Buyer',
  'Champion',
  'Influencer',
  'End User',
  'Gatekeeper',
] as const;
export type ContactRole = (typeof CONTACT_ROLES)[number];

export const STAGES = [
  'Prospect',
  'Discovery',
  'Scoping',
  'Technical Validation',
  'Business Case',
  'Negotiation',
  'Closed Won',
  'Closed Lost',
] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_PROBABILITIES: Record<Stage, number> = {
  'Prospect': 5,
  'Discovery': 15,
  'Scoping': 30,
  'Technical Validation': 50,
  'Business Case': 70,
  'Negotiation': 90,
  'Closed Won': 100,
  'Closed Lost': 0,
};

export const FORECAST_CATEGORIES = [
  'Commit',
  'Best Case',
  'Pipeline',
  'Upside',
  'Omitted',
] as const;
export type ForecastCategory = (typeof FORECAST_CATEGORIES)[number];

export const MEETING_TYPES = [
  'Discovery',
  'Demo',
  'POC Review',
  'Business Case',
  'Negotiation',
  'QBR',
  'Internal',
] as const;
export type MeetingType = (typeof MEETING_TYPES)[number];

export const ACTIVITY_TYPES = ['Call', 'Email', 'Meeting', 'Note'] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const DIFFERENTIATION_LEVELS = ['Unique', 'Advantage', 'Parity'] as const;
export type DifferentiationLevel = (typeof DIFFERENTIATION_LEVELS)[number];

export const RISK_LEVELS = ['low', 'medium', 'high'] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const COACHING_SESSION_TYPES = [
  'deal_coaching',
  'skill_coaching',
  'pipeline_review',
  'forecast_call',
] as const;
export type CoachingSessionType = (typeof COACHING_SESSION_TYPES)[number];

export const MAP_MILESTONE_STATUSES = [
  'pending',
  'complete',
  'at_risk',
  'missed',
] as const;
export type MapMilestoneStatus = (typeof MAP_MILESTONE_STATUSES)[number];

export const MAP_MILESTONE_OWNERS = ['customer', 'seller'] as const;
export type MapMilestoneOwner = (typeof MAP_MILESTONE_OWNERS)[number];

export const WIN_LOSS_OUTCOMES = ['won', 'lost'] as const;

export const INDUSTRIES = [
  'Technology',
  'Financial Services',
  'Healthcare',
  'Manufacturing',
  'Energy',
  'Retail',
  'Education',
  'Government',
  'Media',
  'Telecommunications',
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const EXPANSION_POTENTIALS = ['High', 'Medium', 'Low'] as const;
export type ExpansionPotential = (typeof EXPANSION_POTENTIALS)[number];
export type WinLossOutcome = (typeof WIN_LOSS_OUTCOMES)[number];

// ============================================================================
// Account
// ============================================================================

export interface IAccount {
  _id?: Types.ObjectId;
  name: string;
  industry: string;
  employeeCount: number;
  arr: number;
  icpTier: IcpTier;
  segment: Segment;
  territory: string;
  productsOwned: string[];
  expansionPotential: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Contact
// ============================================================================

export interface IContact {
  _id?: Types.ObjectId;
  name: string;
  title: string;
  email: string;
  phone: string;
  role: ContactRole;
  persona: string;
  accountId: Types.ObjectId;
  relationshipStrength: RelationshipStrength;
  engagementLevel: EngagementLevel;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Opportunity — MEDDPICC Subdoc
// ============================================================================

export const ACCESS_LEVELS = ['Direct', 'Indirect', 'No Access'] as const;
export type AccessLevel = (typeof ACCESS_LEVELS)[number];

export const COMPETITIVE_POSITIONS = ['Ahead', 'Even', 'Behind'] as const;
export type CompetitivePosition = (typeof COMPETITIVE_POSITIONS)[number];

export const CHAMPION_STRENGTHS = ['Strong', 'Moderate', 'Weak'] as const;
export type ChampionStrength = (typeof CHAMPION_STRENGTHS)[number];

export interface IMeddpiccMetrics {
  whatMeasured: string;
  currentValue: string;
  targetValue: string;
  score: number;
}

export interface IMeddpiccEconomicBuyer {
  name: string;
  title: string;
  accessLevel: string;
  score: number;
}

export interface IDecisionCriterionItem {
  description: string;
  weight: string;
  ourRating: string;
  competitorRating: string;
}

export interface IMeddpiccDecisionCriteria {
  criteria: IDecisionCriterionItem[];
  score: number;
}

export interface IDecisionProcessStep {
  description: string;
  owner: string;
  targetDate: string;
}

export interface IMeddpiccDecisionProcess {
  steps: IDecisionProcessStep[];
  score: number;
}

export interface IMeddpiccPaperProcess {
  legal: boolean;
  procurement: boolean;
  security: boolean;
  score: number;
}

export interface IMeddpiccImplicatePain {
  pain: string;
  source: string;
  quantified: boolean;
  score: number;
}

export interface IMeddpiccChampion {
  name: string;
  title: string;
  strength: string;
  score: number;
}

export interface ICompetitorEntry {
  name: string;
  position: string;
}

export interface IMeddpiccCompetition {
  competitors: ICompetitorEntry[];
  score: number;
}

export interface IMeddpicc {
  metrics: IMeddpiccMetrics;
  economicBuyer: IMeddpiccEconomicBuyer;
  decisionCriteria: IMeddpiccDecisionCriteria;
  decisionProcess: IMeddpiccDecisionProcess;
  paperProcess: IMeddpiccPaperProcess;
  implicatePain: IMeddpiccImplicatePain;
  champion: IMeddpiccChampion;
  competition: IMeddpiccCompetition;
}

// ============================================================================
// Opportunity — Command of the Message Subdoc
// ============================================================================

export interface ICotmCapability {
  capability: string;
  differentiationLevel: DifferentiationLevel;
}

export interface ICotmPbo {
  outcome: string;
  metric: string;
  targetValue: string;
  timeframe: string;
}

export interface ICotmNc {
  consequence: string;
  impactArea: string;
  estimatedCost: string;
}

export interface ICotmMetric {
  metric: string;
  beforeValue: string;
  afterValue: string;
}

export interface ICotm {
  capabilities: ICotmCapability[];
  pbos: ICotmPbo[];
  ncs: ICotmNc[];
  metrics: ICotmMetric[];
  beforeScenario: string;
  afterScenario: string;
  discoveryQuestions: string[];
}

// ============================================================================
// Opportunity — Stage History
// ============================================================================

export interface IStageHistoryEntry {
  fromStage: Stage;
  toStage: Stage;
  changedAt: Date;
  changedBy: string;
}

// ============================================================================
// Opportunity
// ============================================================================

export interface IOpportunity {
  _id?: Types.ObjectId;
  name: string;
  accountId: Types.ObjectId;
  amount: number;
  closeDate: Date;
  stage: Stage;
  probability: number;
  owner: string;
  forecastCategory: ForecastCategory;
  description: string;
  source: string;
  nextStep: string;
  stageHistory: IStageHistoryEntry[];
  lossReason: string;
  meddpicc: IMeddpicc;
  cotm: ICotm;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Meeting — Notes Subdoc
// ============================================================================

export interface IActionItem {
  text: string;
  owner: string;
  dueDate: Date;
  completed: boolean;
}

export interface IMeetingNotes {
  agenda: string;
  outcomes: string;
  nextSteps: string;
  actionItems: IActionItem[];
}

// ============================================================================
// Meeting
// ============================================================================

export interface IMeeting {
  _id?: Types.ObjectId;
  title: string;
  type: MeetingType;
  dateTime: Date;
  duration: number;
  opportunityId: Types.ObjectId;
  attendees: Types.ObjectId[];
  notes: IMeetingNotes;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Activity
// ============================================================================

export interface IActivity {
  _id?: Types.ObjectId;
  type: ActivityType;
  description: string;
  contactId: Types.ObjectId;
  opportunityId: Types.ObjectId;
  accountId: Types.ObjectId;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Deal Inspection
// ============================================================================

export interface IInspectionActionItem {
  action: string;
  owner: string;
  dueDate: Date;
}

export interface IDealInspection {
  _id?: Types.ObjectId;
  opportunityId: Types.ObjectId;
  inspectionDate: Date;
  inspector: string;
  riskLevel: RiskLevel;
  riskFactors: string;
  coachingNotes: string;
  meddpiccGaps: {
    hasIdentifiedPain: boolean;
    painQuantified: boolean;
    championConfirmed: boolean;
    economicBuyerEngaged: boolean;
    decisionCriteriaSet: boolean;
    decisionProcessMapped: boolean;
    paperProcessUnderstood: boolean;
    competitionIdentified: boolean;
    nextStepsConfirmed: boolean;
    mutualActionPlanActive: boolean;
  };
  cotmAlignment: {
    pboArticulated: boolean;
    ncArticulated: boolean;
    beforeAfterDocumented: boolean;
    requiredCapabilitiesMapped: boolean;
  };
  actionItems: IInspectionActionItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Coaching Session
// ============================================================================

export interface ICoachingAction {
  action: string;
  skillArea: string;
  followUpDate: Date;
}

export interface IGapsIdentified {
  meddpicc: string[];
  messaging: string[];
}

export interface ICoachingSession {
  _id?: Types.ObjectId;
  repName: string;
  managerName: string;
  date: Date;
  type: CoachingSessionType;
  opportunityId?: Types.ObjectId;
  gapsIdentified: IGapsIdentified;
  coachingActions: ICoachingAction[];
  meddpiccScore: number;
  cotmAlignmentScore: number;
  nextBestAction: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Value Card
// ============================================================================

export interface IValueCardProblem {
  problem: string;
  persona: string;
  industry: string;
}

export interface IValueCardCapability {
  capability: string;
  differentiationLevel: DifferentiationLevel;
}

export interface IValueCardPbo {
  outcome: string;
  quantifiedExample: string;
}

export interface IValueCardNc {
  consequence: string;
  costOfInaction: string;
}

export interface IValueCardProofPoint {
  customer: string;
  metric: string;
  result: string;
}

export interface IValueCardDifferentiator {
  us: string;
  competitor: string;
  gap: string;
}

export interface IValueCard {
  _id?: Types.ObjectId;
  solutionName: string;
  elevatorPitch: string;
  problemsWeSolve: IValueCardProblem[];
  requiredCapabilities: IValueCardCapability[];
  pbos: IValueCardPbo[];
  ncs: IValueCardNc[];
  proofPoints: IValueCardProofPoint[];
  trapSettingQuestions: string[];
  competitiveDifferentiators: IValueCardDifferentiator[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Win/Loss Analysis
// ============================================================================

export interface IWinLoss {
  _id?: Types.ObjectId;
  opportunityId: Types.ObjectId;
  outcome: WinLossOutcome;
  primaryReason: string;
  competitor: string;
  meddpiccGapsAtLoss: string[];
  cotmRetrospective: {
    attachedToBiggestProblem: boolean;
    pbosQuantified: boolean;
    ncsArticulated: boolean;
    championSoldInternally: boolean;
  };
  lessonsLearned: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Mutual Action Plan
// ============================================================================

export interface IMapMilestone {
  name: string;
  targetDate: Date;
  actualDate?: Date;
  owner: MapMilestoneOwner;
  status: MapMilestoneStatus;
  dependencies: string;
}

export interface IMutualActionPlan {
  _id?: Types.ObjectId;
  opportunityId: Types.ObjectId;
  targetCloseDate: Date;
  milestones: IMapMilestone[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ============================================================================
// Forecast
// ============================================================================

export interface IForecast {
  _id?: Types.ObjectId;
  period: string;
  quarter: string;
  year: number;
  repName: string;
  repCall: number;
  managerCall: number;
  commit: number;
  bestCase: number;
  pipeline: number;
  upside: number;
  closed: number;
  createdAt?: Date;
  updatedAt?: Date;
}
