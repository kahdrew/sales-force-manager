import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import ValueCard from '@/lib/models/ValueCard';

// Import route handlers (after mock is set up)
import { GET as listValueCards, POST as createValueCard } from '@/app/api/value-cards/route';
import {
  GET as getValueCard,
  PUT as updateValueCard,
  DELETE as deleteValueCard,
} from '@/app/api/value-cards/[id]/route';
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

const validValueCard = {
  solutionName: 'Cloud Analytics Platform',
  elevatorPitch: 'Transform your data into actionable insights with our AI-powered cloud analytics platform.',
  problemsWeSolve: [
    { problem: 'Data silos', persona: 'CTO', industry: 'Technology' },
    { problem: 'Slow reporting', persona: 'VP Analytics', industry: 'Financial Services' },
  ],
  requiredCapabilities: [
    { capability: 'Real-time dashboards', differentiationLevel: 'Unique' },
    { capability: 'Data connectors', differentiationLevel: 'Advantage' },
    { capability: 'Basic reporting', differentiationLevel: 'Parity' },
  ],
  pbos: [
    { outcome: 'Reduce reporting time by 80%', quantifiedExample: 'From 5 days to 1 day' },
    { outcome: 'Increase data accuracy', quantifiedExample: '99.9% data accuracy vs 85%' },
  ],
  ncs: [
    { consequence: 'Lost revenue from delayed decisions', costOfInaction: '$2M per quarter' },
    { consequence: 'Compliance risk', costOfInaction: '$500K fine exposure' },
  ],
  proofPoints: [
    { customer: 'Acme Corp', metric: 'Reporting time', result: 'Reduced by 85%' },
    { customer: 'GlobalBank', metric: 'Data accuracy', result: 'Improved to 99.9%' },
  ],
  trapSettingQuestions: [
    'How do you currently consolidate data across your organization?',
    'What is the turnaround time for generating executive reports?',
  ],
  competitiveDifferentiators: [
    { us: 'Real-time AI insights', competitor: 'Batch processing only', gap: 'Speed advantage' },
    { us: 'Native cloud architecture', competitor: 'Legacy on-prem', gap: 'Scalability' },
  ],
};

describe('GET /api/value-cards', () => {
  it('returns empty list when no value cards exist', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards');
    const response = await listValueCards(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.valueCards).toEqual([]);
    expect(data.total).toBe(0);
  });

  it('returns list of value cards', async () => {
    await ValueCard.create(validValueCard);
    await ValueCard.create({
      solutionName: 'Security Suite',
      elevatorPitch: 'Enterprise-grade security for the modern cloud.',
    });

    const request = createRequest('http://localhost:3100/api/value-cards');
    const response = await listValueCards(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.valueCards).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('returns value cards sorted by updatedAt descending', async () => {
    const first = await ValueCard.create({ solutionName: 'First Card', elevatorPitch: 'First' });
    // Use raw collection to set older timestamp
    await mongoose.connection.collection('valuecards').updateOne(
      { _id: first._id },
      { $set: { updatedAt: new Date('2024-01-01') } }
    );
    await ValueCard.create({ solutionName: 'Second Card', elevatorPitch: 'Second' });

    const request = createRequest('http://localhost:3100/api/value-cards');
    const response = await listValueCards(request);
    const data = await response.json();

    expect(data.valueCards[0].solutionName).toBe('Second Card');
    expect(data.valueCards[1].solutionName).toBe('First Card');
  });

  it('filters by search query on solutionName', async () => {
    await ValueCard.create({ solutionName: 'Cloud Analytics', elevatorPitch: 'Analytics pitch' });
    await ValueCard.create({ solutionName: 'Security Suite', elevatorPitch: 'Security pitch' });

    const request = createRequest('http://localhost:3100/api/value-cards?search=cloud');
    const response = await listValueCards(request);
    const data = await response.json();

    expect(data.valueCards).toHaveLength(1);
    expect(data.valueCards[0].solutionName).toBe('Cloud Analytics');
  });

  it('search is case-insensitive', async () => {
    await ValueCard.create({ solutionName: 'Cloud Analytics', elevatorPitch: 'test' });

    const request = createRequest('http://localhost:3100/api/value-cards?search=CLOUD');
    const response = await listValueCards(request);
    const data = await response.json();

    expect(data.valueCards).toHaveLength(1);
  });
});

describe('POST /api/value-cards', () => {
  it('creates a value card with all fields', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validValueCard),
    });
    const response = await createValueCard(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data._id).toBeDefined();
    expect(data.solutionName).toBe('Cloud Analytics Platform');
    expect(data.elevatorPitch).toBe(validValueCard.elevatorPitch);
    expect(data.problemsWeSolve).toHaveLength(2);
    expect(data.requiredCapabilities).toHaveLength(3);
    expect(data.pbos).toHaveLength(2);
    expect(data.ncs).toHaveLength(2);
    expect(data.proofPoints).toHaveLength(2);
    expect(data.trapSettingQuestions).toHaveLength(2);
    expect(data.competitiveDifferentiators).toHaveLength(2);
  });

  it('creates a value card with only required fields', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ solutionName: 'Minimal Card' }),
    });
    const response = await createValueCard(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.solutionName).toBe('Minimal Card');
    expect(data.elevatorPitch).toBe('');
    expect(data.problemsWeSolve).toEqual([]);
    expect(data.requiredCapabilities).toEqual([]);
    expect(data.pbos).toEqual([]);
    expect(data.ncs).toEqual([]);
    expect(data.proofPoints).toEqual([]);
    expect(data.trapSettingQuestions).toEqual([]);
    expect(data.competitiveDifferentiators).toEqual([]);
  });

  it('rejects missing solutionName', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ elevatorPitch: 'Some pitch' }),
    });
    const response = await createValueCard(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
    expect(data.error).toContain('Solution name is required');
  });

  it('rejects empty solutionName', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ solutionName: '   ' }),
    });
    const response = await createValueCard(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('rejects invalid differentiationLevel in capabilities', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        solutionName: 'Test Card',
        requiredCapabilities: [
          { capability: 'Feature A', differentiationLevel: 'InvalidLevel' },
        ],
      }),
    });
    const response = await createValueCard(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });

  it('value cards have no opportunity field (standalone)', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ solutionName: 'Standalone Card' }),
    });
    const response = await createValueCard(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.opportunityId).toBeUndefined();
  });
});

describe('GET /api/value-cards/:id', () => {
  it('returns a specific value card', async () => {
    const card = await ValueCard.create(validValueCard);

    const request = createRequest(`http://localhost:3100/api/value-cards/${card._id}`);
    const response = await getValueCard(request, createContext(card._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.valueCard).toBeDefined();
    expect(data.valueCard.solutionName).toBe('Cloud Analytics Platform');
    expect(data.valueCard.problemsWeSolve).toHaveLength(2);
    expect(data.valueCard.requiredCapabilities).toHaveLength(3);
    expect(data.valueCard.requiredCapabilities[0].differentiationLevel).toBe('Unique');
  });

  it('returns 404 for non-existent card', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/value-cards/${fakeId}`);
    const response = await getValueCard(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Value card not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards/invalid-id');
    const response = await getValueCard(request, createContext('invalid-id'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid value card ID');
  });
});

describe('PUT /api/value-cards/:id', () => {
  it('updates a value card', async () => {
    const card = await ValueCard.create(validValueCard);

    const request = createRequest(`http://localhost:3100/api/value-cards/${card._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ elevatorPitch: 'Updated pitch text' }),
    });
    const response = await updateValueCard(request, createContext(card._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.elevatorPitch).toBe('Updated pitch text');
    // Unmodified fields preserved
    expect(data.solutionName).toBe('Cloud Analytics Platform');
    expect(data.problemsWeSolve).toHaveLength(2);
  });

  it('updates array fields (add proof points)', async () => {
    const card = await ValueCard.create({ solutionName: 'Test', proofPoints: [] });

    const newProofPoints = [
      { customer: 'NewCo', metric: 'Revenue', result: '+50%' },
    ];

    const request = createRequest(`http://localhost:3100/api/value-cards/${card._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proofPoints: newProofPoints }),
    });
    const response = await updateValueCard(request, createContext(card._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.proofPoints).toHaveLength(1);
    expect(data.proofPoints[0].customer).toBe('NewCo');
  });

  it('updates trapSettingQuestions array', async () => {
    const card = await ValueCard.create({ solutionName: 'Test', trapSettingQuestions: ['Q1'] });

    const request = createRequest(`http://localhost:3100/api/value-cards/${card._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trapSettingQuestions: ['Q1', 'Q2', 'Q3'] }),
    });
    const response = await updateValueCard(request, createContext(card._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.trapSettingQuestions).toEqual(['Q1', 'Q2', 'Q3']);
  });

  it('returns 404 for non-existent card', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/value-cards/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ elevatorPitch: 'Something' }),
    });
    const response = await updateValueCard(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Value card not found');
  });

  it('rejects invalid differentiationLevel on update', async () => {
    const card = await ValueCard.create({ solutionName: 'Test' });

    const request = createRequest(`http://localhost:3100/api/value-cards/${card._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requiredCapabilities: [{ capability: 'Test', differentiationLevel: 'Invalid' }],
      }),
    });
    const response = await updateValueCard(request, createContext(card._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBeDefined();
  });
});

describe('DELETE /api/value-cards/:id', () => {
  it('deletes a value card', async () => {
    const card = await ValueCard.create(validValueCard);

    const request = createRequest(`http://localhost:3100/api/value-cards/${card._id}`, {
      method: 'DELETE',
    });
    const response = await deleteValueCard(request, createContext(card._id.toString()));

    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await ValueCard.findById(card._id);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent card', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/value-cards/${fakeId}`, {
      method: 'DELETE',
    });
    const response = await deleteValueCard(request, createContext(fakeId));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Value card not found');
  });

  it('returns 400 for invalid id format', async () => {
    const request = createRequest('http://localhost:3100/api/value-cards/not-valid', {
      method: 'DELETE',
    });
    const response = await deleteValueCard(request, createContext('not-valid'));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Invalid value card ID');
  });
});
