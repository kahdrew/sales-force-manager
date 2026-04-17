import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import Activity from '@/lib/models/Activity';
import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';

// Import route handlers (after mock is set up)
import { GET as listActivities, POST as createActivity } from '@/app/api/activities/route';
import {
  GET as getActivity,
  PUT as updateActivity,
  DELETE as deleteActivity,
} from '@/app/api/activities/[id]/route';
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

// Helper to create a NextRequest
function createRequest(url: string, options?: { method?: string; headers?: Record<string, string>; body?: string }): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3100'), options);
}

// Helper to create context with params (Next.js 16: params is a Promise)
function createContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

const validActivity = {
  type: 'Call',
  description: 'Discussed product roadmap with CTO',
  date: new Date('2025-06-15T14:00:00Z').toISOString(),
};

// Helper to create test entities
async function createTestEntities() {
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
  const contact = await Contact.create({
    name: 'John Doe',
    email: 'john@acme.com',
    role: 'Decision Maker',
    accountId: account._id,
  });
  return { account, opportunity, contact };
}

describe('GET /api/activities', () => {
  it('returns empty list when no activities exist', async () => {
    const request = createRequest('http://localhost:3100/api/activities');
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities).toEqual([]);
    expect(data.total).toBe(0);
  });

  it('returns list of activities in reverse chronological order', async () => {
    await Activity.create([
      { ...validActivity, description: 'Activity A', date: new Date('2025-06-10') },
      { ...validActivity, description: 'Activity B', date: new Date('2025-06-15') },
      { ...validActivity, description: 'Activity C', date: new Date('2025-06-12') },
    ]);

    const request = createRequest('http://localhost:3100/api/activities');
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities).toHaveLength(3);
    expect(data.total).toBe(3);
    // Should be sorted by date descending (newest first)
    expect(data.activities[0].description).toBe('Activity B');
    expect(data.activities[1].description).toBe('Activity C');
    expect(data.activities[2].description).toBe('Activity A');
  });

  it('filters by type', async () => {
    await Activity.create([
      { ...validActivity, description: 'Call A', type: 'Call' },
      { ...validActivity, description: 'Email A', type: 'Email' },
      { ...validActivity, description: 'Call B', type: 'Call' },
    ]);

    const request = createRequest('http://localhost:3100/api/activities?type=Call');
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities).toHaveLength(2);
    expect(data.total).toBe(2);
    expect(data.activities.every((a: { type: string }) => a.type === 'Call')).toBe(true);
  });

  it('filters by opportunityId', async () => {
    const { opportunity } = await createTestEntities();
    await Activity.create([
      { ...validActivity, description: 'Linked', opportunityId: opportunity._id },
      { ...validActivity, description: 'Unlinked' },
    ]);

    const request = createRequest(`http://localhost:3100/api/activities?opportunityId=${opportunity._id}`);
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities).toHaveLength(1);
    expect(data.activities[0].description).toBe('Linked');
  });

  it('filters by contactId', async () => {
    const { contact } = await createTestEntities();
    await Activity.create([
      { ...validActivity, description: 'With contact', contactId: contact._id },
      { ...validActivity, description: 'No contact' },
    ]);

    const request = createRequest(`http://localhost:3100/api/activities?contactId=${contact._id}`);
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities).toHaveLength(1);
    expect(data.activities[0].description).toBe('With contact');
  });

  it('filters by accountId', async () => {
    const { account } = await createTestEntities();
    await Activity.create([
      { ...validActivity, description: 'For account', accountId: account._id },
      { ...validActivity, description: 'No account' },
    ]);

    const request = createRequest(`http://localhost:3100/api/activities?accountId=${account._id}`);
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities).toHaveLength(1);
    expect(data.activities[0].description).toBe('For account');
  });

  it('populates contact and opportunity references', async () => {
    const { opportunity, contact } = await createTestEntities();
    await Activity.create({
      ...validActivity,
      opportunityId: opportunity._id,
      contactId: contact._id,
    });

    const request = createRequest('http://localhost:3100/api/activities');
    const response = await listActivities(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activities[0].opportunityId).toBeDefined();
    expect(data.activities[0].opportunityId.name).toBe('Test Deal');
    expect(data.activities[0].contactId).toBeDefined();
    expect(data.activities[0].contactId.name).toBe('John Doe');
  });
});

describe('POST /api/activities', () => {
  it('creates activity with valid data and returns 201', async () => {
    const request = createRequest('http://localhost:3100/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validActivity),
    });

    const response = await createActivity(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.type).toBe('Call');
    expect(data.description).toBe('Discussed product roadmap with CTO');
    expect(data._id).toBeDefined();
  });

  it('creates activity with all associated entities', async () => {
    const { account, opportunity, contact } = await createTestEntities();

    const request = createRequest('http://localhost:3100/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validActivity,
        opportunityId: opportunity._id.toString(),
        contactId: contact._id.toString(),
        accountId: account._id.toString(),
      }),
    });

    const response = await createActivity(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.opportunityId).toBeDefined();
    expect(data.contactId).toBeDefined();
    expect(data.accountId).toBeDefined();
  });

  it('creates all four activity types', async () => {
    const types = ['Call', 'Email', 'Meeting', 'Note'];
    for (const type of types) {
      const request = createRequest('http://localhost:3100/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...validActivity, type }),
      });

      const response = await createActivity(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.type).toBe(type);
    }
  });

  it('returns 400 when type is missing', async () => {
    const request = createRequest('http://localhost:3100/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'Test' }),
    });

    const response = await createActivity(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when description is missing', async () => {
    const request = createRequest('http://localhost:3100/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'Call' }),
    });

    const response = await createActivity(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid activity type', async () => {
    const request = createRequest('http://localhost:3100/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validActivity, type: 'InvalidType' }),
    });

    const response = await createActivity(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });
});

describe('GET /api/activities/:id', () => {
  it('returns activity by ID with populated refs', async () => {
    const { opportunity, contact } = await createTestEntities();
    const activity = await Activity.create({
      ...validActivity,
      opportunityId: opportunity._id,
      contactId: contact._id,
    });

    const request = createRequest(`http://localhost:3100/api/activities/${activity._id}`);
    const response = await getActivity(request, createContext(activity._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.activity.description).toBe('Discussed product roadmap with CTO');
    expect(data.activity.opportunityId.name).toBe('Test Deal');
    expect(data.activity.contactId.name).toBe('John Doe');
  });

  it('returns 404 for non-existent activity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/activities/${fakeId}`);
    const response = await getActivity(request, createContext(fakeId));

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/activities/invalid-id');
    const response = await getActivity(request, createContext('invalid-id'));

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });
});

describe('PUT /api/activities/:id', () => {
  it('updates activity and returns 200', async () => {
    const activity = await Activity.create(validActivity);

    const request = createRequest(`http://localhost:3100/api/activities/${activity._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'Updated description', type: 'Email' }),
    });

    const response = await updateActivity(request, createContext(activity._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.description).toBe('Updated description');
    expect(data.type).toBe('Email');
  });

  it('returns 400 for invalid activity type', async () => {
    const activity = await Activity.create(validActivity);

    const request = createRequest(`http://localhost:3100/api/activities/${activity._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'InvalidType' }),
    });

    const response = await updateActivity(request, createContext(activity._id.toString()));
    expect(response.status).toBe(400);
  });

  it('returns 404 for non-existent activity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/activities/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'Ghost' }),
    });

    const response = await updateActivity(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });
});

describe('DELETE /api/activities/:id', () => {
  it('deletes activity and returns 204', async () => {
    const activity = await Activity.create(validActivity);

    const request = createRequest(`http://localhost:3100/api/activities/${activity._id}`, {
      method: 'DELETE',
    });

    const response = await deleteActivity(request, createContext(activity._id.toString()));
    expect(response.status).toBe(204);

    const found = await Activity.findById(activity._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent activity', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/activities/${fakeId}`, {
      method: 'DELETE',
    });

    const response = await deleteActivity(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/activities/invalid-id', {
      method: 'DELETE',
    });

    const response = await deleteActivity(request, createContext('invalid-id'));
    expect(response.status).toBe(400);
  });
});

describe('Meeting auto-creates activity', () => {
  it('creating a meeting auto-creates a Meeting activity', async () => {
    const { POST: createMeeting } = await import('@/app/api/meetings/route');
    const { opportunity, contact } = await createTestEntities();

    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Discovery Call',
        type: 'Discovery',
        dateTime: new Date('2025-06-15T14:00:00Z').toISOString(),
        duration: 60,
        opportunityId: opportunity._id.toString(),
        attendees: [contact._id.toString()],
      }),
    });

    const response = await createMeeting(request);
    expect(response.status).toBe(201);

    // Check that an activity was auto-created
    const activities = await Activity.find({ type: 'Meeting' });
    expect(activities).toHaveLength(1);
    expect(activities[0].description).toContain('Discovery Call');
    expect(activities[0].type).toBe('Meeting');
    expect(activities[0].opportunityId?.toString()).toBe(opportunity._id.toString());
  });
});
