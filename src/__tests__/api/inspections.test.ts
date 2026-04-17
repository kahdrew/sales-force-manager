import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import DealInspection from '@/lib/models/DealInspection';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';

// Import route handlers (after mock is set up)
import { GET as listInspections, POST as createInspection } from '@/app/api/inspections/route';
import {
  GET as getInspection,
  PUT as updateInspection,
  DELETE as deleteInspection,
} from '@/app/api/inspections/[id]/route';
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

// Helper to create test opportunity
async function createTestOpportunity() {
  const account = await Account.create({
    name: 'Test Account',
    industry: 'Technology',
    segment: 'Enterprise',
    icpTier: 'Tier 1',
  });
  const opportunity = await Opportunity.create({
    name: 'Test Deal',
    accountId: account._id,
    amount: 100000,
    closeDate: new Date('2025-12-31'),
    owner: 'Jane Sales',
    stage: 'Discovery',
    probability: 15,
  });
  return { account, opportunity };
}

const validInspection = {
  inspectionDate: new Date('2025-06-15').toISOString(),
  inspector: 'John Manager',
  riskLevel: 'medium',
  riskFactors: 'Champion is leaving the company',
  coachingNotes: 'Need to multi-thread more contacts',
  meddpiccGaps: {
    hasIdentifiedPain: true,
    painQuantified: false,
    championConfirmed: true,
    economicBuyerEngaged: false,
    decisionCriteriaSet: true,
    decisionProcessMapped: false,
    paperProcessUnderstood: false,
    competitionIdentified: true,
    nextStepsConfirmed: true,
    mutualActionPlanActive: false,
  },
  cotmAlignment: {
    pboArticulated: true,
    ncArticulated: false,
    beforeAfterDocumented: false,
    requiredCapabilitiesMapped: true,
  },
  actionItems: [
    { action: 'Schedule meeting with EB', owner: 'Jane Sales', dueDate: '2025-06-20' },
    { action: 'Update pricing proposal', owner: 'John Manager', dueDate: '2025-06-22' },
  ],
};

describe('GET /api/inspections', () => {
  it('returns empty list when no inspections exist', async () => {
    const request = createRequest('http://localhost:3100/api/inspections');
    const response = await listInspections(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.inspections).toEqual([]);
    expect(data.total).toBe(0);
  });

  it('returns list of inspections', async () => {
    const { opportunity } = await createTestOpportunity();
    await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const request = createRequest('http://localhost:3100/api/inspections');
    const response = await listInspections(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.inspections).toHaveLength(1);
    expect(data.total).toBe(1);
    expect(data.inspections[0].inspector).toBe('John Manager');
    expect(data.inspections[0].riskLevel).toBe('medium');
  });

  it('filters by opportunityId', async () => {
    const { opportunity } = await createTestOpportunity();
    const { opportunity: opportunity2 } = await createTestOpportunity();

    await DealInspection.create({ ...validInspection, opportunityId: opportunity._id });
    await DealInspection.create({ ...validInspection, opportunityId: opportunity2._id, inspector: 'Other' });

    const request = createRequest(
      `http://localhost:3100/api/inspections?opportunityId=${opportunity._id.toString()}`
    );
    const response = await listInspections(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.inspections).toHaveLength(1);
    expect(data.inspections[0].inspector).toBe('John Manager');
  });

  it('filters by riskLevel', async () => {
    const { opportunity } = await createTestOpportunity();
    await DealInspection.create({ ...validInspection, opportunityId: opportunity._id, riskLevel: 'high' });
    await DealInspection.create({ ...validInspection, opportunityId: opportunity._id, riskLevel: 'low' });

    const request = createRequest('http://localhost:3100/api/inspections?riskLevel=high');
    const response = await listInspections(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.inspections).toHaveLength(1);
    expect(data.inspections[0].riskLevel).toBe('high');
  });

  it('sorts by inspectionDate descending by default', async () => {
    const { opportunity } = await createTestOpportunity();
    await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
      inspectionDate: new Date('2025-06-10'),
      inspector: 'First',
    });
    await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
      inspectionDate: new Date('2025-06-20'),
      inspector: 'Second',
    });

    const request = createRequest('http://localhost:3100/api/inspections');
    const response = await listInspections(request);
    const data = await response.json();

    expect(data.inspections[0].inspector).toBe('Second');
    expect(data.inspections[1].inspector).toBe('First');
  });
});

describe('POST /api/inspections', () => {
  it('creates an inspection with valid data', async () => {
    const { opportunity } = await createTestOpportunity();
    const body = { ...validInspection, opportunityId: opportunity._id.toString() };

    const request = createRequest('http://localhost:3100/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createInspection(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data._id).toBeDefined();
    expect(data.inspector).toBe('John Manager');
    expect(data.riskLevel).toBe('medium');
    expect(data.actionItems).toHaveLength(2);
    expect(data.meddpiccGaps.hasIdentifiedPain).toBe(true);
    expect(data.cotmAlignment.pboArticulated).toBe(true);
  });

  it('rejects missing required fields', async () => {
    const request = createRequest('http://localhost:3100/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const response = await createInspection(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('rejects missing inspectionDate', async () => {
    const { opportunity } = await createTestOpportunity();
    const body = {
      opportunityId: opportunity._id.toString(),
      inspector: 'John',
      riskLevel: 'low',
    };

    const request = createRequest('http://localhost:3100/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createInspection(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Inspection date is required');
  });

  it('rejects missing inspector', async () => {
    const { opportunity } = await createTestOpportunity();
    const body = {
      opportunityId: opportunity._id.toString(),
      inspectionDate: new Date().toISOString(),
      riskLevel: 'low',
    };

    const request = createRequest('http://localhost:3100/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createInspection(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Inspector name is required');
  });

  it('rejects missing riskLevel', async () => {
    const { opportunity } = await createTestOpportunity();
    const body = {
      opportunityId: opportunity._id.toString(),
      inspectionDate: new Date().toISOString(),
      inspector: 'John',
    };

    const request = createRequest('http://localhost:3100/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createInspection(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Risk level is required');
  });

  it('rejects invalid riskLevel', async () => {
    const { opportunity } = await createTestOpportunity();
    const body = {
      opportunityId: opportunity._id.toString(),
      inspectionDate: new Date().toISOString(),
      inspector: 'John',
      riskLevel: 'critical',
    };

    const request = createRequest('http://localhost:3100/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createInspection(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });
});

describe('GET /api/inspections/:id', () => {
  it('returns a specific inspection', async () => {
    const { opportunity } = await createTestOpportunity();
    const inspection = await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/inspections/${inspection._id}`);
    const response = await getInspection(request, createContext(inspection._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.inspection).toBeDefined();
    expect(data.inspection.inspector).toBe('John Manager');
    expect(data.inspection.riskLevel).toBe('medium');
  });

  it('returns 404 for non-existent inspection', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/inspections/${fakeId}`);
    const response = await getInspection(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Inspection not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/inspections/invalid-id');
    const response = await getInspection(request, createContext('invalid-id'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid inspection ID');
  });
});

describe('PUT /api/inspections/:id', () => {
  it('updates an inspection', async () => {
    const { opportunity } = await createTestOpportunity();
    const inspection = await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/inspections/${inspection._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ riskLevel: 'high', coachingNotes: 'Updated notes' }),
    });
    const response = await updateInspection(request, createContext(inspection._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.riskLevel).toBe('high');
    expect(data.coachingNotes).toBe('Updated notes');
    // Unmodified fields preserved
    expect(data.inspector).toBe('John Manager');
  });

  it('preserves unmodified fields on partial update', async () => {
    const { opportunity } = await createTestOpportunity();
    const inspection = await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/inspections/${inspection._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ riskLevel: 'low' }),
    });
    const response = await updateInspection(request, createContext(inspection._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.riskLevel).toBe('low');
    expect(data.inspector).toBe('John Manager');
    expect(data.riskFactors).toBe('Champion is leaving the company');
    expect(data.meddpiccGaps.hasIdentifiedPain).toBe(true);
    expect(data.cotmAlignment.pboArticulated).toBe(true);
  });

  it('can update action items', async () => {
    const { opportunity } = await createTestOpportunity();
    const inspection = await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const newActionItems = [
      { action: 'New action', owner: 'Alice', dueDate: '2025-07-01' },
    ];

    const request = createRequest(`http://localhost:3100/api/inspections/${inspection._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actionItems: newActionItems }),
    });
    const response = await updateInspection(request, createContext(inspection._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.actionItems).toHaveLength(1);
    expect(data.actionItems[0].action).toBe('New action');
  });

  it('returns 404 for non-existent inspection', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/inspections/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ riskLevel: 'high' }),
    });
    const response = await updateInspection(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Inspection not found');
  });

  it('rejects invalid riskLevel on update', async () => {
    const { opportunity } = await createTestOpportunity();
    const inspection = await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/inspections/${inspection._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ riskLevel: 'critical' }),
    });
    const response = await updateInspection(request, createContext(inspection._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });
});

describe('DELETE /api/inspections/:id', () => {
  it('deletes an inspection', async () => {
    const { opportunity } = await createTestOpportunity();
    const inspection = await DealInspection.create({
      ...validInspection,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/inspections/${inspection._id}`, {
      method: 'DELETE',
    });
    const response = await deleteInspection(request, createContext(inspection._id.toString()));

    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await DealInspection.findById(inspection._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent inspection', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/inspections/${fakeId}`, {
      method: 'DELETE',
    });
    const response = await deleteInspection(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Inspection not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/inspections/not-valid', {
      method: 'DELETE',
    });
    const response = await deleteInspection(request, createContext('not-valid'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid inspection ID');
  });
});
