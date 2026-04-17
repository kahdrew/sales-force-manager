import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import Meeting from '@/lib/models/Meeting';
import Opportunity from '@/lib/models/Opportunity';
import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';

// Import route handlers (after mock is set up)
import { GET as listMeetings, POST as createMeeting } from '@/app/api/meetings/route';
import {
  GET as getMeeting,
  PUT as updateMeeting,
  DELETE as deleteMeeting,
} from '@/app/api/meetings/[id]/route';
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
function createRequest(url: string, options?: { method?: string; headers?: Record<string, string>; body?: string }): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3100'), options);
}

// Helper to create a context with params (Next.js 16: params is a Promise)
function createContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

// Shared test data
const validMeeting = {
  title: 'Discovery Call with Acme',
  type: 'Discovery',
  dateTime: new Date('2025-06-15T14:00:00Z').toISOString(),
  duration: 60,
};

// Helper to create a test account and opportunity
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

describe('GET /api/meetings', () => {
  it('returns empty list when no meetings exist', async () => {
    const request = createRequest('http://localhost:3100/api/meetings');
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings).toEqual([]);
    expect(data.total).toBe(0);
  });

  it('returns list of meetings', async () => {
    await Meeting.create([
      { ...validMeeting, title: 'Meeting A' },
      { ...validMeeting, title: 'Meeting B', type: 'Demo' },
    ]);

    const request = createRequest('http://localhost:3100/api/meetings');
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('filters by type', async () => {
    await Meeting.create([
      { ...validMeeting, title: 'Discovery Call', type: 'Discovery' },
      { ...validMeeting, title: 'Demo Call', type: 'Demo' },
      { ...validMeeting, title: 'Another Discovery', type: 'Discovery' },
    ]);

    const request = createRequest('http://localhost:3100/api/meetings?type=Discovery');
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings).toHaveLength(2);
    expect(data.total).toBe(2);
    expect(data.meetings.every((m: { type: string }) => m.type === 'Discovery')).toBe(true);
  });

  it('filters by date range', async () => {
    await Meeting.create([
      { ...validMeeting, title: 'Early Meeting', dateTime: new Date('2025-01-10T10:00:00Z') },
      { ...validMeeting, title: 'Mid Meeting', dateTime: new Date('2025-06-15T10:00:00Z') },
      { ...validMeeting, title: 'Late Meeting', dateTime: new Date('2025-12-20T10:00:00Z') },
    ]);

    const request = createRequest('http://localhost:3100/api/meetings?dateFrom=2025-06-01&dateTo=2025-06-30');
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings).toHaveLength(1);
    expect(data.meetings[0].title).toBe('Mid Meeting');
  });

  it('filters by opportunityId', async () => {
    const { opportunity } = await createTestEntities();
    await Meeting.create([
      { ...validMeeting, title: 'Linked Meeting', opportunityId: opportunity._id },
      { ...validMeeting, title: 'Unlinked Meeting' },
    ]);

    const request = createRequest(`http://localhost:3100/api/meetings?opportunityId=${opportunity._id}`);
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings).toHaveLength(1);
    expect(data.meetings[0].title).toBe('Linked Meeting');
  });

  it('filters by contactId (attendee)', async () => {
    const { contact } = await createTestEntities();
    await Meeting.create([
      { ...validMeeting, title: 'With Attendee', attendees: [contact._id] },
      { ...validMeeting, title: 'No Attendees' },
    ]);

    const request = createRequest(`http://localhost:3100/api/meetings?contactId=${contact._id}`);
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings).toHaveLength(1);
    expect(data.meetings[0].title).toBe('With Attendee');
  });

  it('populates opportunity and attendees', async () => {
    const { opportunity, contact } = await createTestEntities();
    await Meeting.create({
      ...validMeeting,
      opportunityId: opportunity._id,
      attendees: [contact._id],
    });

    const request = createRequest('http://localhost:3100/api/meetings');
    const response = await listMeetings(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meetings[0].opportunityId).toBeDefined();
    expect(data.meetings[0].opportunityId.name).toBe('Test Deal');
    expect(data.meetings[0].attendees[0].name).toBe('John Doe');
  });
});

describe('POST /api/meetings', () => {
  it('creates meeting with valid data and returns 201', async () => {
    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validMeeting),
    });

    const response = await createMeeting(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.title).toBe('Discovery Call with Acme');
    expect(data.type).toBe('Discovery');
    expect(data.duration).toBe(60);
    expect(data._id).toBeDefined();
  });

  it('creates meeting with opportunity and attendees', async () => {
    const { opportunity, contact } = await createTestEntities();

    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validMeeting,
        opportunityId: opportunity._id.toString(),
        attendees: [contact._id.toString()],
      }),
    });

    const response = await createMeeting(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.opportunityId).toBeDefined();
    expect(data.attendees).toHaveLength(1);
  });

  it('returns 400 when title is missing', async () => {
    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'Discovery', dateTime: new Date().toISOString() }),
    });

    const response = await createMeeting(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when type is missing', async () => {
    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', dateTime: new Date().toISOString() }),
    });

    const response = await createMeeting(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when dateTime is missing', async () => {
    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test', type: 'Discovery' }),
    });

    const response = await createMeeting(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid meeting type', async () => {
    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validMeeting, type: 'InvalidType' }),
    });

    const response = await createMeeting(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('creates meeting with notes including action items', async () => {
    const request = createRequest('http://localhost:3100/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...validMeeting,
        notes: {
          agenda: 'Discuss requirements',
          outcomes: 'Agreed on timeline',
          nextSteps: 'Send proposal',
          actionItems: [
            { text: 'Send follow-up email', owner: 'Jane', dueDate: '2025-06-20' },
          ],
        },
      }),
    });

    const response = await createMeeting(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.notes.agenda).toBe('Discuss requirements');
    expect(data.notes.actionItems).toHaveLength(1);
    expect(data.notes.actionItems[0].text).toBe('Send follow-up email');
    expect(data.notes.actionItems[0].completed).toBe(false);
  });
});

describe('GET /api/meetings/:id', () => {
  it('returns meeting by ID with populated refs', async () => {
    const { opportunity, contact } = await createTestEntities();
    const meeting = await Meeting.create({
      ...validMeeting,
      opportunityId: opportunity._id,
      attendees: [contact._id],
    });

    const request = createRequest(`http://localhost:3100/api/meetings/${meeting._id}`);
    const response = await getMeeting(request, createContext(meeting._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.meeting.title).toBe('Discovery Call with Acme');
    expect(data.meeting.opportunityId).toBeDefined();
    expect(data.meeting.opportunityId.name).toBe('Test Deal');
    expect(data.meeting.attendees[0].name).toBe('John Doe');
  });

  it('returns 404 for non-existent meeting', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/meetings/${fakeId}`);
    const response = await getMeeting(request, createContext(fakeId));

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/meetings/invalid-id');
    const response = await getMeeting(request, createContext('invalid-id'));

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });
});

describe('PUT /api/meetings/:id', () => {
  it('updates meeting and returns 200', async () => {
    const meeting = await Meeting.create(validMeeting);

    const request = createRequest(`http://localhost:3100/api/meetings/${meeting._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Updated Title', type: 'Demo' }),
    });

    const response = await updateMeeting(request, createContext(meeting._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.title).toBe('Updated Title');
    expect(data.type).toBe('Demo');
    // Other fields should remain unchanged
    expect(data.duration).toBe(60);
  });

  it('updates meeting notes and action items', async () => {
    const meeting = await Meeting.create(validMeeting);

    const request = createRequest(`http://localhost:3100/api/meetings/${meeting._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notes: {
          agenda: 'New agenda',
          outcomes: 'New outcomes',
          nextSteps: 'New next steps',
          actionItems: [
            { text: 'Follow up', owner: 'Jane', dueDate: '2025-07-01', completed: true },
          ],
        },
      }),
    });

    const response = await updateMeeting(request, createContext(meeting._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.notes.agenda).toBe('New agenda');
    expect(data.notes.actionItems).toHaveLength(1);
    expect(data.notes.actionItems[0].completed).toBe(true);
  });

  it('returns 400 for invalid meeting type', async () => {
    const meeting = await Meeting.create(validMeeting);

    const request = createRequest(`http://localhost:3100/api/meetings/${meeting._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'InvalidType' }),
    });

    const response = await updateMeeting(request, createContext(meeting._id.toString()));
    expect(response.status).toBe(400);
  });

  it('returns 404 for non-existent meeting', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/meetings/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Ghost' }),
    });

    const response = await updateMeeting(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });
});

describe('DELETE /api/meetings/:id', () => {
  it('deletes meeting and returns 204', async () => {
    const meeting = await Meeting.create(validMeeting);

    const request = createRequest(`http://localhost:3100/api/meetings/${meeting._id}`, {
      method: 'DELETE',
    });

    const response = await deleteMeeting(request, createContext(meeting._id.toString()));
    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await Meeting.findById(meeting._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent meeting', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/meetings/${fakeId}`, {
      method: 'DELETE',
    });

    const response = await deleteMeeting(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/meetings/invalid-id', {
      method: 'DELETE',
    });

    const response = await deleteMeeting(request, createContext('invalid-id'));
    expect(response.status).toBe(400);
  });
});
