import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import CoachingSession from '@/lib/models/CoachingSession';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';

// Import route handlers (after mock is set up)
import { GET as listCoaching, POST as createCoaching } from '@/app/api/coaching/route';
import {
  GET as getCoaching,
  PUT as updateCoaching,
  DELETE as deleteCoaching,
} from '@/app/api/coaching/[id]/route';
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

// Helper to create an opportunity for testing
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

const validCoachingSession = {
  repName: 'John Smith',
  managerName: 'Sarah Johnson',
  date: '2025-04-15T10:00:00.000Z',
  type: 'deal_coaching' as const,
  gapsIdentified: {
    meddpicc: ['Champion identification', 'Economic buyer access'],
    messaging: ['Value proposition clarity'],
  },
  coachingActions: [
    {
      action: 'Schedule champion meeting',
      skillArea: 'Relationship Building',
      followUpDate: '2025-04-22T10:00:00.000Z',
    },
    {
      action: 'Practice elevator pitch',
      skillArea: 'Messaging',
      followUpDate: '2025-04-20T10:00:00.000Z',
    },
  ],
  meddpiccScore: 65,
  cotmAlignmentScore: 70,
  nextBestAction: 'Secure executive sponsor meeting before end of month',
};

describe('GET /api/coaching', () => {
  it('returns empty list when no sessions exist', async () => {
    const request = createRequest('http://localhost:3100/api/coaching');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions).toEqual([]);
    expect(data.total).toBe(0);
  });

  it('returns list of coaching sessions', async () => {
    await CoachingSession.create(validCoachingSession);
    await CoachingSession.create({
      ...validCoachingSession,
      repName: 'Alice Brown',
      type: 'skill_coaching',
    });

    const request = createRequest('http://localhost:3100/api/coaching');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('returns sessions sorted by date descending', async () => {
    const older = await CoachingSession.create({
      ...validCoachingSession,
      repName: 'First',
    });
    // Use raw collection to set older date
    await mongoose.connection.collection('coachingsessions').updateOne(
      { _id: older._id },
      { $set: { date: new Date('2024-01-01') } }
    );
    await CoachingSession.create({
      ...validCoachingSession,
      repName: 'Second',
      date: new Date('2025-06-01'),
    });

    const request = createRequest('http://localhost:3100/api/coaching');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(data.sessions[0].repName).toBe('Second');
    expect(data.sessions[1].repName).toBe('First');
  });

  it('filters by session type', async () => {
    await CoachingSession.create({ ...validCoachingSession, type: 'deal_coaching' });
    await CoachingSession.create({ ...validCoachingSession, type: 'skill_coaching' });
    await CoachingSession.create({ ...validCoachingSession, type: 'pipeline_review' });
    await CoachingSession.create({ ...validCoachingSession, type: 'forecast_call' });

    const request = createRequest('http://localhost:3100/api/coaching?type=skill_coaching');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions).toHaveLength(1);
    expect(data.sessions[0].type).toBe('skill_coaching');
  });

  it('filters by rep name', async () => {
    await CoachingSession.create({ ...validCoachingSession, repName: 'John Smith' });
    await CoachingSession.create({ ...validCoachingSession, repName: 'Alice Brown' });

    const request = createRequest('http://localhost:3100/api/coaching?rep=john');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions).toHaveLength(1);
    expect(data.sessions[0].repName).toBe('John Smith');
  });

  it('filters by date range', async () => {
    const old = await CoachingSession.create({
      ...validCoachingSession,
      repName: 'Old Session',
    });
    await mongoose.connection.collection('coachingsessions').updateOne(
      { _id: old._id },
      { $set: { date: new Date('2024-01-15') } }
    );
    await CoachingSession.create({
      ...validCoachingSession,
      repName: 'New Session',
      date: new Date('2025-06-15'),
    });

    const request = createRequest('http://localhost:3100/api/coaching?dateFrom=2025-01-01');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions).toHaveLength(1);
    expect(data.sessions[0].repName).toBe('New Session');
  });

  it('filters by date range with dateTo (inclusive)', async () => {
    await CoachingSession.create({
      ...validCoachingSession,
      repName: 'Jan Session',
      date: new Date('2025-01-15'),
    });
    await CoachingSession.create({
      ...validCoachingSession,
      repName: 'June Session',
      date: new Date('2025-06-15'),
    });

    const request = createRequest('http://localhost:3100/api/coaching?dateTo=2025-03-01');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions).toHaveLength(1);
    expect(data.sessions[0].repName).toBe('Jan Session');
  });

  it('populates opportunity reference', async () => {
    const { opportunity } = await createTestOpportunity();
    await CoachingSession.create({
      ...validCoachingSession,
      opportunityId: opportunity._id,
    });

    const request = createRequest('http://localhost:3100/api/coaching');
    const response = await listCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.sessions[0].opportunityId).toBeDefined();
    expect(data.sessions[0].opportunityId.name).toBe('Test Deal');
  });
});

describe('POST /api/coaching', () => {
  it('creates a coaching session with all fields', async () => {
    const { opportunity } = await createTestOpportunity();
    const body = { ...validCoachingSession, opportunityId: opportunity._id.toString() };

    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data._id).toBeDefined();
    expect(data.repName).toBe('John Smith');
    expect(data.managerName).toBe('Sarah Johnson');
    expect(data.type).toBe('deal_coaching');
    expect(data.gapsIdentified.meddpicc).toHaveLength(2);
    expect(data.gapsIdentified.messaging).toHaveLength(1);
    expect(data.coachingActions).toHaveLength(2);
    expect(data.meddpiccScore).toBe(65);
    expect(data.cotmAlignmentScore).toBe(70);
    expect(data.nextBestAction).toBe('Secure executive sponsor meeting before end of month');
  });

  it('creates a coaching session without opportunity (optional)', async () => {
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validCoachingSession),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.repName).toBe('John Smith');
    expect(data.opportunityId).toBeUndefined();
  });

  it('creates a session with all 4 types', async () => {
    const types = ['deal_coaching', 'skill_coaching', 'pipeline_review', 'forecast_call'] as const;

    for (const type of types) {
      const request = createRequest('http://localhost:3100/api/coaching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...validCoachingSession, type }),
      });
      const response = await createCoaching(request);
      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.type).toBe(type);
    }
  });

  it('rejects missing repName', async () => {
    const { repName: _repName, ...noRep } = validCoachingSession;
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noRep),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Rep name is required');
  });

  it('rejects missing managerName', async () => {
    const { managerName: _managerName, ...noManager } = validCoachingSession;
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noManager),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Manager name is required');
  });

  it('rejects missing date', async () => {
    const { date: _date, ...noDate } = validCoachingSession;
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noDate),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Date is required');
  });

  it('rejects missing session type', async () => {
    const { type: _type, ...noType } = validCoachingSession;
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noType),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Session type is required');
  });

  it('rejects invalid session type', async () => {
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validCoachingSession, type: 'invalid_type' }),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain('Invalid session type');
  });

  it('rejects meddpiccScore out of range', async () => {
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validCoachingSession, meddpiccScore: 150 }),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('rejects cotmAlignmentScore out of range', async () => {
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validCoachingSession, cotmAlignmentScore: -5 }),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('accepts scores at boundary values (0 and 100)', async () => {
    const request = createRequest('http://localhost:3100/api/coaching', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validCoachingSession, meddpiccScore: 0, cotmAlignmentScore: 100 }),
    });
    const response = await createCoaching(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.meddpiccScore).toBe(0);
    expect(data.cotmAlignmentScore).toBe(100);
  });
});

describe('GET /api/coaching/:id', () => {
  it('returns a specific coaching session', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`);
    const response = await getCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.session).toBeDefined();
    expect(data.session.repName).toBe('John Smith');
    expect(data.session.managerName).toBe('Sarah Johnson');
    expect(data.session.type).toBe('deal_coaching');
    expect(data.session.gapsIdentified.meddpicc).toHaveLength(2);
    expect(data.session.gapsIdentified.messaging).toHaveLength(1);
    expect(data.session.coachingActions).toHaveLength(2);
    expect(data.session.meddpiccScore).toBe(65);
    expect(data.session.cotmAlignmentScore).toBe(70);
    expect(data.session.nextBestAction).toBe('Secure executive sponsor meeting before end of month');
  });

  it('populates opportunity reference', async () => {
    const { opportunity } = await createTestOpportunity();
    const session = await CoachingSession.create({
      ...validCoachingSession,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`);
    const response = await getCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.session.opportunityId).toBeDefined();
    expect(data.session.opportunityId.name).toBe('Test Deal');
  });

  it('returns 404 for non-existent session', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/coaching/${fakeId}`);
    const response = await getCoaching(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Coaching session not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/coaching/invalid-id');
    const response = await getCoaching(request, createContext('invalid-id'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid coaching session ID');
  });
});

describe('PUT /api/coaching/:id', () => {
  it('updates a coaching session', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        meddpiccScore: 80,
        nextBestAction: 'Updated action item',
      }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meddpiccScore).toBe(80);
    expect(data.nextBestAction).toBe('Updated action item');
    // Unmodified fields preserved
    expect(data.repName).toBe('John Smith');
    expect(data.type).toBe('deal_coaching');
  });

  it('updates coaching actions', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const newActions = [
      ...validCoachingSession.coachingActions,
      { action: 'New action', skillArea: 'Negotiation', followUpDate: '2025-05-01' },
    ];

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coachingActions: newActions }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.coachingActions).toHaveLength(3);
    expect(data.coachingActions[2].action).toBe('New action');
  });

  it('updates session type', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'pipeline_review' }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.type).toBe('pipeline_review');
  });

  it('updates scores', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ meddpiccScore: 90, cotmAlignmentScore: 85 }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meddpiccScore).toBe(90);
    expect(data.cotmAlignmentScore).toBe(85);
  });

  it('returns 404 for non-existent session', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/coaching/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ meddpiccScore: 50 }),
    });
    const response = await updateCoaching(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Coaching session not found');
  });

  it('rejects out-of-range score on update', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ meddpiccScore: 200 }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('rejects invalid session type on update', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'bad_type' }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('clears opportunityId when null is sent in PUT payload', async () => {
    const { opportunity } = await createTestOpportunity();
    const session = await CoachingSession.create({
      ...validCoachingSession,
      opportunityId: opportunity._id,
    });

    // Verify opportunityId is set initially
    const before = await CoachingSession.findById(session._id).lean();
    expect(before!.opportunityId).toBeDefined();

    // Send null to clear it
    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId: null, nextBestAction: 'Updated' }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunityId).toBeUndefined();
    expect(data.nextBestAction).toBe('Updated');

    // Verify in the database
    const after = await CoachingSession.findById(session._id).lean();
    expect(after!.opportunityId).toBeUndefined();
  });

  it('clears opportunityId when empty string is sent in PUT payload', async () => {
    const { opportunity } = await createTestOpportunity();
    const session = await CoachingSession.create({
      ...validCoachingSession,
      opportunityId: opportunity._id,
    });

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId: '' }),
    });
    const response = await updateCoaching(request, createContext(session._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.opportunityId).toBeUndefined();
  });
});

describe('DELETE /api/coaching/:id', () => {
  it('deletes a coaching session', async () => {
    const session = await CoachingSession.create(validCoachingSession);

    const request = createRequest(`http://localhost:3100/api/coaching/${session._id}`, {
      method: 'DELETE',
    });
    const response = await deleteCoaching(request, createContext(session._id.toString()));

    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await CoachingSession.findById(session._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent session', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/coaching/${fakeId}`, {
      method: 'DELETE',
    });
    const response = await deleteCoaching(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Coaching session not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/coaching/not-valid', {
      method: 'DELETE',
    });
    const response = await deleteCoaching(request, createContext('not-valid'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid coaching session ID');
  });
});
