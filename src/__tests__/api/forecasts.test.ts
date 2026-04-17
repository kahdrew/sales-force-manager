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
import { GET as getForecasts } from '@/app/api/forecasts/route';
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
    name: 'Acme Corp',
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

describe('GET /api/forecasts', () => {
  it('returns correct structure with no data', async () => {
    const request = createRequest('http://localhost:3100/api/forecasts');
    const response = await getForecasts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('groups');
    expect(data).toHaveProperty('grandTotal');
    expect(data).toHaveProperty('quarter');
    expect(data).toHaveProperty('year');
  });

  it('returns all 5 forecast categories with no data', async () => {
    const request = createRequest('http://localhost:3100/api/forecasts');
    const response = await getForecasts(request);
    const data = await response.json();

    expect(data.groups).toHaveLength(5);
    const categories = data.groups.map((g: { category: string }) => g.category);
    expect(categories).toEqual(['Commit', 'Best Case', 'Pipeline', 'Upside', 'Omitted']);

    // All subtotals should be zero
    for (const group of data.groups) {
      expect(group.subtotal).toBe(0);
      expect(group.opportunities).toHaveLength(0);
    }
    expect(data.grandTotal).toBe(0);
  });

  it('groups opportunities by forecast category', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Commit Deal',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-05-15'),
        stage: 'Negotiation',
        probability: 90,
        owner: 'Rep A',
        forecastCategory: 'Commit',
      },
      {
        name: 'Best Case Deal',
        accountId: account._id,
        amount: 200000,
        closeDate: new Date('2026-06-15'),
        stage: 'Business Case',
        probability: 70,
        owner: 'Rep B',
        forecastCategory: 'Best Case',
      },
      {
        name: 'Pipeline Deal',
        accountId: account._id,
        amount: 150000,
        closeDate: new Date('2026-04-20'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
    ]);

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q2&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    const commitGroup = data.groups.find((g: { category: string }) => g.category === 'Commit');
    expect(commitGroup.opportunities).toHaveLength(1);
    expect(commitGroup.subtotal).toBe(100000);

    const bestCaseGroup = data.groups.find((g: { category: string }) => g.category === 'Best Case');
    expect(bestCaseGroup.opportunities).toHaveLength(1);
    expect(bestCaseGroup.subtotal).toBe(200000);

    const pipelineGroup = data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(pipelineGroup.opportunities).toHaveLength(1);
    expect(pipelineGroup.subtotal).toBe(150000);
  });

  it('calculates correct subtotals and grand total', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Deal A',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-01-15'),
        stage: 'Negotiation',
        probability: 90,
        owner: 'Rep A',
        forecastCategory: 'Commit',
      },
      {
        name: 'Deal B',
        accountId: account._id,
        amount: 250000,
        closeDate: new Date('2026-02-15'),
        stage: 'Negotiation',
        probability: 90,
        owner: 'Rep A',
        forecastCategory: 'Commit',
      },
      {
        name: 'Deal C',
        accountId: account._id,
        amount: 75000,
        closeDate: new Date('2026-03-15'),
        stage: 'Scoping',
        probability: 30,
        owner: 'Rep B',
        forecastCategory: 'Pipeline',
      },
    ]);

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q1&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    const commitGroup = data.groups.find((g: { category: string }) => g.category === 'Commit');
    expect(commitGroup.subtotal).toBe(350000);

    const pipelineGroup = data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(pipelineGroup.subtotal).toBe(75000);

    // Grand total should be sum of all subtotals
    expect(data.grandTotal).toBe(425000);
  });

  it('filters by quarterly period', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Q1 Deal',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-02-15'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
      {
        name: 'Q2 Deal',
        accountId: account._id,
        amount: 200000,
        closeDate: new Date('2026-05-15'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
      {
        name: 'Q3 Deal',
        accountId: account._id,
        amount: 300000,
        closeDate: new Date('2026-08-15'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
    ]);

    // Q1 filter
    const q1Request = createRequest('http://localhost:3100/api/forecasts?quarter=Q1&year=2026');
    const q1Response = await getForecasts(q1Request);
    const q1Data = await q1Response.json();

    expect(q1Data.grandTotal).toBe(100000);
    const q1Pipeline = q1Data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(q1Pipeline.opportunities).toHaveLength(1);
    expect(q1Pipeline.opportunities[0].name).toBe('Q1 Deal');

    // Q2 filter
    const q2Request = createRequest('http://localhost:3100/api/forecasts?quarter=Q2&year=2026');
    const q2Response = await getForecasts(q2Request);
    const q2Data = await q2Response.json();

    expect(q2Data.grandTotal).toBe(200000);
    const q2Pipeline = q2Data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(q2Pipeline.opportunities).toHaveLength(1);
    expect(q2Pipeline.opportunities[0].name).toBe('Q2 Deal');

    // Q3 filter
    const q3Request = createRequest('http://localhost:3100/api/forecasts?quarter=Q3&year=2026');
    const q3Response = await getForecasts(q3Request);
    const q3Data = await q3Response.json();

    expect(q3Data.grandTotal).toBe(300000);
  });

  it('returns opportunities with account name populated', async () => {
    const account = await createTestAccount();

    await Opportunity.create({
      name: 'Test Opp',
      accountId: account._id,
      amount: 50000,
      closeDate: new Date('2026-04-15'),
      stage: 'Discovery',
      probability: 15,
      owner: 'Rep A',
      forecastCategory: 'Pipeline',
    });

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q2&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    const pipelineGroup = data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(pipelineGroup.opportunities).toHaveLength(1);
    expect(pipelineGroup.opportunities[0].accountId).toHaveProperty('name', 'Acme Corp');
  });

  it('each opportunity row has required fields', async () => {
    const account = await createTestAccount();

    await Opportunity.create({
      name: 'Full Fields Deal',
      accountId: account._id,
      amount: 75000,
      closeDate: new Date('2026-01-20'),
      stage: 'Scoping',
      probability: 30,
      owner: 'Rep A',
      forecastCategory: 'Best Case',
    });

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q1&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    const bestCaseGroup = data.groups.find((g: { category: string }) => g.category === 'Best Case');
    const opp = bestCaseGroup.opportunities[0];

    expect(opp).toHaveProperty('_id');
    expect(opp).toHaveProperty('name', 'Full Fields Deal');
    expect(opp).toHaveProperty('amount', 75000);
    expect(opp).toHaveProperty('closeDate');
    expect(opp).toHaveProperty('stage', 'Scoping');
    expect(opp).toHaveProperty('forecastCategory', 'Best Case');
    expect(opp).toHaveProperty('accountId');
  });

  it('empty categories show $0 subtotal', async () => {
    const account = await createTestAccount();

    // Only create Commit opportunities
    await Opportunity.create({
      name: 'Only Commit',
      accountId: account._id,
      amount: 100000,
      closeDate: new Date('2026-04-15'),
      stage: 'Negotiation',
      probability: 90,
      owner: 'Rep A',
      forecastCategory: 'Commit',
    });

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q2&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    // Commit should have the deal
    const commitGroup = data.groups.find((g: { category: string }) => g.category === 'Commit');
    expect(commitGroup.subtotal).toBe(100000);
    expect(commitGroup.opportunities).toHaveLength(1);

    // Others should be empty with $0
    const bestCase = data.groups.find((g: { category: string }) => g.category === 'Best Case');
    expect(bestCase.subtotal).toBe(0);
    expect(bestCase.opportunities).toHaveLength(0);

    const pipeline = data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(pipeline.subtotal).toBe(0);

    const upside = data.groups.find((g: { category: string }) => g.category === 'Upside');
    expect(upside.subtotal).toBe(0);

    const omitted = data.groups.find((g: { category: string }) => g.category === 'Omitted');
    expect(omitted.subtotal).toBe(0);
  });

  it('Closed Won opportunities are included in their forecast category', async () => {
    const account = await createTestAccount();

    await Opportunity.create({
      name: 'Won Deal',
      accountId: account._id,
      amount: 500000,
      closeDate: new Date('2026-01-15'),
      stage: 'Closed Won',
      probability: 100,
      owner: 'Rep A',
      forecastCategory: 'Commit',
    });

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q1&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    const commitGroup = data.groups.find((g: { category: string }) => g.category === 'Commit');
    expect(commitGroup.opportunities).toHaveLength(1);
    expect(commitGroup.subtotal).toBe(500000);
  });

  it('Closed Lost opportunities show in Omitted category', async () => {
    const account = await createTestAccount();

    await Opportunity.create({
      name: 'Lost Deal',
      accountId: account._id,
      amount: 150000,
      closeDate: new Date('2026-04-15'),
      stage: 'Closed Lost',
      probability: 0,
      owner: 'Rep A',
      forecastCategory: 'Omitted',
    });

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q2&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    const omittedGroup = data.groups.find((g: { category: string }) => g.category === 'Omitted');
    expect(omittedGroup.opportunities).toHaveLength(1);
    expect(omittedGroup.subtotal).toBe(150000);
  });

  it('returns quarter and year in response', async () => {
    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q3&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    expect(data.quarter).toBe('Q3');
    expect(data.year).toBe(2026);
  });

  it('defaults year to current year when not provided', async () => {
    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q1');
    const response = await getForecasts(request);
    const data = await response.json();

    expect(data.year).toBe(new Date().getFullYear());
  });

  it('handles Q4 date boundary correctly', async () => {
    const account = await createTestAccount();

    await Opportunity.create([
      {
        name: 'Oct Deal',
        accountId: account._id,
        amount: 100000,
        closeDate: new Date('2026-10-15'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
      {
        name: 'Dec Deal',
        accountId: account._id,
        amount: 200000,
        closeDate: new Date('2026-12-31'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
      {
        name: 'Jan Next Year Deal',
        accountId: account._id,
        amount: 300000,
        closeDate: new Date('2027-01-01'),
        stage: 'Discovery',
        probability: 15,
        owner: 'Rep A',
        forecastCategory: 'Pipeline',
      },
    ]);

    const request = createRequest('http://localhost:3100/api/forecasts?quarter=Q4&year=2026');
    const response = await getForecasts(request);
    const data = await response.json();

    // Only Oct and Dec deals should be included (Q4 = Oct 1 - Dec 31)
    const pipelineGroup = data.groups.find((g: { category: string }) => g.category === 'Pipeline');
    expect(pipelineGroup.opportunities).toHaveLength(2);
    expect(data.grandTotal).toBe(300000);
  });
});
