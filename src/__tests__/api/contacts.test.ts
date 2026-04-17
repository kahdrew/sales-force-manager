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
import Meeting from '@/lib/models/Meeting';

// Import route handlers (after mock is set up)
import { GET as listContacts, POST as createContact } from '@/app/api/contacts/route';
import {
  GET as getContact,
  PUT as updateContact,
  DELETE as deleteContact,
} from '@/app/api/contacts/[id]/route';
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
const validAccount = {
  name: 'Acme Corp',
  industry: 'Technology',
  segment: 'Enterprise',
  icpTier: 'Tier 1',
  employeeCount: 500,
  arr: 1000000,
};

const validContact = {
  name: 'John Doe',
  title: 'VP of Engineering',
  email: 'john@acme.com',
  phone: '+1-555-0100',
  role: 'Decision Maker',
  persona: 'Technical Leader',
  relationshipStrength: 'Strong',
  engagementLevel: 'Champion',
};

// Helper to create an account and return its ID
async function createTestAccount(overrides?: Record<string, unknown>) {
  const account = await Account.create({ ...validAccount, ...overrides });
  return account;
}

// Helper to create a contact with an account
async function createTestContact(accountId: mongoose.Types.ObjectId, overrides?: Record<string, unknown>) {
  const contact = await Contact.create({ ...validContact, accountId, ...overrides });
  return contact;
}

// =============================================================================
// GET /api/contacts (list)
// =============================================================================

describe('GET /api/contacts', () => {
  it('returns empty paginated list when no contacts exist', async () => {
    const request = createRequest('http://localhost:3100/api/contacts');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toEqual([]);
    expect(data.total).toBe(0);
    expect(data.page).toBe(1);
    expect(data.limit).toBe(10);
  });

  it('returns paginated list with total count', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Contact A', email: 'a@test.com' });
    await createTestContact(account._id, { name: 'Contact B', email: 'b@test.com' });
    await createTestContact(account._id, { name: 'Contact C', email: 'c@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(3);
    expect(data.total).toBe(3);
    expect(data.page).toBe(1);
  });

  it('filters by search (case-insensitive name match)', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'John Doe', email: 'john@test.com' });
    await createTestContact(account._id, { name: 'Jane Smith', email: 'jane@test.com' });
    await createTestContact(account._id, { name: 'JOHNNY Walker', email: 'johnny@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts?search=john');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('filters by search (case-insensitive email match)', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Alice', email: 'alice@acme.com' });
    await createTestContact(account._id, { name: 'Bob', email: 'bob@other.com' });
    await createTestContact(account._id, { name: 'Charlie', email: 'charlie@acme.com' });

    const request = createRequest('http://localhost:3100/api/contacts?search=acme.com');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('filters by engagementLevel', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Champion A', email: 'ca@test.com', engagementLevel: 'Champion' });
    await createTestContact(account._id, { name: 'Blocker A', email: 'ba@test.com', engagementLevel: 'Blocker' });
    await createTestContact(account._id, { name: 'Champion B', email: 'cb@test.com', engagementLevel: 'Champion' });

    const request = createRequest('http://localhost:3100/api/contacts?engagementLevel=Champion');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(2);
    expect(data.total).toBe(2);
    expect(data.contacts.every((c: { engagementLevel: string }) => c.engagementLevel === 'Champion')).toBe(true);
  });

  it('filters by relationshipStrength', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Strong A', email: 'sa@test.com', relationshipStrength: 'Strong' });
    await createTestContact(account._id, { name: 'Weak A', email: 'wa@test.com', relationshipStrength: 'Weak' });
    await createTestContact(account._id, { name: 'Strong B', email: 'sb@test.com', relationshipStrength: 'Strong' });

    const request = createRequest('http://localhost:3100/api/contacts?relationshipStrength=Strong');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(2);
    expect(data.total).toBe(2);
    expect(data.contacts.every((c: { relationshipStrength: string }) => c.relationshipStrength === 'Strong')).toBe(true);
  });

  it('filters by accountId', async () => {
    const account1 = await createTestAccount({ name: 'Account 1' });
    const account2 = await createTestAccount({ name: 'Account 2' });
    await createTestContact(account1._id, { name: 'Contact A1', email: 'a1@test.com' });
    await createTestContact(account2._id, { name: 'Contact A2', email: 'a2@test.com' });
    await createTestContact(account1._id, { name: 'Contact B1', email: 'b1@test.com' });

    const request = createRequest(`http://localhost:3100/api/contacts?accountId=${account1._id}`);
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(2);
    expect(data.total).toBe(2);
  });

  it('sorts by name ascending', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Charlie', email: 'c@test.com' });
    await createTestContact(account._id, { name: 'Alice', email: 'a@test.com' });
    await createTestContact(account._id, { name: 'Bob', email: 'b@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts?sortBy=name&sortOrder=asc');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts[0].name).toBe('Alice');
    expect(data.contacts[1].name).toBe('Bob');
    expect(data.contacts[2].name).toBe('Charlie');
  });

  it('sorts by name descending', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Charlie', email: 'c@test.com' });
    await createTestContact(account._id, { name: 'Alice', email: 'a@test.com' });
    await createTestContact(account._id, { name: 'Bob', email: 'b@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts?sortBy=name&sortOrder=desc');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts[0].name).toBe('Charlie');
    expect(data.contacts[1].name).toBe('Bob');
    expect(data.contacts[2].name).toBe('Alice');
  });

  it('paginates correctly', async () => {
    const account = await createTestAccount();
    const contacts = Array.from({ length: 15 }, (_, i) => ({
      ...validContact,
      name: `Contact ${String(i + 1).padStart(2, '0')}`,
      email: `contact${i + 1}@test.com`,
      accountId: account._id,
    }));
    await Contact.create(contacts);

    // First page
    const request1 = createRequest('http://localhost:3100/api/contacts?page=1&limit=5');
    const response1 = await listContacts(request1);
    const data1 = await response1.json();

    expect(data1.contacts).toHaveLength(5);
    expect(data1.total).toBe(15);
    expect(data1.page).toBe(1);
    expect(data1.limit).toBe(5);
    expect(data1.totalPages).toBe(3);

    // Second page
    const request2 = createRequest('http://localhost:3100/api/contacts?page=2&limit=5');
    const response2 = await listContacts(request2);
    const data2 = await response2.json();

    expect(data2.contacts).toHaveLength(5);
    expect(data2.page).toBe(2);
  });

  it('combines search and filter', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'John Champion', email: 'jc@test.com', engagementLevel: 'Champion' });
    await createTestContact(account._id, { name: 'John Blocker', email: 'jb@test.com', engagementLevel: 'Blocker' });
    await createTestContact(account._id, { name: 'Jane Champion', email: 'janec@test.com', engagementLevel: 'Champion' });

    const request = createRequest('http://localhost:3100/api/contacts?search=john&engagementLevel=Champion');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(1);
    expect(data.contacts[0].name).toBe('John Champion');
  });

  it('populates account name in results', async () => {
    const account = await createTestAccount({ name: 'Acme Corp' });
    await createTestContact(account._id, { name: 'John Doe', email: 'john@acme.com' });

    const request = createRequest('http://localhost:3100/api/contacts');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(1);
    // accountId should be populated with account data
    expect(data.contacts[0].accountId).toBeDefined();
    expect(data.contacts[0].accountId.name).toBe('Acme Corp');
  });

  it('filters by lowercase engagementLevel (normalizes casing)', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Champion A', email: 'ca@test.com', engagementLevel: 'Champion' });
    await createTestContact(account._id, { name: 'Blocker A', email: 'ba@test.com', engagementLevel: 'Blocker' });

    // Use lowercase 'champion' — should match stored 'Champion'
    const request = createRequest('http://localhost:3100/api/contacts?engagementLevel=champion');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(1);
    expect(data.contacts[0].engagementLevel).toBe('Champion');
  });

  it('filters by lowercase relationshipStrength (normalizes casing)', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'Strong A', email: 'sa@test.com', relationshipStrength: 'Strong' });
    await createTestContact(account._id, { name: 'Weak A', email: 'wa@test.com', relationshipStrength: 'Weak' });

    // Use lowercase 'strong' — should match stored 'Strong'
    const request = createRequest('http://localhost:3100/api/contacts?relationshipStrength=strong');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(1);
    expect(data.contacts[0].relationshipStrength).toBe('Strong');
  });

  it('sorts by account name ascending', async () => {
    const accountZ = await createTestAccount({ name: 'Zebra Corp' });
    const accountA = await createTestAccount({ name: 'Alpha Corp' });
    const accountM = await createTestAccount({ name: 'Mega Corp' });
    await createTestContact(accountZ._id, { name: 'Contact Z', email: 'z@test.com' });
    await createTestContact(accountA._id, { name: 'Contact A', email: 'a@test.com' });
    await createTestContact(accountM._id, { name: 'Contact M', email: 'm@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts?sortBy=account&sortOrder=asc');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(3);
    // Should be sorted alphabetically by account name
    expect(data.contacts[0].accountId.name).toBe('Alpha Corp');
    expect(data.contacts[1].accountId.name).toBe('Mega Corp');
    expect(data.contacts[2].accountId.name).toBe('Zebra Corp');
  });

  it('sorts by account name descending', async () => {
    const accountZ = await createTestAccount({ name: 'Zebra Corp' });
    const accountA = await createTestAccount({ name: 'Alpha Corp' });
    await createTestContact(accountZ._id, { name: 'Contact Z', email: 'z@test.com' });
    await createTestContact(accountA._id, { name: 'Contact A', email: 'a@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts?sortBy=account&sortOrder=desc');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(2);
    expect(data.contacts[0].accountId.name).toBe('Zebra Corp');
    expect(data.contacts[1].accountId.name).toBe('Alpha Corp');
  });

  it('handles regex metacharacters in contact search without crashing', async () => {
    const account = await createTestAccount();
    await createTestContact(account._id, { name: 'John (Test) Doe', email: 'john@test.com' });
    await createTestContact(account._id, { name: 'John Doe', email: 'johndoe@test.com' });

    const request = createRequest('http://localhost:3100/api/contacts?search=(Test)');
    const response = await listContacts(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.contacts).toHaveLength(1);
    expect(data.contacts[0].name).toBe('John (Test) Doe');
  });
});

// =============================================================================
// POST /api/contacts
// =============================================================================

describe('POST /api/contacts', () => {
  it('creates contact with valid data and returns 201', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validContact, accountId: account._id }),
    });

    const response = await createContact(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.name).toBe('John Doe');
    expect(data.email).toBe('john@acme.com');
    expect(data.role).toBe('Decision Maker');
    expect(data.engagementLevel).toBe('Champion');
    expect(data.relationshipStrength).toBe('Strong');
    expect(data._id).toBeDefined();
  });

  it('returns 400 when name is missing', async () => {
    const account = await createTestAccount();
    const contactWithoutName = { ...validContact, accountId: account._id } as Record<string, unknown>;
    delete contactWithoutName.name;

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactWithoutName),
    });

    const response = await createContact(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when email is missing', async () => {
    const account = await createTestAccount();
    const contactWithoutEmail = { ...validContact, accountId: account._id } as Record<string, unknown>;
    delete contactWithoutEmail.email;

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactWithoutEmail),
    });

    const response = await createContact(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid email format', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validContact, accountId: account._id, email: 'not-an-email' }),
    });

    const response = await createContact(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid engagementLevel', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validContact, accountId: account._id, engagementLevel: 'InvalidLevel' }),
    });

    const response = await createContact(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid relationshipStrength', async () => {
    const account = await createTestAccount();

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validContact, accountId: account._id, relationshipStrength: 'Invalid' }),
    });

    const response = await createContact(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('creates contact with defaults for optional fields', async () => {
    const account = await createTestAccount();
    const minimal = {
      name: 'Minimal Contact',
      email: 'minimal@test.com',
      role: 'End User',
      accountId: account._id,
    };

    const request = createRequest('http://localhost:3100/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(minimal),
    });

    const response = await createContact(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.relationshipStrength).toBe('Weak');
    expect(data.engagementLevel).toBe('Neutral');
    expect(data.title).toBe('');
    expect(data.phone).toBe('');
  });
});

// =============================================================================
// GET /api/contacts/:id
// =============================================================================

describe('GET /api/contacts/:id', () => {
  it('returns contact by ID with populated account', async () => {
    const account = await createTestAccount({ name: 'Acme Corp' });
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`);
    const response = await getContact(request, createContext(contact._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('John Doe');
    expect(data.email).toBe('john@acme.com');
    // Account should be populated
    expect(data.accountId).toBeDefined();
    expect(data.accountId.name).toBe('Acme Corp');
  });

  it('returns 404 for non-existent contact', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const request = createRequest(`http://localhost:3100/api/contacts/${fakeId}`);
    const response = await getContact(request, createContext(fakeId));

    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/contacts/invalid-id');
    const response = await getContact(request, createContext('invalid-id'));

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBeDefined();
  });
});

// =============================================================================
// PUT /api/contacts/:id
// =============================================================================

describe('PUT /api/contacts/:id', () => {
  it('updates contact and returns 200', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated Name', engagementLevel: 'Blocker' }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.name).toBe('Updated Name');
    expect(data.engagementLevel).toBe('Blocker');
    // Other fields should remain unchanged
    expect(data.email).toBe('john@acme.com');
    expect(data.role).toBe('Decision Maker');
  });

  it('returns 400 when name is set to empty', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '' }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 when email is set to empty', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '' }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid email format', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad-email' }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid engagementLevel', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ engagementLevel: 'InvalidLevel' }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 400 for invalid relationshipStrength', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ relationshipStrength: 'SuperStrong' }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it('returns 404 for non-existent contact', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/contacts/${fakeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ghost' }),
    });

    const response = await updateContact(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('updates account association correctly', async () => {
    const account1 = await createTestAccount({ name: 'Account 1' });
    const account2 = await createTestAccount({ name: 'Account 2' });
    const contact = await createTestContact(account1._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId: account2._id }),
    });

    const response = await updateContact(request, createContext(contact._id.toString()));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.accountId.toString()).toBe(account2._id.toString());
  });
});

// =============================================================================
// DELETE /api/contacts/:id
// =============================================================================

describe('DELETE /api/contacts/:id', () => {
  it('deletes contact and returns 204', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'DELETE',
    });

    const response = await deleteContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(204);

    // Verify it's actually deleted
    const found = await Contact.findById(contact._id);
    expect(found).toBeNull();
  });

  it('removes contact from meeting attendees on delete', async () => {
    const account = await createTestAccount();
    const contact = await createTestContact(account._id);

    // Create a meeting with this contact as an attendee
    const meeting = await Meeting.create({
      title: 'Discovery Call',
      type: 'Discovery',
      dateTime: new Date(),
      duration: 60,
      attendees: [contact._id],
    });

    const request = createRequest(`http://localhost:3100/api/contacts/${contact._id}`, {
      method: 'DELETE',
    });

    const response = await deleteContact(request, createContext(contact._id.toString()));
    expect(response.status).toBe(204);

    // Verify the contact was removed from meeting attendees
    const updatedMeeting = await Meeting.findById(meeting._id);
    expect(updatedMeeting).not.toBeNull();
    expect(updatedMeeting!.attendees).toHaveLength(0);
  });

  it('returns 404 for non-existent contact', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const request = createRequest(`http://localhost:3100/api/contacts/${fakeId}`, {
      method: 'DELETE',
    });

    const response = await deleteContact(request, createContext(fakeId));
    expect(response.status).toBe(404);
  });

  it('returns 400 for invalid ObjectId', async () => {
    const request = createRequest('http://localhost:3100/api/contacts/invalid-id', {
      method: 'DELETE',
    });

    const response = await deleteContact(request, createContext('invalid-id'));
    expect(response.status).toBe(400);
  });
});
