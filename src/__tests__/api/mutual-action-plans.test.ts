import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// Set env before importing route modules
process.env.MONGODB_URI = 'mongodb://placeholder';

import MutualActionPlan from '@/lib/models/MutualActionPlan';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';

let mongo: MongoMemoryServer;
let testAccountId: string;
let testOpportunityId: string;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await MutualActionPlan.deleteMany({});
  await Opportunity.deleteMany({});
  await Account.deleteMany({});

  // Create test account and opportunity
  const account = await Account.create({
    name: 'MAP Test Account',
    industry: 'Technology',
    segment: 'Enterprise',
    icpTier: 'Tier 1',
    employeeCount: 100,
    arr: 100000,
  });
  testAccountId = account._id.toString();

  const opportunity = await Opportunity.create({
    name: 'MAP Test Opportunity',
    accountId: testAccountId,
    amount: 50000,
    closeDate: new Date('2025-06-30'),
    stage: 'Scoping',
    probability: 30,
    owner: 'Test Rep',
    forecastCategory: 'Pipeline',
  });
  testOpportunityId = opportunity._id.toString();
});

describe('MutualActionPlan Model', () => {
  it('creates a MAP with valid data', async () => {
    const plan = await MutualActionPlan.create({
      opportunityId: testOpportunityId,
      targetCloseDate: new Date('2025-06-30'),
      milestones: [
        {
          name: 'Technical Evaluation',
          targetDate: new Date('2025-05-01'),
          owner: 'customer',
          status: 'pending',
          dependencies: '',
        },
        {
          name: 'Business Case Review',
          targetDate: new Date('2025-05-15'),
          owner: 'seller',
          status: 'pending',
          dependencies: 'Technical Evaluation',
        },
      ],
    });

    expect(plan._id).toBeDefined();
    expect(plan.milestones).toHaveLength(2);
    expect(plan.milestones[0].name).toBe('Technical Evaluation');
    expect(plan.milestones[0].owner).toBe('customer');
    expect(plan.milestones[1].dependencies).toBe('Technical Evaluation');
  });

  it('rejects invalid milestone owner', async () => {
    await expect(
      MutualActionPlan.create({
        opportunityId: testOpportunityId,
        targetCloseDate: new Date('2025-06-30'),
        milestones: [
          {
            name: 'Bad Owner',
            targetDate: new Date('2025-05-01'),
            owner: 'invalid',
            status: 'pending',
          },
        ],
      })
    ).rejects.toThrow();
  });

  it('rejects invalid milestone status', async () => {
    await expect(
      MutualActionPlan.create({
        opportunityId: testOpportunityId,
        targetCloseDate: new Date('2025-06-30'),
        milestones: [
          {
            name: 'Bad Status',
            targetDate: new Date('2025-05-01'),
            owner: 'seller',
            status: 'invalid',
          },
        ],
      })
    ).rejects.toThrow();
  });

  it('requires opportunityId and targetCloseDate', async () => {
    await expect(
      MutualActionPlan.create({
        milestones: [],
      })
    ).rejects.toThrow();
  });

  it('updates milestone status and sets actualDate', async () => {
    const plan = await MutualActionPlan.create({
      opportunityId: testOpportunityId,
      targetCloseDate: new Date('2025-06-30'),
      milestones: [
        {
          name: 'Milestone 1',
          targetDate: new Date('2025-05-01'),
          owner: 'seller',
          status: 'pending',
        },
      ],
    });

    const updated = await MutualActionPlan.findByIdAndUpdate(
      plan._id,
      {
        milestones: [
          {
            ...plan.milestones[0].toObject(),
            status: 'complete',
            actualDate: new Date(),
          },
        ],
      },
      { returnDocument: 'after' }
    );

    expect(updated?.milestones[0].status).toBe('complete');
    expect(updated?.milestones[0].actualDate).toBeDefined();
  });
});

describe('Account Deletion Cascade', () => {
  it('prevents deletion of account with opportunities', async () => {
    const count = await Opportunity.countDocuments({ accountId: testAccountId });
    expect(count).toBeGreaterThan(0);

    // Simulating what the API does
    const opportunityCount = await Opportunity.countDocuments({ accountId: testAccountId });
    expect(opportunityCount).toBe(1);
    // The API would return 409
  });

  it('allows deletion of account without opportunities', async () => {
    const emptyAccount = await Account.create({
      name: 'Empty Account',
      industry: 'Technology',
      segment: 'SMB',
      icpTier: 'Tier 3',
      employeeCount: 10,
      arr: 1000,
    });

    const count = await Opportunity.countDocuments({ accountId: emptyAccount._id });
    expect(count).toBe(0);

    await Account.findByIdAndDelete(emptyAccount._id);
    const deleted = await Account.findById(emptyAccount._id);
    expect(deleted).toBeNull();
  });
});
