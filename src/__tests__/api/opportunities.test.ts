import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import Account from '@/lib/models/Account';
import Opportunity from '@/lib/models/Opportunity';
import Contact from '@/lib/models/Contact';

// Import route handlers
import { GET as listOpportunities, POST as createOpportunity } from '@/app/api/opportunities/route';
import {
  GET as getOpportunity,
  PUT as updateOpportunity,
  DELETE as deleteOpportunity,
} from '@/app/api/opportunities/[id]/route';
import { PUT as updateStage } from '@/app/api/opportunities/[id]/stage/route';
import { PUT as updateMeddpicc } from '@/app/api/opportunities/[id]/meddpicc/route';
import { PUT as updateCotm } from '@/app/api/opportunities/[id]/cotm/route';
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

// Helpers
function createRequest(url: string, options?: { method?: string; headers?: Record<string, string>; body?: string }): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3100'), options);
}

function createContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

// Shared test data
const validAccount = {
  name: 'Acme Corp',
  industry: 'Technology',
  segment: 'Enterprise',
  icpTier: 'Tier 1',
  employeeCount: 500,
  arr: 1000000,
};

async function createTestAccount(overrides: Record<string, unknown> = {}) {
  return Account.create({ ...validAccount, ...overrides });
}

async function createTestOpportunity(accountId: mongoose.Types.ObjectId, overrides: Record<string, unknown> = {}) {
  const defaults = {
    name: 'Big Deal',
    accountId,
    amount: 500000,
    closeDate: new Date('2026-12-31'),
    owner: 'Jane Sales',
    stage: 'Prospect',
    probability: 5,
  };
  return Opportunity.create({ ...defaults, ...overrides });
}

// ============================================================================
// GET /api/opportunities
// ============================================================================

describe('GET /api/opportunities', () => {
  it('returns empty paginated list when no opportunities exist', async () => {
    const request = createRequest('http://localhost:3100/api/opportunities');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toEqual([]);
    expect(data.total).toBe(0);
    expect(data.page).toBe(1);
    expect(data.limit).toBe(10);
  });

  it('returns paginated list with total count', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Deal A' });
    await createTestOpportunity(account._id, { name: 'Deal B' });
    await createTestOpportunity(account._id, { name: 'Deal C' });

    const request = createRequest('http://localhost:3100/api/opportunities');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(3);
    expect(data.total).toBe(3);
    expect(data.page).toBe(1);
  });

  it('searches by opportunity name (case-insensitive)', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Enterprise Deal' });
    await createTestOpportunity(account._id, { name: 'SMB Deal' });
    await createTestOpportunity(account._id, { name: 'ENTERPRISE Upgrade' });

    const request = createRequest('http://localhost:3100/api/opportunities?search=enterprise');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('searches by account name', async () => {
    const acme = await createTestAccount({ name: 'Acme Corp' });
    const beta = await createTestAccount({ name: 'Beta Inc' });
    await createTestOpportunity(acme._id, { name: 'Deal 1' });
    await createTestOpportunity(beta._id, { name: 'Deal 2' });

    const request = createRequest('http://localhost:3100/api/opportunities?search=beta');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Deal 2');
  });

  it('filters by stage', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Prospect Deal', stage: 'Prospect', probability: 5 });
    await createTestOpportunity(account._id, { name: 'Discovery Deal', stage: 'Discovery', probability: 15 });
    await createTestOpportunity(account._id, { name: 'Scoping Deal', stage: 'Scoping', probability: 30 });

    const request = createRequest('http://localhost:3100/api/opportunities?stage=Discovery');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Discovery Deal');
  });

  it('filters by forecastCategory', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Commit Deal', forecastCategory: 'Commit' });
    await createTestOpportunity(account._id, { name: 'Pipeline Deal', forecastCategory: 'Pipeline' });

    const request = createRequest('http://localhost:3100/api/opportunities?forecastCategory=Commit');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Commit Deal');
  });

  it('filters by owner', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Deal A', owner: 'Jane Sales' });
    await createTestOpportunity(account._id, { name: 'Deal B', owner: 'John Sales' });

    const request = createRequest('http://localhost:3100/api/opportunities?owner=Jane');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Deal A');
  });

  it('filters by amount range', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Small', amount: 10000 });
    await createTestOpportunity(account._id, { name: 'Medium', amount: 100000 });
    await createTestOpportunity(account._id, { name: 'Large', amount: 500000 });

    const request = createRequest('http://localhost:3100/api/opportunities?amountMin=50000&amountMax=200000');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Medium');
  });

  it('filters by close date range', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Q1', closeDate: new Date('2026-03-15') });
    await createTestOpportunity(account._id, { name: 'Q2', closeDate: new Date('2026-06-15') });
    await createTestOpportunity(account._id, { name: 'Q3', closeDate: new Date('2026-09-15') });

    const request = createRequest('http://localhost:3100/api/opportunities?closeDateMin=2026-04-01&closeDateMax=2026-07-31');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Q2');
  });

  it('sorts by amount descending', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Low', amount: 10000 });
    await createTestOpportunity(account._id, { name: 'High', amount: 500000 });
    await createTestOpportunity(account._id, { name: 'Mid', amount: 100000 });

    const request = createRequest('http://localhost:3100/api/opportunities?sortBy=amount&sortOrder=desc');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities[0].name).toBe('High');
    expect(data.opportunities[1].name).toBe('Mid');
    expect(data.opportunities[2].name).toBe('Low');
  });

  it('sorts by closeDate ascending', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Late', closeDate: new Date('2027-12-31') });
    await createTestOpportunity(account._id, { name: 'Early', closeDate: new Date('2026-01-15') });
    await createTestOpportunity(account._id, { name: 'Mid', closeDate: new Date('2026-06-15') });

    const request = createRequest('http://localhost:3100/api/opportunities?sortBy=closeDate&sortOrder=asc');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities[0].name).toBe('Early');
    expect(data.opportunities[1].name).toBe('Mid');
    expect(data.opportunities[2].name).toBe('Late');
  });

  it('paginates correctly', async () => {
    const account = await createTestAccount();
    for (let i = 0; i < 15; i++) {
      await createTestOpportunity(account._id, { name: `Deal ${String(i + 1).padStart(2, '0')}` });
    }

    const request1 = createRequest('http://localhost:3100/api/opportunities?page=1&limit=5');
    const response1 = await listOpportunities(request1);
    const data1 = await response1.json();

    expect(data1.opportunities).toHaveLength(5);
    expect(data1.total).toBe(15);
    expect(data1.totalPages).toBe(3);

    const request2 = createRequest('http://localhost:3100/api/opportunities?page=3&limit=5');
    const response2 = await listOpportunities(request2);
    const data2 = await response2.json();

    expect(data2.opportunities).toHaveLength(5);
    expect(data2.page).toBe(3);
  });

  it('handles regex metacharacters in search', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Deal (Phase 1)' });
    await createTestOpportunity(account._id, { name: 'Deal Phase 1' });

    const request = createRequest('http://localhost:3100/api/opportunities?search=(Phase');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Deal (Phase 1)');
  });

  it('sorts by stage in canonical pipeline order (not lexicographic)', async () => {
    const account = await createTestAccount();
    await createTestOpportunity(account._id, { name: 'Negotiation Deal', stage: 'Negotiation', probability: 90 });
    await createTestOpportunity(account._id, { name: 'Business Case Deal', stage: 'Business Case', probability: 70 });
    await createTestOpportunity(account._id, { name: 'Prospect Deal', stage: 'Prospect', probability: 5 });
    await createTestOpportunity(account._id, { name: 'Discovery Deal', stage: 'Discovery', probability: 15 });

    const request = createRequest('http://localhost:3100/api/opportunities?sortBy=stage&sortOrder=asc');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities).toHaveLength(4);
    // Pipeline order: Prospect(0) < Discovery(1) < Business Case(4) < Negotiation(5)
    expect(data.opportunities[0].name).toBe('Prospect Deal');
    expect(data.opportunities[1].name).toBe('Discovery Deal');
    expect(data.opportunities[2].name).toBe('Business Case Deal');
    expect(data.opportunities[3].name).toBe('Negotiation Deal');
  });

  it('populates account name', async () => {
    const account = await createTestAccount({ name: 'Test Account' });
    await createTestOpportunity(account._id, { name: 'Test Deal' });

    const request = createRequest('http://localhost:3100/api/opportunities');
    const response = await listOpportunities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunities[0].accountId.name).toBe('Test Account');
  });
});

// ============================================================================
// POST /api/opportunities
// ============================================================================

describe('POST /api/opportunities', () => {
  it('creates opportunity with valid data and returns 201', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'New Deal',
        accountId: account._id.toString(),
        amount: 250000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
        stage: 'Prospect',
      }),
    });

    const response = await createOpportunity(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.name).toBe('New Deal');
    expect(data.amount).toBe(250000);
    expect(data.stage).toBe('Prospect');
    expect(data.probability).toBe(5);
    expect(data._id).toBeDefined();
    // Stage history should be initialized
    expect(data.stageHistory).toHaveLength(1);
    expect(data.stageHistory[0].fromStage).toBe('Prospect');
    expect(data.stageHistory[0].toStage).toBe('Prospect');
  });

  it('sets probability based on initial stage', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Discovery Deal',
        accountId: account._id.toString(),
        amount: 100000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
        stage: 'Discovery',
      }),
    });

    const response = await createOpportunity(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.probability).toBe(15);
  });

  it('returns 400 when name is missing', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountId: account._id.toString(),
        amount: 100000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Name is required');
  });

  it('returns 400 when accountId is missing', async () => {
    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        amount: 100000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Account ID is required');
  });

  it('returns 400 when accountId references non-existent account', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: fakeId,
        amount: 100000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Account not found');
  });

  it('returns 400 when amount is missing', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: account._id.toString(),
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Amount is required');
  });

  it('returns 400 for negative amount', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: account._id.toString(),
        amount: -5000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Amount must be a positive number');
  });

  it('returns 400 when closeDate is missing', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: account._id.toString(),
        amount: 100000,
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Close date is required');
  });

  it('returns 400 when owner is missing', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: account._id.toString(),
        amount: 100000,
        closeDate: '2026-12-31',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Owner is required');
  });

  it('returns 400 for invalid stage', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: account._id.toString(),
        amount: 100000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
        stage: 'InvalidStage',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Invalid stage');
  });

  it('creates opportunity with all optional fields', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Full Deal',
        accountId: account._id.toString(),
        amount: 250000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
        stage: 'Scoping',
        forecastCategory: 'Best Case',
        description: 'A big deal',
        source: 'Referral',
        nextStep: 'Demo scheduled',
      }),
    });

    const response = await createOpportunity(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.forecastCategory).toBe('Best Case');
    expect(data.description).toBe('A big deal');
    expect(data.source).toBe('Referral');
    expect(data.nextStep).toBe('Demo scheduled');
    expect(data.probability).toBe(30);
  });

  it('allows $0 amount', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Free Deal',
        accountId: account._id.toString(),
        amount: 0,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
        stage: 'Prospect',
      }),
    });

    const response = await createOpportunity(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.amount).toBe(0);
  });

  it('returns 400 when stage is missing', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/opportunities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Deal',
        accountId: account._id.toString(),
        amount: 100000,
        closeDate: '2026-12-31',
        owner: 'Jane Sales',
      }),
    });

    const response = await createOpportunity(request);
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Stage is required');
  });
});

// ============================================================================
// GET /api/opportunities/:id
// ============================================================================

describe('GET /api/opportunities/:id', () => {
  it('returns opportunity with populated account and contacts', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);
    await Contact.create({
      name: 'John Doe',
      email: 'john@acme.com',
      role: 'Decision Maker',
      accountId: account._id,
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`);
    const response = await getOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunity.name).toBe('Big Deal');
    expect(data.opportunity.accountId.name).toBe('Acme Corp');
    expect(data.contacts).toHaveLength(1);
    expect(data.contacts[0].name).toBe('John Doe');
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/opportunities/${fakeId}`);
    const response = await getOpportunity(request, createContext(fakeId));

    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/opportunities/invalid-id');
    const response = await getOpportunity(request, createContext('invalid-id'));

    expect(response.status).toBe(400);
  });
});

// ============================================================================
// PUT /api/opportunities/:id
// ============================================================================

describe('PUT /api/opportunities/:id', () => {
  it('updates opportunity and returns 200', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Deal', amount: 750000 }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('Updated Deal');
    expect(data.amount).toBe(750000);
    // Other fields unchanged
    expect(data.owner).toBe('Jane Sales');
  });

  it('ignores stage field in update body', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, { stage: 'Prospect', probability: 5 });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Deal', stage: 'Closed Won' }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('Updated Deal');
    // Stage should NOT have changed — it's stripped from the update body
    expect(data.stage).toBe('Prospect');
  });

  it('returns 400 when name is set to empty', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '' }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
  });

  it('returns 400 for negative amount', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: -100 }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/opportunities/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ghost' }),
    });

    const response = await updateOpportunity(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('enforces forecastCategory=Commit for Closed Won opportunities regardless of client input', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Closed Won',
      probability: 100,
      forecastCategory: 'Commit',
    });

    // Client tries to set forecastCategory to 'Pipeline'
    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Won Deal', forecastCategory: 'Pipeline' }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('Updated Won Deal');
    // forecastCategory must be overridden to 'Commit'
    expect(data.forecastCategory).toBe('Commit');
  });

  it('enforces forecastCategory=Omitted for Closed Lost opportunities regardless of client input', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Closed Lost',
      probability: 0,
      forecastCategory: 'Omitted',
      lossReason: 'Lost to competitor',
    });

    // Client tries to set forecastCategory to 'Best Case'
    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Lost Deal', forecastCategory: 'Best Case' }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('Updated Lost Deal');
    // forecastCategory must be overridden to 'Omitted'
    expect(data.forecastCategory).toBe('Omitted');
  });

  it('allows forecastCategory changes for open (non-closed) opportunities', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Discovery',
      probability: 15,
      forecastCategory: 'Pipeline',
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ forecastCategory: 'Best Case' }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    // Open deal — forecastCategory should be respected
    expect(data.forecastCategory).toBe('Best Case');
  });

  it('sets forecastCategory=Commit on Closed Won even when client omits forecastCategory', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Closed Won',
      probability: 100,
      forecastCategory: 'Commit',
    });

    // Client updates name but sends no forecastCategory
    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Renamed Won Deal' }),
    });

    const response = await updateOpportunity(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.forecastCategory).toBe('Commit');
  });
});

// ============================================================================
// DELETE /api/opportunities/:id
// ============================================================================

describe('DELETE /api/opportunities/:id', () => {
  it('deletes opportunity and returns 204', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}`, {
      method: 'DELETE',
    });

    const response = await deleteOpportunity(request, createContext(opp._id.toString()));
    expect(response.status).toBe(204);

    const found = await Opportunity.findById(opp._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/opportunities/${fakeId}`, {
      method: 'DELETE',
    });

    const response = await deleteOpportunity(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/opportunities/invalid-id', {
      method: 'DELETE',
    });

    const response = await deleteOpportunity(request, createContext('invalid-id'));
    expect(response.status).toBe(400);
  });
});

// ============================================================================
// PUT /api/opportunities/:id/stage
// ============================================================================

describe('PUT /api/opportunities/:id/stage', () => {
  it('advances stage from Prospect to Discovery', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Prospect',
      probability: 5,
      description: 'Has a description', // meets Prospect exit criteria
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Discovery', changedBy: 'Jane Sales' }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.stage).toBe('Discovery');
    expect(data.probability).toBe(15);
    // Stage history should have a new entry
    expect(data.stageHistory.length).toBeGreaterThanOrEqual(1);
    const lastEntry = data.stageHistory[data.stageHistory.length - 1];
    expect(lastEntry.fromStage).toBe('Prospect');
    expect(lastEntry.toStage).toBe('Discovery');
    expect(lastEntry.changedBy).toBe('Jane Sales');
  });

  it('updates probability correctly through all stages', async () => {
    const account = await createTestAccount();

    // Create with Prospect and satisfy all exit criteria for each stage
    const opp = await createTestOpportunity(account._id, {
      stage: 'Prospect',
      probability: 5,
      description: 'Has description', // Prospect exit criteria
      meddpicc: {
        implicatePain: { score: 3 }, // Discovery exit criteria
        decisionCriteria: { score: 2 }, // Scoping exit criteria
        metrics: { score: 2 }, // Technical Validation exit criteria
        economicBuyer: { score: 2 }, // Business Case exit criteria
        paperProcess: { score: 2 }, // Negotiation exit criteria
      },
    });

    const stages = [
      { stage: 'Discovery', expectedProb: 15 },
      { stage: 'Scoping', expectedProb: 30 },
      { stage: 'Technical Validation', expectedProb: 50 },
      { stage: 'Business Case', expectedProb: 70 },
      { stage: 'Negotiation', expectedProb: 90 },
      { stage: 'Closed Won', expectedProb: 100 },
    ];

    for (const { stage, expectedProb } of stages) {
      const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage, changedBy: 'Jane Sales' }),
      });

      const response = await updateStage(request, createContext(opp._id.toString()));
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.stage).toBe(stage);
      expect(data.probability).toBe(expectedProb);
    }
  });

  it('allows moving backward (e.g., Scoping to Discovery)', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Scoping',
      probability: 30,
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Discovery', changedBy: 'Jane Sales' }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.stage).toBe('Discovery');
    expect(data.probability).toBe(15);
  });

  it('requires lossReason when moving to Closed Lost', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Negotiation',
      probability: 90,
    });

    // Without lossReason — moving backward to Closed Lost, no exit criteria needed
    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Closed Lost' }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Loss reason is required');
  });

  it('accepts lossReason and sets probability to 0 for Closed Lost', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Negotiation',
      probability: 90,
      meddpicc: {
        paperProcess: { score: 2 }, // Negotiation exit criteria
      },
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stage: 'Closed Lost',
        lossReason: 'Lost to competitor',
        changedBy: 'Jane Sales',
      }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.stage).toBe('Closed Lost');
    expect(data.probability).toBe(0);
    expect(data.lossReason).toBe('Lost to competitor');
  });

  it('returns 400 when already at the requested stage', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Discovery',
      probability: 15,
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Discovery' }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('already at this stage');
  });

  it('returns 400 for invalid stage', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'InvalidStage' }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
  });

  it('returns 400 when stage is not provided', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/opportunities/${fakeId}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Discovery' }),
    });

    const response = await updateStage(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('blocks stage advancement when exit criteria are not met', async () => {
    const account = await createTestAccount();
    // Prospect exit criteria: must have description
    const opp = await createTestOpportunity(account._id, {
      stage: 'Prospect',
      probability: 5,
      description: '', // empty description — fails exit criteria
    });

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Discovery', changedBy: 'Jane Sales' }),
    });

    const response = await updateStage(request, createContext(opp._id.toString()));
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('Exit criteria not met');
    expect(data.unmetCriteria).toBeDefined();
    expect(data.unmetCriteria.length).toBeGreaterThan(0);
  });

  it('records complete stage history', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id, {
      stage: 'Prospect',
      probability: 5,
      description: 'Has description', // Prospect exit criteria
      meddpicc: {
        implicatePain: { score: 3 }, // Discovery exit criteria
        decisionCriteria: { score: 2 }, // Scoping exit criteria
      },
    });

    // Move Prospect → Discovery
    await updateStage(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'Discovery', changedBy: 'Jane' }),
      }),
      createContext(opp._id.toString())
    );

    // Move Discovery → Scoping
    await updateStage(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'Scoping', changedBy: 'Jane' }),
      }),
      createContext(opp._id.toString())
    );

    // Move Scoping → Discovery (backward — no exit criteria needed)
    const response = await updateStage(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/stage`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'Discovery', changedBy: 'Jane' }),
      }),
      createContext(opp._id.toString())
    );

    const data = await response.json();
    expect(data.stageHistory).toHaveLength(3);
    expect(data.stageHistory[0].fromStage).toBe('Prospect');
    expect(data.stageHistory[0].toStage).toBe('Discovery');
    expect(data.stageHistory[1].fromStage).toBe('Discovery');
    expect(data.stageHistory[1].toStage).toBe('Scoping');
    expect(data.stageHistory[2].fromStage).toBe('Scoping');
    expect(data.stageHistory[2].toStage).toBe('Discovery');
  });
});

// ============================================================================
// PUT /api/opportunities/:id/meddpicc
// ============================================================================

describe('PUT /api/opportunities/:id/meddpicc', () => {
  it('updates MEDDPICC metrics', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/meddpicc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        metrics: { whatMeasured: 'Revenue growth', currentValue: '20%', targetValue: '30%', score: 3 },
      }),
    });

    const response = await updateMeddpicc(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meddpicc.metrics.whatMeasured).toBe('Revenue growth');
    expect(data.meddpicc.metrics.currentValue).toBe('20%');
    expect(data.meddpicc.metrics.targetValue).toBe('30%');
    expect(data.meddpicc.metrics.score).toBe(3);
  });

  it('updates MEDDPICC economicBuyer', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/meddpicc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        economicBuyer: { name: 'CEO', title: 'Chief Executive', accessLevel: 'Direct', score: 3 },
      }),
    });

    const response = await updateMeddpicc(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meddpicc.economicBuyer.name).toBe('CEO');
    expect(data.meddpicc.economicBuyer.accessLevel).toBe('Direct');
    expect(data.meddpicc.economicBuyer.score).toBe(3);
  });

  it('updates multiple MEDDPICC components at once', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/meddpicc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        champion: { name: 'VP Sales', title: 'VP', strength: 'Strong', score: 3 },
        competition: { competitors: [{ name: 'CompetitorA', position: 'Ahead' }, { name: 'CompetitorB', position: 'Even' }], score: 2 },
      }),
    });

    const response = await updateMeddpicc(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meddpicc.champion.name).toBe('VP Sales');
    expect(data.meddpicc.champion.score).toBe(3);
    expect(data.meddpicc.competition.competitors).toEqual([{ name: 'CompetitorA', position: 'Ahead' }, { name: 'CompetitorB', position: 'Even' }]);
    expect(data.meddpicc.competition.score).toBe(2);
  });

  it('preserves existing MEDDPICC data when updating one component', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    // First update metrics
    await updateMeddpicc(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/meddpicc`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metrics: { whatMeasured: 'Revenue', score: 2 },
        }),
      }),
      createContext(opp._id.toString())
    );

    // Then update champion
    const response = await updateMeddpicc(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/meddpicc`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          champion: { name: 'VP', score: 3 },
        }),
      }),
      createContext(opp._id.toString())
    );

    const data = await response.json();

    expect(response.status).toBe(200);
    // Metrics should still be preserved
    expect(data.meddpicc.metrics.whatMeasured).toBe('Revenue');
    expect(data.meddpicc.metrics.score).toBe(2);
    // Champion should be updated
    expect(data.meddpicc.champion.name).toBe('VP');
    expect(data.meddpicc.champion.score).toBe(3);
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/opportunities/${fakeId}/meddpicc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metrics: { score: 5 } }),
    });

    const response = await updateMeddpicc(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/opportunities/invalid-id/meddpicc', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metrics: { score: 5 } }),
    });

    const response = await updateMeddpicc(request, createContext('invalid-id'));
    expect(response.status).toBe(400);
  });
});

// ============================================================================
// PUT /api/opportunities/:id/cotm
// ============================================================================

describe('PUT /api/opportunities/:id/cotm', () => {
  it('adds capabilities via add operation', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        capabilities: [
          { operation: 'add', item: { capability: 'AI Integration', differentiationLevel: 'Unique' } },
          { operation: 'add', item: { capability: 'Dashboard', differentiationLevel: 'Parity' } },
        ],
      }),
    });

    const response = await updateCotm(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.cotm.capabilities).toHaveLength(2);
    expect(data.cotm.capabilities[0].capability).toBe('AI Integration');
    expect(data.cotm.capabilities[0].differentiationLevel).toBe('Unique');
    expect(data.cotm.capabilities[1].capability).toBe('Dashboard');
  });

  it('edits a capability by index', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    // First add
    await updateCotm(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capabilities: [
            { operation: 'add', item: { capability: 'Feature A', differentiationLevel: 'Parity' } },
          ],
        }),
      }),
      createContext(opp._id.toString())
    );

    // Then edit
    const response = await updateCotm(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capabilities: [
            { operation: 'edit', index: 0, item: { capability: 'Feature A Updated', differentiationLevel: 'Advantage' } },
          ],
        }),
      }),
      createContext(opp._id.toString())
    );

    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.cotm.capabilities[0].capability).toBe('Feature A Updated');
    expect(data.cotm.capabilities[0].differentiationLevel).toBe('Advantage');
  });

  it('removes a capability by index', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    // Add two capabilities
    await updateCotm(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capabilities: [
            { operation: 'add', item: { capability: 'First', differentiationLevel: 'Unique' } },
            { operation: 'add', item: { capability: 'Second', differentiationLevel: 'Parity' } },
          ],
        }),
      }),
      createContext(opp._id.toString())
    );

    // Remove first
    const response = await updateCotm(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          capabilities: [
            { operation: 'remove', index: 0 },
          ],
        }),
      }),
      createContext(opp._id.toString())
    );

    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.cotm.capabilities).toHaveLength(1);
    expect(data.cotm.capabilities[0].capability).toBe('Second');
  });

  it('adds PBOs', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pbos: [
          { operation: 'add', item: { outcome: 'Increase revenue', metric: 'Revenue', targetValue: '$1M', timeframe: 'Q4' } },
        ],
      }),
    });

    const response = await updateCotm(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.cotm.pbos).toHaveLength(1);
    expect(data.cotm.pbos[0].outcome).toBe('Increase revenue');
  });

  it('adds NCs', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ncs: [
          { operation: 'add', item: { consequence: 'Customer churn', impactArea: 'Revenue', estimatedCost: '$500K' } },
        ],
      }),
    });

    const response = await updateCotm(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.cotm.ncs).toHaveLength(1);
    expect(data.cotm.ncs[0].consequence).toBe('Customer churn');
  });

  it('updates beforeScenario and afterScenario', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        beforeScenario: 'Manual processes, high error rate',
        afterScenario: 'Automated workflows, 95% accuracy',
      }),
    });

    const response = await updateCotm(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.cotm.beforeScenario).toBe('Manual processes, high error rate');
    expect(data.cotm.afterScenario).toBe('Automated workflows, 95% accuracy');
  });

  it('adds and reorders discovery questions', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    // Add questions
    await updateCotm(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          discoveryQuestions: [
            { operation: 'add', item: 'What is your biggest challenge?' },
            { operation: 'add', item: 'How do you measure success?' },
            { operation: 'add', item: 'Who makes the final decision?' },
          ],
        }),
      }),
      createContext(opp._id.toString())
    );

    // Set new order
    const response = await updateCotm(
      createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          discoveryQuestions: [
            { operation: 'set', items: [
              'Who makes the final decision?',
              'What is your biggest challenge?',
              'How do you measure success?',
            ]},
          ],
        }),
      }),
      createContext(opp._id.toString())
    );

    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.cotm.discoveryQuestions).toEqual([
      'Who makes the final decision?',
      'What is your biggest challenge?',
      'How do you measure success?',
    ]);
  });

  it('adds metrics with before/after values', async () => {
    const account = await createTestAccount();
    const opp = await createTestOpportunity(account._id);

    const request = createRequest(`http://localhost:3100/api/opportunities/${opp._id}/cotm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        metrics: [
          { operation: 'add', item: { metric: 'Processing Time', beforeValue: '2 hours', afterValue: '5 minutes' } },
        ],
      }),
    });

    const response = await updateCotm(request, createContext(opp._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.cotm.metrics).toHaveLength(1);
    expect(data.cotm.metrics[0].metric).toBe('Processing Time');
    expect(data.cotm.metrics[0].beforeValue).toBe('2 hours');
    expect(data.cotm.metrics[0].afterValue).toBe('5 minutes');
  });

  it('returns 404 for non-existent opportunity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/opportunities/${fakeId}/cotm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        beforeScenario: 'test',
      }),
    });

    const response = await updateCotm(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/opportunities/invalid-id/cotm', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ beforeScenario: 'test' }),
    });

    const response = await updateCotm(request, createContext('invalid-id'));
    expect(response.status).toBe(400);
  });
});
