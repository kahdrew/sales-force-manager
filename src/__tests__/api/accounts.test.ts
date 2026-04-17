import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Mock connectDB to be a no-op since we connect directly via MongoMemoryServer
vi.mock('@/lib/db', () => ({
  default: vi.fn().mockResolvedValue(mongoose),
  connectDB: vi.fn().mockResolvedValue(mongoose),
}));

import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';

// Import route handlers (after mock is set up)
import { GET as listAccounts, POST as createAccount } from '@/app/api/accounts/route';
import {
  GET as getAccount,
  PUT as updateAccount,
  DELETE as deleteAccount,
} from '@/app/api/accounts/[id]/route';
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

// Shared test account data
const validAccount = {
  name: 'Acme Corp',
  industry: 'Technology',
  segment: 'Enterprise',
  icpTier: 'Tier 1',
  employeeCount: 500,
  arr: 1000000,
  territory: 'West',
  productsOwned: ['Product A', 'Product B'],
  expansionPotential: 'High',
};

describe('GET /api/accounts', () => {
  it('returns empty paginated list when no accounts exist', async () => {
    const request = createRequest('http://localhost:3100/api/accounts');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toEqual([]);
    expect(data.total).toBe(0);
    expect(data.page).toBe(1);
    expect(data.limit).toBe(10);
  });

  it('returns paginated list with total count', async () => {
    await Account.create([
      { ...validAccount, name: 'Account A' },
      { ...validAccount, name: 'Account B' },
      { ...validAccount, name: 'Account C' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(3);
    expect(data.total).toBe(3);
    expect(data.page).toBe(1);
  });

  it('filters by search (case-insensitive name substring)', async () => {
    await Account.create([
      { ...validAccount, name: 'Acme Corp' },
      { ...validAccount, name: 'Beta Inc' },
      { ...validAccount, name: 'ACME Technologies' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?search=acme');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(2);
    expect(data.total).toBe(2);
    expect(data.accounts.every((a: { name: string }) => a.name.toLowerCase().includes('acme'))).toBe(true);
  });

  it('filters by segment', async () => {
    await Account.create([
      { ...validAccount, name: 'Enterprise A', segment: 'Enterprise' },
      { ...validAccount, name: 'SMB A', segment: 'SMB' },
      { ...validAccount, name: 'Enterprise B', segment: 'Enterprise' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?segment=Enterprise');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(2);
    expect(data.total).toBe(2);
    expect(data.accounts.every((a: { segment: string }) => a.segment === 'Enterprise')).toBe(true);
  });

  it('filters by icpTier', async () => {
    await Account.create([
      { ...validAccount, name: 'Tier 1 A', icpTier: 'Tier 1' },
      { ...validAccount, name: 'Tier 2 A', icpTier: 'Tier 2' },
      { ...validAccount, name: 'Tier 1 B', icpTier: 'Tier 1' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?icpTier=Tier 1');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('filters by industry', async () => {
    await Account.create([
      { ...validAccount, name: 'Tech A', industry: 'Technology' },
      { ...validAccount, name: 'Health A', industry: 'Healthcare' },
      { ...validAccount, name: 'Tech B', industry: 'Technology' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?industry=Technology');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('sorts by name ascending', async () => {
    await Account.create([
      { ...validAccount, name: 'Charlie Corp' },
      { ...validAccount, name: 'Alpha Inc' },
      { ...validAccount, name: 'Beta LLC' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?sortBy=name&sortOrder=asc');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts[0].name).toBe('Alpha Inc');
    expect(data.accounts[1].name).toBe('Beta LLC');
    expect(data.accounts[2].name).toBe('Charlie Corp');
  });

  it('sorts by arr descending', async () => {
    await Account.create([
      { ...validAccount, name: 'Low ARR', arr: 100000 },
      { ...validAccount, name: 'High ARR', arr: 5000000 },
      { ...validAccount, name: 'Mid ARR', arr: 500000 },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?sortBy=arr&sortOrder=desc');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts[0].name).toBe('High ARR');
    expect(data.accounts[1].name).toBe('Mid ARR');
    expect(data.accounts[2].name).toBe('Low ARR');
  });

  it('sorts by employeeCount ascending', async () => {
    await Account.create([
      { ...validAccount, name: 'Big', employeeCount: 10000 },
      { ...validAccount, name: 'Small', employeeCount: 10 },
      { ...validAccount, name: 'Medium', employeeCount: 500 },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?sortBy=employeeCount&sortOrder=asc');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts[0].name).toBe('Small');
    expect(data.accounts[1].name).toBe('Medium');
    expect(data.accounts[2].name).toBe('Big');
  });

  it('paginates correctly', async () => {
    // Create 15 accounts
    const accounts = Array.from({ length: 15 }, (_, i) => ({
      ...validAccount,
      name: `Account ${String(i + 1).padStart(2, '0')}`,
    }));
    await Account.create(accounts);

    // First page
    const request1 = createRequest('http://localhost:3100/api/accounts?page=1&limit=5');
    const response1 = await listAccounts(request1);
    const data1 = await response1.json();

    expect(data1.accounts).toHaveLength(5);
    expect(data1.total).toBe(15);
    expect(data1.page).toBe(1);
    expect(data1.limit).toBe(5);
    expect(data1.totalPages).toBe(3);

    // Second page
    const request2 = createRequest('http://localhost:3100/api/accounts?page=2&limit=5');
    const response2 = await listAccounts(request2);
    const data2 = await response2.json();

    expect(data2.accounts).toHaveLength(5);
    expect(data2.page).toBe(2);

    // Third page
    const request3 = createRequest('http://localhost:3100/api/accounts?page=3&limit=5');
    const response3 = await listAccounts(request3);
    const data3 = await response3.json();

    expect(data3.accounts).toHaveLength(5);
    expect(data3.page).toBe(3);
  });

  it('combines search and filter', async () => {
    await Account.create([
      { ...validAccount, name: 'Acme Enterprise', segment: 'Enterprise' },
      { ...validAccount, name: 'Acme SMB', segment: 'SMB' },
      { ...validAccount, name: 'Beta Enterprise', segment: 'Enterprise' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?search=acme&segment=Enterprise');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0].name).toBe('Acme Enterprise');
  });

  it('handles regex metacharacters in search without crashing', async () => {
    await Account.create([
      { ...validAccount, name: 'Test (Acme) Corp' },
      { ...validAccount, name: 'Acme Corp' },
    ]);

    // Search with parentheses — should not crash
    const request = createRequest('http://localhost:3100/api/accounts?search=(Acme)');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0].name).toBe('Test (Acme) Corp');
  });

  it('handles search with plus sign metacharacter', async () => {
    await Account.create([
      { ...validAccount, name: 'a+b Solutions' },
      { ...validAccount, name: 'ab Solutions' },
      { ...validAccount, name: 'aab Solutions' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?search=a%2Bb');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0].name).toBe('a+b Solutions');
  });

  it('handles search with dot metacharacter', async () => {
    await Account.create([
      { ...validAccount, name: 'Acme Inc.' },
      { ...validAccount, name: 'Acme IncX' },
    ]);

    // Dot should be treated literally, not as a wildcard
    const request = createRequest('http://localhost:3100/api/accounts?search=Inc.');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accounts).toHaveLength(1);
    expect(data.accounts[0].name).toBe('Acme Inc.');
  });

  it('defaults page and limit when NaN values are provided', async () => {
    await Account.create([
      { ...validAccount, name: 'Account A' },
      { ...validAccount, name: 'Account B' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?page=abc&limit=xyz');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.page).toBe(1);
    expect(data.limit).toBe(10);
    expect(data.accounts).toHaveLength(2);
  });

  it('defaults page when Infinity is provided', async () => {
    await Account.create([
      { ...validAccount, name: 'Account A' },
    ]);

    const request = createRequest('http://localhost:3100/api/accounts?page=Infinity');
    const response = await listAccounts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.page).toBe(1);
  });
});

describe('POST /api/accounts', () => {
  it('creates account with valid data and returns 201', async () => {
    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validAccount),
    });

    const response = await createAccount(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.name).toBe('Acme Corp');
    expect(data.industry).toBe('Technology');
    expect(data.segment).toBe('Enterprise');
    expect(data.icpTier).toBe('Tier 1');
    expect(data.employeeCount).toBe(500);
    expect(data.arr).toBe(1000000);
    expect(data._id).toBeDefined();
  });

  it('returns 400 when name is missing', async () => {
    const accountWithoutName = { ...validAccount } as Record<string, unknown>;
    delete accountWithoutName.name;
    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(accountWithoutName),
    });

    const response = await createAccount(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when industry is missing', async () => {
    const accountWithoutIndustry = { ...validAccount } as Record<string, unknown>;
    delete accountWithoutIndustry.industry;
    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(accountWithoutIndustry),
    });

    const response = await createAccount(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when segment is missing', async () => {
    const accountWithoutSegment = { ...validAccount } as Record<string, unknown>;
    delete accountWithoutSegment.segment;
    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(accountWithoutSegment),
    });

    const response = await createAccount(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for negative employeeCount', async () => {
    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validAccount, employeeCount: -5 }),
    });

    const response = await createAccount(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for negative arr', async () => {
    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validAccount, arr: -1000 }),
    });

    const response = await createAccount(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('creates account with defaults for optional fields', async () => {
    const minimal = {
      name: 'Minimal Corp',
      industry: 'Technology',
      segment: 'SMB',
      icpTier: 'Tier 3',
    };

    const request = createRequest('http://localhost:3100/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(minimal),
    });

    const response = await createAccount(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.employeeCount).toBe(0);
    expect(data.arr).toBe(0);
    expect(data.productsOwned).toEqual([]);
  });
});

describe('GET /api/accounts/:id', () => {
  it('returns account by ID with populated contacts and opportunities', async () => {
    const account = await Account.create(validAccount);
    await Contact.create({
      name: 'John Doe',
      email: 'john@acme.com',
      role: 'Decision Maker',
      accountId: account._id,
    });
    await Opportunity.create({
      name: 'Big Deal',
      accountId: account._id,
      amount: 500000,
      closeDate: new Date('2025-12-31'),
      owner: 'Jane Sales',
      stage: 'Discovery',
      probability: 15,
    });

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`);
    const response = await getAccount(request, createContext(account._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.account.name).toBe('Acme Corp');
    expect(data.contacts).toHaveLength(1);
    expect(data.contacts[0].name).toBe('John Doe');
    expect(data.opportunities).toHaveLength(1);
    expect(data.opportunities[0].name).toBe('Big Deal');
  });

  it('returns 404 for non-existent account', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/accounts/${fakeId}`);
    const response = await getAccount(request, createContext(fakeId));

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/accounts/invalid-id');
    const response = await getAccount(request, createContext('invalid-id'));

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });
});

describe('PUT /api/accounts/:id', () => {
  it('updates account and returns 200', async () => {
    const account = await Account.create(validAccount);

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Corp', arr: 2000000 }),
    });

    const response = await updateAccount(request, createContext(account._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('Updated Corp');
    expect(data.arr).toBe(2000000);
    // Other fields should remain unchanged
    expect(data.industry).toBe('Technology');
    expect(data.segment).toBe('Enterprise');
  });

  it('returns 400 when required field is set to empty', async () => {
    const account = await Account.create(validAccount);

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '' }),
    });

    const response = await updateAccount(request, createContext(account._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for negative numeric fields', async () => {
    const account = await Account.create(validAccount);

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeCount: -10 }),
    });

    const response = await updateAccount(request, createContext(account._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 404 for non-existent account', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/accounts/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ghost' }),
    });

    const response = await updateAccount(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });
});

describe('DELETE /api/accounts/:id', () => {
  it('deletes account with no opportunities and returns 204', async () => {
    const account = await Account.create(validAccount);

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`, {
      method: 'DELETE',
    });

    const response = await deleteAccount(request, createContext(account._id.toString()));
    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await Account.findById(account._id);
    expect(found).toBeNull();
  });

  it('returns 409 with warning when account has opportunities', async () => {
    const account = await Account.create(validAccount);
    await Opportunity.create({
      name: 'Active Deal',
      accountId: account._id,
      amount: 100000,
      closeDate: new Date('2025-12-31'),
      owner: 'Jane Sales',
      stage: 'Discovery',
      probability: 15,
    });

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`, {
      method: 'DELETE',
    });

    const response = await deleteAccount(request, createContext(account._id.toString()));
    expect(response.status).toBe(409);

    const data = await response.json();
    expect(data.error).toBeDefined();
    // The account should NOT be deleted
    const found = await Account.findById(account._id);
    expect(found).not.toBeNull();
  });

  it('returns 404 for non-existent account', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/accounts/${fakeId}`, {
      method: 'DELETE',
    });

    const response = await deleteAccount(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('deletes account that has contacts but no opportunities', async () => {
    const account = await Account.create(validAccount);
    await Contact.create({
      name: 'Jane Contact',
      email: 'jane@acme.com',
      role: 'Champion',
      accountId: account._id,
    });

    const request = createRequest(`http://localhost:3100/api/accounts/${account._id}`, {
      method: 'DELETE',
    });

    const response = await deleteAccount(request, createContext(account._id.toString()));
    expect(response.status).toBe(204);

    const found = await Account.findById(account._id);
    expect(found).toBeNull();
  });
});
