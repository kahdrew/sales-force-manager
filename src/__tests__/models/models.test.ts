import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';
import Meeting from '@/lib/models/Meeting';
import Activity from '@/lib/models/Activity';
import DealInspection from '@/lib/models/DealInspection';
import CoachingSession from '@/lib/models/CoachingSession';
import ValueCard from '@/lib/models/ValueCard';
import WinLoss from '@/lib/models/WinLoss';
import MutualActionPlan from '@/lib/models/MutualActionPlan';
import Forecast from '@/lib/models/Forecast';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// ============================================================================
// Account Model
// ============================================================================

describe('Account Model', () => {
  const validAccount = {
    name: 'Acme Corp',
    industry: 'Technology',
    employeeCount: 500,
    arr: 1000000,
    icpTier: 'Tier 1' as const,
    segment: 'Enterprise' as const,
    territory: 'West',
    productsOwned: ['Product A', 'Product B'],
    expansionPotential: 'High',
  };

  it('creates an account with valid data', async () => {
    const account = await Account.create(validAccount);
    expect(account.name).toBe('Acme Corp');
    expect(account.industry).toBe('Technology');
    expect(account.employeeCount).toBe(500);
    expect(account.arr).toBe(1000000);
    expect(account.icpTier).toBe('Tier 1');
    expect(account.segment).toBe('Enterprise');
    expect(account.territory).toBe('West');
    expect(account.productsOwned).toEqual(['Product A', 'Product B']);
    expect(account.expansionPotential).toBe('High');
    expect(account.createdAt).toBeDefined();
    expect(account.updatedAt).toBeDefined();
  });

  it('requires name', async () => {
    const data = { ...validAccount, name: undefined };
    await expect(Account.create(data)).rejects.toThrow('Account name is required');
  });

  it('requires industry', async () => {
    const data = { ...validAccount, industry: undefined };
    await expect(Account.create(data)).rejects.toThrow('Industry is required');
  });

  it('requires segment', async () => {
    const data = { ...validAccount, segment: undefined };
    await expect(Account.create(data)).rejects.toThrow('Segment is required');
  });

  it('requires icpTier', async () => {
    const data = { ...validAccount, icpTier: undefined };
    await expect(Account.create(data)).rejects.toThrow('ICP tier is required');
  });

  it('rejects invalid icpTier', async () => {
    const data = { ...validAccount, icpTier: 'Tier 4' };
    await expect(Account.create(data)).rejects.toThrow('is not a valid ICP tier');
  });

  it('rejects invalid segment', async () => {
    const data = { ...validAccount, segment: 'Startup' };
    await expect(Account.create(data)).rejects.toThrow('is not a valid segment');
  });

  it('rejects negative employeeCount', async () => {
    const data = { ...validAccount, employeeCount: -1 };
    await expect(Account.create(data)).rejects.toThrow('Employee count cannot be negative');
  });

  it('rejects negative arr', async () => {
    const data = { ...validAccount, arr: -100 };
    await expect(Account.create(data)).rejects.toThrow('ARR cannot be negative');
  });

  it('defaults employeeCount and arr to 0', async () => {
    const data = { name: 'Test', industry: 'Tech', icpTier: 'Tier 1' as const, segment: 'SMB' as const };
    const account = await Account.create(data);
    expect(account.employeeCount).toBe(0);
    expect(account.arr).toBe(0);
  });

  it('defaults productsOwned to empty array', async () => {
    const data = { name: 'Test', industry: 'Tech', icpTier: 'Tier 1' as const, segment: 'SMB' as const };
    const account = await Account.create(data);
    expect(account.productsOwned).toEqual([]);
  });
});

// ============================================================================
// Contact Model
// ============================================================================

describe('Contact Model', () => {
  let accountId: mongoose.Types.ObjectId;

  beforeAll(async () => {
    // We need a shared account; this runs once per describe block
  });

  const getValidContact = (accId: mongoose.Types.ObjectId) => ({
    name: 'John Doe',
    title: 'VP Sales',
    email: 'john@example.com',
    phone: '+1-555-0100',
    role: 'Decision Maker' as const,
    persona: 'Executive',
    accountId: accId,
    relationshipStrength: 'Strong' as const,
    engagementLevel: 'Champion' as const,
  });

  it('creates a contact with valid data', async () => {
    const account = await Account.create({
      name: 'Test Co',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    accountId = account._id as mongoose.Types.ObjectId;
    const contact = await Contact.create(getValidContact(accountId));
    expect(contact.name).toBe('John Doe');
    expect(contact.email).toBe('john@example.com');
    expect(contact.role).toBe('Decision Maker');
    expect(contact.accountId.toString()).toBe(accountId.toString());
    expect(contact.engagementLevel).toBe('Champion');
    expect(contact.relationshipStrength).toBe('Strong');
  });

  it('requires name', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidContact(account._id as mongoose.Types.ObjectId), name: undefined };
    await expect(Contact.create(data)).rejects.toThrow('Contact name is required');
  });

  it('requires email', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidContact(account._id as mongoose.Types.ObjectId), email: undefined };
    await expect(Contact.create(data)).rejects.toThrow('Email is required');
  });

  it('rejects invalid email format', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidContact(account._id as mongoose.Types.ObjectId), email: 'notanemail' };
    await expect(Contact.create(data)).rejects.toThrow('valid email');
  });

  it('rejects invalid role', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidContact(account._id as mongoose.Types.ObjectId), role: 'CEO' };
    await expect(Contact.create(data)).rejects.toThrow('is not a valid contact role');
  });

  it('rejects invalid engagement level', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidContact(account._id as mongoose.Types.ObjectId), engagementLevel: 'VIP' };
    await expect(Contact.create(data)).rejects.toThrow('is not a valid engagement level');
  });

  it('defaults engagement level to Neutral', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = {
      name: 'Jane',
      email: 'jane@test.com',
      role: 'Influencer' as const,
      accountId: account._id,
    };
    const contact = await Contact.create(data);
    expect(contact.engagementLevel).toBe('Neutral');
  });

  it('defaults relationship strength to Weak', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = {
      name: 'Jane',
      email: 'jane2@test.com',
      role: 'End User' as const,
      accountId: account._id,
    };
    const contact = await Contact.create(data);
    expect(contact.relationshipStrength).toBe('Weak');
  });
});

// ============================================================================
// Opportunity Model
// ============================================================================

describe('Opportunity Model', () => {
  const getValidOpportunity = (accountId: mongoose.Types.ObjectId) => ({
    name: 'Enterprise Deal',
    accountId,
    amount: 500000,
    closeDate: new Date('2026-06-30'),
    stage: 'Discovery' as const,
    owner: 'Alice Rep',
    forecastCategory: 'Pipeline' as const,
  });

  it('creates opportunity with valid data and MEDDPICC/CoTM defaults', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const opp = await Opportunity.create(getValidOpportunity(account._id as mongoose.Types.ObjectId));
    expect(opp.name).toBe('Enterprise Deal');
    expect(opp.amount).toBe(500000);
    expect(opp.stage).toBe('Discovery');
    expect(opp.probability).toBe(15); // Discovery = 15%
    expect(opp.meddpicc).toBeDefined();
    expect(opp.meddpicc.metrics.score).toBe(0);
    expect(opp.meddpicc.champion.score).toBe(0);
    expect(opp.cotm).toBeDefined();
    expect(opp.cotm.capabilities).toEqual([]);
    expect(opp.cotm.discoveryQuestions).toEqual([]);
    expect(opp.stageHistory).toEqual([]);
  });

  it('requires name', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidOpportunity(account._id as mongoose.Types.ObjectId), name: undefined };
    await expect(Opportunity.create(data)).rejects.toThrow('Opportunity name is required');
  });

  it('requires amount', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidOpportunity(account._id as mongoose.Types.ObjectId), amount: undefined };
    await expect(Opportunity.create(data)).rejects.toThrow('Amount is required');
  });

  it('rejects negative amount', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidOpportunity(account._id as mongoose.Types.ObjectId), amount: -100 };
    await expect(Opportunity.create(data)).rejects.toThrow('Amount cannot be negative');
  });

  it('requires owner', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidOpportunity(account._id as mongoose.Types.ObjectId), owner: undefined };
    await expect(Opportunity.create(data)).rejects.toThrow('Owner is required');
  });

  it('rejects invalid stage', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidOpportunity(account._id as mongoose.Types.ObjectId), stage: 'InvalidStage' };
    await expect(Opportunity.create(data)).rejects.toThrow('is not a valid stage');
  });

  it('rejects invalid forecast category', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = { ...getValidOpportunity(account._id as mongoose.Types.ObjectId), forecastCategory: 'Maybe' };
    await expect(Opportunity.create(data)).rejects.toThrow('is not a valid forecast category');
  });

  it('sets probability based on stage via pre-save hook', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const opp = await Opportunity.create({
      ...getValidOpportunity(account._id as mongoose.Types.ObjectId),
      stage: 'Negotiation',
    });
    expect(opp.probability).toBe(90);
  });

  it('updates probability when stage changes', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const opp = await Opportunity.create(getValidOpportunity(account._id as mongoose.Types.ObjectId));
    expect(opp.probability).toBe(15); // Discovery

    opp.stage = 'Business Case';
    await opp.save();
    expect(opp.probability).toBe(70);
  });

  it('auto-sets forecastCategory to Commit when stage changes to Closed Won', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const opp = await Opportunity.create({
      ...getValidOpportunity(account._id as mongoose.Types.ObjectId),
      forecastCategory: 'Pipeline',
    });
    expect(opp.forecastCategory).toBe('Pipeline');

    opp.stage = 'Closed Won';
    await opp.save();
    expect(opp.forecastCategory).toBe('Commit');
    expect(opp.probability).toBe(100);
  });

  it('auto-sets forecastCategory to Omitted when stage changes to Closed Lost', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const opp = await Opportunity.create({
      ...getValidOpportunity(account._id as mongoose.Types.ObjectId),
      forecastCategory: 'Best Case',
    });
    expect(opp.forecastCategory).toBe('Best Case');

    opp.stage = 'Closed Lost';
    await opp.save();
    expect(opp.forecastCategory).toBe('Omitted');
    expect(opp.probability).toBe(0);
  });

  it('defaults stage to Prospect with 5% probability', async () => {
    const account = await Account.create({
      name: 'Test',
      industry: 'Tech',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });
    const data = {
      name: 'New Opp',
      accountId: account._id,
      amount: 100000,
      closeDate: new Date(),
      owner: 'Alice',
    };
    const opp = await Opportunity.create(data);
    expect(opp.stage).toBe('Prospect');
    expect(opp.probability).toBe(5);
  });
});

// ============================================================================
// Meeting Model
// ============================================================================

describe('Meeting Model', () => {
  it('creates a meeting with valid data', async () => {
    const meeting = await Meeting.create({
      title: 'Discovery Call',
      type: 'Discovery',
      dateTime: new Date(),
      duration: 45,
    });
    expect(meeting.title).toBe('Discovery Call');
    expect(meeting.type).toBe('Discovery');
    expect(meeting.duration).toBe(45);
    expect(meeting.notes.actionItems).toEqual([]);
  });

  it('requires title', async () => {
    await expect(
      Meeting.create({ type: 'Demo', dateTime: new Date() })
    ).rejects.toThrow('Meeting title is required');
  });

  it('requires type', async () => {
    await expect(
      Meeting.create({ title: 'Test', dateTime: new Date() })
    ).rejects.toThrow('Meeting type is required');
  });

  it('rejects invalid type', async () => {
    await expect(
      Meeting.create({ title: 'Test', type: 'InvalidType', dateTime: new Date() })
    ).rejects.toThrow('is not a valid meeting type');
  });

  it('requires dateTime', async () => {
    await expect(
      Meeting.create({ title: 'Test', type: 'Demo' })
    ).rejects.toThrow('Meeting date/time is required');
  });

  it('defaults duration to 60', async () => {
    const meeting = await Meeting.create({
      title: 'Test',
      type: 'QBR',
      dateTime: new Date(),
    });
    expect(meeting.duration).toBe(60);
  });

  it('embeds notes with action items', async () => {
    const meeting = await Meeting.create({
      title: 'Review',
      type: 'Internal',
      dateTime: new Date(),
      notes: {
        agenda: 'Review pipeline',
        outcomes: 'Updated forecast',
        nextSteps: 'Follow up with client',
        actionItems: [
          { text: 'Send proposal', owner: 'John', dueDate: new Date(), completed: false },
        ],
      },
    });
    expect(meeting.notes.agenda).toBe('Review pipeline');
    expect(meeting.notes.actionItems).toHaveLength(1);
    expect(meeting.notes.actionItems[0].text).toBe('Send proposal');
    expect(meeting.notes.actionItems[0].completed).toBe(false);
  });
});

// ============================================================================
// Activity Model
// ============================================================================

describe('Activity Model', () => {
  it('creates an activity with valid data', async () => {
    const activity = await Activity.create({
      type: 'Call',
      description: 'Follow-up call with prospect',
      date: new Date(),
    });
    expect(activity.type).toBe('Call');
    expect(activity.description).toBe('Follow-up call with prospect');
  });

  it('requires type', async () => {
    await expect(
      Activity.create({ description: 'Test' })
    ).rejects.toThrow('Activity type is required');
  });

  it('requires description', async () => {
    await expect(
      Activity.create({ type: 'Email' })
    ).rejects.toThrow('Description is required');
  });

  it('rejects invalid type', async () => {
    await expect(
      Activity.create({ type: 'Smoke Signal', description: 'Test' })
    ).rejects.toThrow('is not a valid activity type');
  });

  it('accepts all valid activity types', async () => {
    const types = ['Call', 'Email', 'Meeting', 'Note'] as const;
    for (const t of types) {
      const a = await Activity.create({ type: t, description: `Test ${t}` });
      expect(a.type).toBe(t);
    }
  });
});

// ============================================================================
// DealInspection Model
// ============================================================================

describe('DealInspection Model', () => {
  it('creates an inspection with valid data', async () => {
    const oppId = new mongoose.Types.ObjectId();
    const inspection = await DealInspection.create({
      opportunityId: oppId,
      inspectionDate: new Date(),
      inspector: 'Manager Smith',
      riskLevel: 'medium',
    });
    expect(inspection.inspector).toBe('Manager Smith');
    expect(inspection.riskLevel).toBe('medium');
    expect(inspection.meddpiccGaps.hasIdentifiedPain).toBe(false);
    expect(inspection.cotmAlignment.pboArticulated).toBe(false);
  });

  it('requires inspector', async () => {
    await expect(
      DealInspection.create({
        opportunityId: new mongoose.Types.ObjectId(),
        inspectionDate: new Date(),
        riskLevel: 'low',
      })
    ).rejects.toThrow('Inspector name is required');
  });

  it('requires risk level', async () => {
    await expect(
      DealInspection.create({
        opportunityId: new mongoose.Types.ObjectId(),
        inspectionDate: new Date(),
        inspector: 'Test',
      })
    ).rejects.toThrow('Risk level is required');
  });

  it('rejects invalid risk level', async () => {
    await expect(
      DealInspection.create({
        opportunityId: new mongoose.Types.ObjectId(),
        inspectionDate: new Date(),
        inspector: 'Test',
        riskLevel: 'critical',
      })
    ).rejects.toThrow('is not a valid risk level');
  });

  it('stores action items', async () => {
    const inspection = await DealInspection.create({
      opportunityId: new mongoose.Types.ObjectId(),
      inspectionDate: new Date(),
      inspector: 'Test',
      riskLevel: 'high',
      actionItems: [
        { action: 'Follow up', owner: 'Alice', dueDate: new Date() },
      ],
    });
    expect(inspection.actionItems).toHaveLength(1);
    expect(inspection.actionItems[0].action).toBe('Follow up');
  });
});

// ============================================================================
// CoachingSession Model
// ============================================================================

describe('CoachingSession Model', () => {
  it('creates a session with valid data', async () => {
    const session = await CoachingSession.create({
      repName: 'Alice',
      managerName: 'Bob',
      date: new Date(),
      type: 'deal_coaching',
      meddpiccScore: 65,
      cotmAlignmentScore: 70,
      nextBestAction: 'Schedule exec meeting',
    });
    expect(session.repName).toBe('Alice');
    expect(session.type).toBe('deal_coaching');
    expect(session.meddpiccScore).toBe(65);
    expect(session.cotmAlignmentScore).toBe(70);
  });

  it('requires rep name and manager name', async () => {
    await expect(
      CoachingSession.create({
        managerName: 'Bob',
        date: new Date(),
        type: 'deal_coaching',
      })
    ).rejects.toThrow('Rep name is required');
  });

  it('rejects invalid session type', async () => {
    await expect(
      CoachingSession.create({
        repName: 'Alice',
        managerName: 'Bob',
        date: new Date(),
        type: 'invalid_type',
      })
    ).rejects.toThrow('is not a valid coaching session type');
  });

  it('accepts all valid session types', async () => {
    const types = ['deal_coaching', 'skill_coaching', 'pipeline_review', 'forecast_call'] as const;
    for (const t of types) {
      const s = await CoachingSession.create({
        repName: 'Rep',
        managerName: 'Mgr',
        date: new Date(),
        type: t,
      });
      expect(s.type).toBe(t);
    }
  });

  it('rejects scores over 100', async () => {
    await expect(
      CoachingSession.create({
        repName: 'Rep',
        managerName: 'Mgr',
        date: new Date(),
        type: 'deal_coaching',
        meddpiccScore: 150,
      })
    ).rejects.toThrow();
  });
});

// ============================================================================
// ValueCard Model
// ============================================================================

describe('ValueCard Model', () => {
  it('creates a value card with valid data', async () => {
    const card = await ValueCard.create({
      solutionName: 'Platform Pro',
      elevatorPitch: 'A comprehensive platform solution',
      problemsWeSolve: [{ problem: 'Slow deployments', persona: 'DevOps', industry: 'Tech' }],
      requiredCapabilities: [{ capability: 'CI/CD', differentiationLevel: 'Unique' }],
      trapSettingQuestions: ['How long does a deployment take?'],
    });
    expect(card.solutionName).toBe('Platform Pro');
    expect(card.problemsWeSolve).toHaveLength(1);
    expect(card.requiredCapabilities[0].differentiationLevel).toBe('Unique');
    expect(card.trapSettingQuestions).toHaveLength(1);
  });

  it('requires solution name', async () => {
    await expect(ValueCard.create({})).rejects.toThrow('Solution name is required');
  });

  it('rejects invalid differentiation level in capabilities', async () => {
    await expect(
      ValueCard.create({
        solutionName: 'Test',
        requiredCapabilities: [{ capability: 'Feature X', differentiationLevel: 'Premium' }],
      })
    ).rejects.toThrow();
  });
});

// ============================================================================
// WinLoss Model
// ============================================================================

describe('WinLoss Model', () => {
  it('creates a win record', async () => {
    const wl = await WinLoss.create({
      opportunityId: new mongoose.Types.ObjectId(),
      outcome: 'won',
      primaryReason: 'Strong champion support',
    });
    expect(wl.outcome).toBe('won');
    expect(wl.cotmRetrospective.attachedToBiggestProblem).toBe(false);
  });

  it('creates a loss record with competitor', async () => {
    const wl = await WinLoss.create({
      opportunityId: new mongoose.Types.ObjectId(),
      outcome: 'lost',
      primaryReason: 'Price sensitivity',
      competitor: 'CompetitorX',
      meddpiccGapsAtLoss: ['Champion', 'Economic Buyer'],
    });
    expect(wl.outcome).toBe('lost');
    expect(wl.competitor).toBe('CompetitorX');
    expect(wl.meddpiccGapsAtLoss).toHaveLength(2);
  });

  it('requires outcome', async () => {
    await expect(
      WinLoss.create({
        opportunityId: new mongoose.Types.ObjectId(),
        primaryReason: 'Test',
      })
    ).rejects.toThrow('Outcome is required');
  });

  it('rejects invalid outcome', async () => {
    await expect(
      WinLoss.create({
        opportunityId: new mongoose.Types.ObjectId(),
        outcome: 'draw',
        primaryReason: 'Test',
      })
    ).rejects.toThrow('is not a valid outcome');
  });

  it('requires primary reason', async () => {
    await expect(
      WinLoss.create({
        opportunityId: new mongoose.Types.ObjectId(),
        outcome: 'won',
      })
    ).rejects.toThrow('Primary reason is required');
  });
});

// ============================================================================
// MutualActionPlan Model
// ============================================================================

describe('MutualActionPlan Model', () => {
  it('creates a MAP with milestones', async () => {
    const map = await MutualActionPlan.create({
      opportunityId: new mongoose.Types.ObjectId(),
      targetCloseDate: new Date('2026-09-30'),
      milestones: [
        {
          name: 'Security Review',
          targetDate: new Date('2026-08-15'),
          owner: 'customer',
          status: 'pending',
        },
        {
          name: 'Contract Review',
          targetDate: new Date('2026-09-01'),
          owner: 'seller',
          status: 'pending',
        },
      ],
    });
    expect(map.milestones).toHaveLength(2);
    expect(map.milestones[0].owner).toBe('customer');
    expect(map.milestones[1].owner).toBe('seller');
  });

  it('requires target close date', async () => {
    await expect(
      MutualActionPlan.create({
        opportunityId: new mongoose.Types.ObjectId(),
      })
    ).rejects.toThrow('Target close date is required');
  });

  it('rejects invalid milestone owner', async () => {
    await expect(
      MutualActionPlan.create({
        opportunityId: new mongoose.Types.ObjectId(),
        targetCloseDate: new Date(),
        milestones: [
          { name: 'Test', targetDate: new Date(), owner: 'partner', status: 'pending' },
        ],
      })
    ).rejects.toThrow('is not a valid milestone owner');
  });

  it('rejects invalid milestone status', async () => {
    await expect(
      MutualActionPlan.create({
        opportunityId: new mongoose.Types.ObjectId(),
        targetCloseDate: new Date(),
        milestones: [
          { name: 'Test', targetDate: new Date(), owner: 'seller', status: 'done' },
        ],
      })
    ).rejects.toThrow('is not a valid milestone status');
  });

  it('accepts all valid milestone statuses', async () => {
    const statuses = ['pending', 'complete', 'at_risk', 'missed'] as const;
    const map = await MutualActionPlan.create({
      opportunityId: new mongoose.Types.ObjectId(),
      targetCloseDate: new Date(),
      milestones: statuses.map((s) => ({
        name: `Milestone ${s}`,
        targetDate: new Date(),
        owner: 'seller' as const,
        status: s,
      })),
    });
    expect(map.milestones).toHaveLength(4);
  });
});

// ============================================================================
// Forecast Model
// ============================================================================

describe('Forecast Model', () => {
  it('creates a forecast with valid data', async () => {
    const forecast = await Forecast.create({
      period: '2026-Q2',
      quarter: 'Q2',
      year: 2026,
      repName: 'Alice Rep',
      repCall: 500000,
      managerCall: 450000,
      commit: 300000,
      bestCase: 400000,
      pipeline: 800000,
      upside: 200000,
      closed: 100000,
    });
    expect(forecast.period).toBe('2026-Q2');
    expect(forecast.repCall).toBe(500000);
    expect(forecast.commit).toBe(300000);
  });

  it('requires period, quarter, year, and repName', async () => {
    await expect(Forecast.create({})).rejects.toThrow();
  });

  it('rejects negative values', async () => {
    await expect(
      Forecast.create({
        period: '2026-Q2',
        quarter: 'Q2',
        year: 2026,
        repName: 'Alice',
        repCall: -100,
      })
    ).rejects.toThrow('Rep call cannot be negative');
  });

  it('defaults numeric fields to 0', async () => {
    const f = await Forecast.create({
      period: '2026-Q2',
      quarter: 'Q2',
      year: 2026,
      repName: 'Alice',
    });
    expect(f.repCall).toBe(0);
    expect(f.managerCall).toBe(0);
    expect(f.commit).toBe(0);
    expect(f.bestCase).toBe(0);
    expect(f.pipeline).toBe(0);
    expect(f.upside).toBe(0);
    expect(f.closed).toBe(0);
  });
});
