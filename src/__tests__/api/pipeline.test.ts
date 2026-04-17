import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';

// Import route handler (after mock is set up)
import { GET as getPipeline } from '@/app/api/pipeline/route';
import { NextRequest } from 'next/server';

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

function createRequest(url: string): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3100'));
}

async function createTestAccount() {
  return Account.create({
    name: 'Test Corp',
    industry: 'Technology',
    segment: 'Enterprise',
    icpTier: 'Tier 1',
    employeeCount: 500,
    arr: 1000000,
    territory: 'West',
    productsOwned: [],
    expansionPotential: 'High',
  });
}

describe('GET /api/pipeline', () => {
  it('returns correct structure with no data', async () => {
    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('metrics');
    expect(data).toHaveProperty('pipelineByStage');
    expect(data).toHaveProperty('stageVelocity');
    expect(data).toHaveProperty('pipelineAging');
    expect(data).toHaveProperty('dealSizeDistribution');
    expect(data).toHaveProperty('stageConversionFunnel');
  });

  it('returns zero metrics when no opportunities exist', async () => {
    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    expect(data.metrics.totalPipelineValue).toBe(0);
    expect(data.metrics.weightedPipeline).toBe(0);
    expect(data.metrics.openDealCount).toBe(0);
    expect(data.metrics.averageDealSize).toBe(0);
    expect(data.metrics.winRate).toBe(0);
    expect(data.metrics.pipelineCoverageRatio).toBe(0);
    expect(data.metrics.quota).toBe(5000000);
  });

  it('calculates total pipeline value as sum of open deal amounts', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Deal A',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
      },
      {
        name: 'Deal B',
        accountId: account._id,
        amount: 250000,
        closeDate: new Date('2026-07-01'),
        stage: 'Scoping',
        probability: 30,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Scoping', toStage: 'Scoping', changedAt: new Date() }],
      },
      {
        name: 'Deal C - Won',
        accountId: account._id,
        amount: 500000,
        closeDate: new Date('2026-01-01'),
        stage: 'Closed Won',
        probability: 100,
        owner: 'Rep A',
        forecastCategory: 'Commit',
        stageHistory: [{ fromStage: 'Closed Won', toStage: 'Closed Won', changedAt: new Date() }],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    // Total pipeline = open deals only: 100000 + 250000 = 350000
    expect(data.metrics.totalPipelineValue).toBe(350000);
    // Closed Won should not count
    expect(data.metrics.openDealCount).toBe(2);
  });

  it('calculates weighted pipeline correctly and it is <= total pipeline', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Deal A',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
      },
      {
        name: 'Deal B',
        accountId: account._id,
        amount: 200000,
        closeDate: new Date('2026-07-01'),
        stage: 'Business Case',
        probability: 70,
        owner: 'Rep A',
        forecastCategory: 'Best Case',
        stageHistory: [{ fromStage: 'Business Case', toStage: 'Business Case', changedAt: new Date() }],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    // Weighted = 100000 * 0.15 + 200000 * 0.70 = 15000 + 140000 = 155000
    expect(data.metrics.weightedPipeline).toBe(155000);
    expect(data.metrics.weightedPipeline).toBeLessThanOrEqual(
      data.metrics.totalPipelineValue
    );
  });

  it('calculates win rate from closed deals', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Won A',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-01-01'),
        stage: 'Closed Won',
        probability: 100,
        owner: 'Rep A',
        forecastCategory: 'Commit',
        stageHistory: [{ fromStage: 'Closed Won', toStage: 'Closed Won', changedAt: new Date() }],
      },
      {
        name: 'Won B',
        accountId: account._id,
        amount: 200000,
        closeDate: new Date('2026-02-01'),
        stage: 'Closed Won',
        probability: 100,
        owner: 'Rep A',
        forecastCategory: 'Commit',
        stageHistory: [{ fromStage: 'Closed Won', toStage: 'Closed Won', changedAt: new Date() }],
      },
      {
        name: 'Lost A',
        accountId: account._id,
        amount: 150000,
        closeDate: new Date('2026-01-15'),
        stage: 'Closed Lost',
        probability: 0,
        owner: 'Rep A',
        forecastCategory: 'Omitted',
        stageHistory: [{ fromStage: 'Closed Lost', toStage: 'Closed Lost', changedAt: new Date() }],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    // Win rate = 2 / (2 + 1) = 66.7%
    expect(data.metrics.winRate).toBe(66.7);
  });

  it('calculates average deal size correctly', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Deal A',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
      },
      {
        name: 'Deal B',
        accountId: account._id,
        amount: 300000,
        closeDate: new Date('2026-07-01'),
        stage: 'Scoping',
        probability: 30,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Scoping', toStage: 'Scoping', changedAt: new Date() }],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    // Average = (100000 + 300000) / 2 = 200000
    expect(data.metrics.averageDealSize).toBe(200000);
  });

  it('calculates pipeline coverage ratio with default quota', async () => {
    const account = await createTestAccount();

    await Opportunity.create({
      name: 'Deal A',
      accountId: account._id,
      amount: 2500000,
      closeDate: new Date('2026-06-01'),
      stage: 'Negotiation',
      probability: 90,
      owner: 'Rep A',
      forecastCategory: 'Commit',
      stageHistory: [{ fromStage: 'Negotiation', toStage: 'Negotiation', changedAt: new Date() }],
    });

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    // Coverage = 2500000 / 5000000 = 0.5
    expect(data.metrics.pipelineCoverageRatio).toBe(0.5);
  });

  it('respects custom quota parameter', async () => {
    const account = await createTestAccount();

    await Opportunity.create({
      name: 'Deal A',
      accountId: account._id,
      amount: 1000000,
      closeDate: new Date('2026-06-01'),
      stage: 'Scoping',
      probability: 30,
      owner: 'Rep A',
      forecastCategory: 'Pipeline',
      stageHistory: [{ fromStage: 'Scoping', toStage: 'Scoping', changedAt: new Date() }],
    });

    const request = createRequest('http://localhost:3100/api/pipeline?quota=2000000');
    const response = await getPipeline(request);
    const data = await response.json();

    // Coverage = 1000000 / 2000000 = 0.5
    expect(data.metrics.pipelineCoverageRatio).toBe(0.5);
    expect(data.metrics.quota).toBe(2000000);
  });

  it('returns pipeline by stage with correct counts and values', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Disc A',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
      },
      {
        name: 'Disc B',
        accountId: account._id,
        amount: 200000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
      },
      {
        name: 'Neg A',
        accountId: account._id,
        amount: 500000,
        closeDate: new Date('2026-06-01'),
        stage: 'Negotiation',
        probability: 90,
        owner: 'Rep A',
        forecastCategory: 'Commit',
        stageHistory: [{ fromStage: 'Negotiation', toStage: 'Negotiation', changedAt: new Date() }],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    const discovery = data.pipelineByStage.find(
      (s: { stage: string }) => s.stage === 'Discovery'
    );
    expect(discovery.count).toBe(2);
    expect(discovery.value).toBe(300000);

    const negotiation = data.pipelineByStage.find(
      (s: { stage: string }) => s.stage === 'Negotiation'
    );
    expect(negotiation.count).toBe(1);
    expect(negotiation.value).toBe(500000);
  });

  it('returns deal size distribution buckets', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Small Deal',
        accountId: account._id,
        amount: 25000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
      },
      {
        name: 'Large Deal',
        accountId: account._id,
        amount: 750000,
        closeDate: new Date('2026-06-01'),
        stage: 'Scoping',
        probability: 30,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Scoping', toStage: 'Scoping', changedAt: new Date() }],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    const smallBucket = data.dealSizeDistribution.find(
      (b: { label: string }) => b.label === '$0-$50K'
    );
    expect(smallBucket.count).toBe(1);
    expect(smallBucket.value).toBe(25000);

    const largeBucket = data.dealSizeDistribution.find(
      (b: { label: string }) => b.label === '$500K-$1M'
    );
    expect(largeBucket.count).toBe(1);
    expect(largeBucket.value).toBe(750000);
  });

  it('returns conversion funnel with rates', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Prospect Only',
        accountId: account._id,
        amount: 50000,
        closeDate: new Date('2026-06-01'),
        stage: 'Prospect',
        probability: 5,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [{ fromStage: 'Prospect', toStage: 'Prospect', changedAt: new Date() }],
      },
      {
        name: 'In Discovery',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-06-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
        stageHistory: [
          { fromStage: 'Prospect', toStage: 'Prospect', changedAt: new Date() },
          { fromStage: 'Prospect', toStage: 'Discovery', changedAt: new Date() },
        ],
      },
    ]);

    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    expect(data.stageConversionFunnel.length).toBeGreaterThan(0);
    // First stage (Prospect) has no conversion rate
    expect(data.stageConversionFunnel[0].conversionRate).toBeNull();
    // Discovery conversion rate from Prospect should be 50% (1 out of 2 that were in Prospect)
    const discoveryFunnel = data.stageConversionFunnel.find(
      (f: { stage: string }) => f.stage === 'Discovery'
    );
    expect(discoveryFunnel.count).toBe(1);
  });

  it('filters by date range', async () => {
    const account = await createTestAccount();

    // Create opportunity with specific creation date using raw collection to bypass timestamps
    const oldOpp = await Opportunity.create({
      name: 'Old Deal',
      accountId: account._id,
      amount: 100000,
      closeDate: new Date('2025-06-01'),
      stage: 'Discovery',
      probability: 15,
      owner: 'Rep A',
      forecastCategory: 'Pipeline',
      stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date('2025-01-01') }],
    });
    // Use raw collection to bypass Mongoose timestamps middleware
    await mongoose.connection.collection('opportunities').updateOne(
      { _id: oldOpp._id },
      { $set: { createdAt: new Date('2025-01-01') } }
    );

    await Opportunity.create({
      name: 'New Deal',
      accountId: account._id,
      amount: 200000,
      closeDate: new Date('2026-08-01'),
      stage: 'Scoping',
      probability: 30,
      owner: 'Rep A',
      forecastCategory: 'Pipeline',
      stageHistory: [{ fromStage: 'Scoping', toStage: 'Scoping', changedAt: new Date() }],
    });

    // Filter to only 2026
    const request = createRequest(
      'http://localhost:3100/api/pipeline?startDate=2026-01-01&endDate=2026-12-31'
    );
    const response = await getPipeline(request);
    const data = await response.json();

    // Only the new deal should be counted
    expect(data.metrics.openDealCount).toBe(1);
    expect(data.metrics.totalPipelineValue).toBe(200000);
  });

  it('returns stage velocity data for open stages', async () => {
    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    expect(data.stageVelocity.length).toBe(6); // 6 open stages
    for (const sv of data.stageVelocity) {
      expect(sv).toHaveProperty('stage');
      expect(sv).toHaveProperty('avgDays');
      expect(sv).toHaveProperty('stuckDeals');
    }
  });

  it('returns pipeline aging buckets', async () => {
    const request = createRequest('http://localhost:3100/api/pipeline');
    const response = await getPipeline(request);
    const data = await response.json();

    expect(data.pipelineAging.length).toBe(4);
    expect(data.pipelineAging[0].label).toBe('0-30 days');
    expect(data.pipelineAging[1].label).toBe('31-60 days');
    expect(data.pipelineAging[2].label).toBe('61-90 days');
    expect(data.pipelineAging[3].label).toBe('90+ days');
  });

  it('end date filter is inclusive of the full day', async () => {
    const account = await createTestAccount();

    // Create an opportunity and backdating its createdAt to the afternoon of 2026-03-15
    const opp = await Opportunity.create({
      name: 'Afternoon Deal',
      accountId: account._id,
      amount: 100000,
      closeDate: new Date('2026-06-01'),
      stage: 'Discovery',
      probability: 15,
      owner: 'Rep A',
      forecastCategory: 'Pipeline',
      stageHistory: [{ fromStage: 'Discovery', toStage: 'Discovery', changedAt: new Date() }],
    });
    // Set createdAt to 3:30 PM on March 15 (after midnight)
    await mongoose.connection.collection('opportunities').updateOne(
      { _id: opp._id },
      { $set: { createdAt: new Date('2026-03-15T15:30:00Z') } }
    );

    // Filter with endDate=2026-03-15 — the afternoon deal should be included
    const request = createRequest(
      'http://localhost:3100/api/pipeline?startDate=2026-03-01&endDate=2026-03-15'
    );
    const response = await getPipeline(request);
    const data = await response.json();

    expect(data.metrics.openDealCount).toBe(1);
    expect(data.metrics.totalPipelineValue).toBe(100000);
  });

  it('end date filter excludes records from the next day', async () => {
    const account = await createTestAccount();

    // Create a deal created on March 16 (should be excluded when endDate=March 15)
    const opp = await Opportunity.create({
      name: 'Next Day Deal',
      accountId: account._id,
      amount: 200000,
      closeDate: new Date('2026-06-01'),
      stage: 'Scoping',
      probability: 30,
      owner: 'Rep A',
      forecastCategory: 'Pipeline',
      stageHistory: [{ fromStage: 'Scoping', toStage: 'Scoping', changedAt: new Date() }],
    });
    await mongoose.connection.collection('opportunities').updateOne(
      { _id: opp._id },
      { $set: { createdAt: new Date('2026-03-16T00:00:01Z') } }
    );

    const request = createRequest(
      'http://localhost:3100/api/pipeline?startDate=2026-03-01&endDate=2026-03-15'
    );
    const response = await getPipeline(request);
    const data = await response.json();

    expect(data.metrics.openDealCount).toBe(0);
    expect(data.metrics.totalPipelineValue).toBe(0);
  });
});
