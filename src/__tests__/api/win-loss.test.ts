import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import WinLoss from '@/lib/models/WinLoss';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';

// Import route handlers (after mock is set up)
import { GET as listWinLoss, POST as createWinLoss } from '@/app/api/win-loss/route';
import {
  GET as getWinLoss,
  PUT as updateWinLoss,
  DELETE as deleteWinLoss,
} from '@/app/api/win-loss/[id]/route';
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

// Helper to create a NextRequest for testing
function createRequest(
  url: string,
  options?: { method?: string; headers?: Record<string, string>; body?: string }
): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3100'), options);
}

// Helper to create a context with params (Next.js 16: params is a Promise)
function createContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

// Helper to create a closed opportunity for testing
async function createClosedOpportunity(stage: 'Closed Won' | 'Closed Lost' = 'Closed Won') {
  const account = await Account.create({
    name: 'Test Account',
    industry: 'Technology',
    segment: 'Enterprise',
    icpTier: 'Tier 1',
  });
  const opportunity = await Opportunity.create({
    name: 'Test Closed Deal',
    accountId: account._id,
    amount: 100000,
    closeDate: new Date('2025-12-31'),
    owner: 'Jane Sales',
    stage,
    probability: stage === 'Closed Won' ? 100 : 0,
  });
  return { account, opportunity };
}

// Helper to create an open opportunity
async function createOpenOpportunity() {
  const account = await Account.create({
    name: 'Open Account',
    industry: 'Technology',
    segment: 'Enterprise',
    icpTier: 'Tier 1',
  });
  const opportunity = await Opportunity.create({
    name: 'Open Deal',
    accountId: account._id,
    amount: 50000,
    closeDate: new Date('2025-12-31'),
    owner: 'John Sales',
    stage: 'Discovery',
    probability: 15,
  });
  return { account, opportunity };
}

const validWinRecord = {
  outcome: 'won',
  primaryReason: 'Superior product capabilities',
  cotmRetrospective: {
    attachedToBiggestProblem: true,
    pbosQuantified: true,
    ncsArticulated: true,
    championSoldInternally: true,
  },
  lessonsLearned: 'Champion was key to internal selling.',
};

const validLossRecord = {
  outcome: 'lost',
  primaryReason: 'Price too high',
  competitor: 'CompetitorX',
  meddpiccGapsAtLoss: ['Champion', 'Economic Buyer'],
  cotmRetrospective: {
    attachedToBiggestProblem: false,
    pbosQuantified: false,
    ncsArticulated: true,
    championSoldInternally: false,
  },
  lessonsLearned: 'Need to better quantify PBOs.',
};

describe('GET /api/win-loss', () => {
  it('returns empty list when no records exist', async () => {
    const request = createRequest('http://localhost:3100/api/win-loss');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.records).toEqual([]);
    expect(data.total).toBe(0);
  });

  it('returns list of win/loss records', async () => {
    const { opportunity } = await createClosedOpportunity();
    await WinLoss.create({
      ...validWinRecord,
      opportunityId: opportunity._id,
    });

    const request = createRequest('http://localhost:3100/api/win-loss');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.records).toHaveLength(1);
    expect(data.total).toBe(1);
    expect(data.records[0].outcome).toBe('won');
    expect(data.records[0].primaryReason).toBe('Superior product capabilities');
  });

  it('filters by outcome', async () => {
    const { opportunity } = await createClosedOpportunity();
    const { opportunity: opportunity2 } = await createClosedOpportunity('Closed Lost');

    await WinLoss.create({ ...validWinRecord, opportunityId: opportunity._id });
    await WinLoss.create({ ...validLossRecord, opportunityId: opportunity2._id });

    const request = createRequest('http://localhost:3100/api/win-loss?outcome=lost');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.records).toHaveLength(1);
    expect(data.records[0].outcome).toBe('lost');
  });

  it('filters by competitor', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Lost');
    const { opportunity: opportunity2 } = await createClosedOpportunity('Closed Lost');

    await WinLoss.create({ ...validLossRecord, opportunityId: opportunity._id, competitor: 'CompetitorX' });
    await WinLoss.create({ ...validLossRecord, opportunityId: opportunity2._id, competitor: 'AnotherCo' });

    const request = createRequest('http://localhost:3100/api/win-loss?competitor=CompetitorX');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.records).toHaveLength(1);
    expect(data.records[0].competitor).toBe('CompetitorX');
  });

  it('filters by date range', async () => {
    const { opportunity } = await createClosedOpportunity();
    const { opportunity: opportunity2 } = await createClosedOpportunity();

    const oldRecord = await WinLoss.create({ ...validWinRecord, opportunityId: opportunity._id });
    // Manually set old date using raw collection to bypass Mongoose timestamps
    await mongoose.connection.collection('winlosses').updateOne(
      { _id: oldRecord._id },
      { $set: { createdAt: new Date('2024-01-15') } }
    );
    await WinLoss.create({ ...validWinRecord, opportunityId: opportunity2._id });

    const request = createRequest('http://localhost:3100/api/win-loss?dateFrom=2025-01-01');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.records).toHaveLength(1);
  });

  it('sorts by createdAt descending', async () => {
    const { opportunity } = await createClosedOpportunity();
    const { opportunity: opportunity2 } = await createClosedOpportunity();

    const first = await WinLoss.create({ ...validWinRecord, opportunityId: opportunity._id, primaryReason: 'First' });
    // Use raw collection to bypass Mongoose timestamps
    await mongoose.connection.collection('winlosses').updateOne(
      { _id: first._id },
      { $set: { createdAt: new Date('2024-01-01') } }
    );
    await WinLoss.create({ ...validWinRecord, opportunityId: opportunity2._id, primaryReason: 'Second' });

    const request = createRequest('http://localhost:3100/api/win-loss');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(data.records[0].primaryReason).toBe('Second');
    expect(data.records[1].primaryReason).toBe('First');
  });
});

describe('POST /api/win-loss', () => {
  it('creates a win record for a closed-won opportunity', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Won');
    const body = { ...validWinRecord, opportunityId: opportunity._id.toString() };

    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data._id).toBeDefined();
    expect(data.outcome).toBe('won');
    expect(data.primaryReason).toBe('Superior product capabilities');
    expect(data.cotmRetrospective.attachedToBiggestProblem).toBe(true);
    expect(data.cotmRetrospective.pbosQuantified).toBe(true);
    expect(data.lessonsLearned).toBe('Champion was key to internal selling.');
  });

  it('creates a loss record with competitor and MEDDPICC gaps', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Lost');
    const body = { ...validLossRecord, opportunityId: opportunity._id.toString() };

    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.outcome).toBe('lost');
    expect(data.competitor).toBe('CompetitorX');
    expect(data.meddpiccGapsAtLoss).toEqual(['Champion', 'Economic Buyer']);
    expect(data.cotmRetrospective.attachedToBiggestProblem).toBe(false);
  });

  it('rejects creation for open opportunities', async () => {
    const { opportunity } = await createOpenOpportunity();
    const body = { ...validWinRecord, opportunityId: opportunity._id.toString() };

    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('closed opportunities');
  });

  it('rejects missing required fields', async () => {
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('rejects missing opportunityId', async () => {
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ outcome: 'won', primaryReason: 'Good product' }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Opportunity ID is required');
  });

  it('rejects missing outcome', async () => {
    const { opportunity } = await createClosedOpportunity();
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: opportunity._id.toString(),
        primaryReason: 'Price',
      }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Outcome is required');
  });

  it('rejects invalid outcome', async () => {
    const { opportunity } = await createClosedOpportunity();
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: opportunity._id.toString(),
        outcome: 'draw',
        primaryReason: 'Something',
      }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Invalid outcome');
  });

  it('rejects missing primaryReason', async () => {
    const { opportunity } = await createClosedOpportunity();
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: opportunity._id.toString(),
        outcome: 'won',
      }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Primary reason is required');
  });

  it('rejects lost outcome without competitor', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Lost');
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: opportunity._id.toString(),
        outcome: 'lost',
        primaryReason: 'Price',
      }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Competitor is required when outcome is lost');
  });

  it('rejects lost outcome with empty competitor string', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Lost');
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: opportunity._id.toString(),
        outcome: 'lost',
        primaryReason: 'Price',
        competitor: '  ',
      }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Competitor is required when outcome is lost');
  });

  it('allows won outcome without competitor', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Won');
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: opportunity._id.toString(),
        outcome: 'won',
        primaryReason: 'Great product',
      }),
    });
    const response = await createWinLoss(request);

    expect(response.status).toBe(201);
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest('http://localhost:3100/api/win-loss', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        opportunityId: fakeId,
        outcome: 'won',
        primaryReason: 'Good product',
      }),
    });
    const response = await createWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toContain('Opportunity not found');
  });
});

describe('GET /api/win-loss/:id', () => {
  it('returns a specific win/loss record', async () => {
    const { opportunity } = await createClosedOpportunity();
    const record = await WinLoss.create({
      ...validWinRecord,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/win-loss/${record._id}`);
    const response = await getWinLoss(request, createContext(record._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.record).toBeDefined();
    expect(data.record.outcome).toBe('won');
    expect(data.record.primaryReason).toBe('Superior product capabilities');
  });

  it('returns 404 for non-existent record', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/win-loss/${fakeId}`);
    const response = await getWinLoss(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Win/loss record not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/win-loss/invalid-id');
    const response = await getWinLoss(request, createContext('invalid-id'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid win/loss record ID');
  });
});

describe('PUT /api/win-loss/:id', () => {
  it('updates a win/loss record', async () => {
    const { opportunity } = await createClosedOpportunity();
    const record = await WinLoss.create({
      ...validWinRecord,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/win-loss/${record._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonsLearned: 'Updated lessons' }),
    });
    const response = await updateWinLoss(request, createContext(record._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.lessonsLearned).toBe('Updated lessons');
    // Unmodified fields preserved
    expect(data.outcome).toBe('won');
    expect(data.primaryReason).toBe('Superior product capabilities');
  });

  it('preserves unmodified fields on partial update', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Lost');
    const record = await WinLoss.create({
      ...validLossRecord,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/win-loss/${record._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ primaryReason: 'Different reason' }),
    });
    const response = await updateWinLoss(request, createContext(record._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.primaryReason).toBe('Different reason');
    expect(data.competitor).toBe('CompetitorX');
    expect(data.meddpiccGapsAtLoss).toEqual(['Champion', 'Economic Buyer']);
  });

  it('returns 404 for non-existent record', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/win-loss/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonsLearned: 'Something' }),
    });
    const response = await updateWinLoss(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Win/loss record not found');
  });

  it('rejects invalid outcome on update', async () => {
    const { opportunity } = await createClosedOpportunity();
    const record = await WinLoss.create({
      ...validWinRecord,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/win-loss/${record._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ outcome: 'draw' }),
    });
    const response = await updateWinLoss(request, createContext(record._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });
});

describe('DELETE /api/win-loss/:id', () => {
  it('deletes a win/loss record', async () => {
    const { opportunity } = await createClosedOpportunity();
    const record = await WinLoss.create({
      ...validWinRecord,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/win-loss/${record._id}`, {
      method: 'DELETE',
    });
    const response = await deleteWinLoss(request, createContext(record._id.toString()));

    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await WinLoss.findById(record._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent record', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/win-loss/${fakeId}`, {
      method: 'DELETE',
    });
    const response = await deleteWinLoss(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Win/loss record not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/win-loss/not-valid', {
      method: 'DELETE',
    });
    const response = await deleteWinLoss(request, createContext('not-valid'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid win/loss record ID');
  });
});

describe('GET /api/win-loss?analytics=true', () => {
  it('returns analytics data', async () => {
    const { opportunity } = await createClosedOpportunity('Closed Won');
    const { opportunity: opportunity2 } = await createClosedOpportunity('Closed Lost');
    const { opportunity: opportunity3 } = await createClosedOpportunity('Closed Lost');

    await WinLoss.create({ ...validWinRecord, opportunityId: opportunity._id, competitor: 'CompetitorX' });
    await WinLoss.create({ ...validLossRecord, opportunityId: opportunity2._id, competitor: 'CompetitorX' });
    await WinLoss.create({
      ...validLossRecord,
      opportunityId: opportunity3._id,
      competitor: 'CompetitorY',
      meddpiccGapsAtLoss: ['Champion', 'Decision Criteria'],
    });

    const request = createRequest('http://localhost:3100/api/win-loss?analytics=true');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.analytics).toBeDefined();
    expect(data.analytics.totalWon).toBe(1);
    expect(data.analytics.totalLost).toBe(2);
    expect(data.analytics.overallWinRate).toBe(33);

    // Win rate by competitor
    expect(data.analytics.winRateByCompetitor).toBeDefined();
    const compX = data.analytics.winRateByCompetitor.find(
      (c: { competitor: string }) => c.competitor === 'CompetitorX'
    );
    expect(compX).toBeDefined();
    expect(compX.won).toBe(1);
    expect(compX.lost).toBe(1);
    expect(compX.winRate).toBe(50);

    // Loss reasons
    expect(data.analytics.lossReasons).toBeDefined();
    expect(data.analytics.lossReasons.length).toBeGreaterThan(0);

    // Gap patterns
    expect(data.analytics.gapPatterns).toBeDefined();
    expect(data.analytics.gapPatterns.length).toBeGreaterThan(0);
    const championGap = data.analytics.gapPatterns.find(
      (g: { gap: string }) => g.gap === 'Champion'
    );
    expect(championGap).toBeDefined();
    expect(championGap.count).toBe(2); // appears in both loss records
  });

  it('returns empty analytics when no records exist', async () => {
    const request = createRequest('http://localhost:3100/api/win-loss?analytics=true');
    const response = await listWinLoss(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.analytics.overallWinRate).toBe(0);
    expect(data.analytics.totalWon).toBe(0);
    expect(data.analytics.totalLost).toBe(0);
    expect(data.analytics.winRateByCompetitor).toEqual([]);
    expect(data.analytics.lossReasons).toEqual([]);
    expect(data.analytics.gapPatterns).toEqual([]);
  });
});
