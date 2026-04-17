import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';
import Meeting from '@/lib/models/Meeting';
import Activity from '@/lib/models/Activity';
import { seedDatabase } from '@/lib/seed';
import { STAGE_PROBABILITIES } from '@/types';
import type { Stage } from '@/types';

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

describe('seedDatabase', () => {
  it('creates the expected number of records', async () => {
    const result = await seedDatabase();

    expect(result.accounts).toBe(8);
    expect(result.contacts).toBeGreaterThanOrEqual(15);
    expect(result.contacts).toBeLessThanOrEqual(20);
    expect(result.opportunities).toBeGreaterThanOrEqual(8);
    expect(result.opportunities).toBeLessThanOrEqual(10);
    expect(result.meetings).toBe(5);
    expect(result.activities).toBeGreaterThanOrEqual(1);
  });

  it('creates accounts with proper diversity', async () => {
    await seedDatabase();

    const accounts = await Account.find({});
    expect(accounts).toHaveLength(8);

    // Check segment diversity
    const segments = accounts.map((a) => a.segment);
    expect(segments).toContain('Enterprise');
    expect(segments).toContain('Mid-Market');
    expect(segments).toContain('SMB');

    // Check ICP tier diversity
    const tiers = accounts.map((a) => a.icpTier);
    expect(tiers).toContain('Tier 1');
    expect(tiers).toContain('Tier 2');
    expect(tiers).toContain('Tier 3');

    // Check industry diversity
    const industries = new Set(accounts.map((a) => a.industry));
    expect(industries.has('Technology')).toBe(true);
    expect(industries.has('Financial Services')).toBe(true);
    expect(industries.has('Healthcare')).toBe(true);
    expect(industries.has('Manufacturing')).toBe(true);
  });

  it('creates contacts with proper account associations', async () => {
    await seedDatabase();

    const contacts = await Contact.find({}).populate('accountId');
    expect(contacts.length).toBeGreaterThanOrEqual(15);

    // Each contact should have a valid account reference
    for (const contact of contacts) {
      expect(contact.accountId).toBeTruthy();
    }

    // Check engagement level diversity
    const levels = contacts.map((c) => c.engagementLevel);
    expect(levels).toContain('Champion');
    expect(levels).toContain('Supporter');
    expect(levels).toContain('Neutral');
    expect(levels).toContain('Blocker');

    // Check relationship strength diversity
    const strengths = contacts.map((c) => c.relationshipStrength);
    expect(strengths).toContain('Strong');
    expect(strengths).toContain('Medium');
    expect(strengths).toContain('Weak');
  });

  it('creates opportunities spanning all stages', async () => {
    await seedDatabase();

    const opportunities = await Opportunity.find({});
    const stages = opportunities.map((o) => o.stage);

    // Must have at least one in each stage
    expect(stages).toContain('Prospect');
    expect(stages).toContain('Discovery');
    expect(stages).toContain('Scoping');
    expect(stages).toContain('Technical Validation');
    expect(stages).toContain('Business Case');
    expect(stages).toContain('Negotiation');
    expect(stages).toContain('Closed Won');
    expect(stages).toContain('Closed Lost');
  });

  it('creates opportunities with varied amounts from $25K to $2M', async () => {
    await seedDatabase();

    const opportunities = await Opportunity.find({});
    const amounts = opportunities.map((o) => o.amount);

    const minAmount = Math.min(...amounts);
    const maxAmount = Math.max(...amounts);

    expect(minAmount).toBeLessThanOrEqual(65000);
    expect(maxAmount).toBeGreaterThanOrEqual(1500000);
  });

  it('creates opportunities with varied forecast categories', async () => {
    await seedDatabase();

    const opportunities = await Opportunity.find({});
    const categories = opportunities.map((o) => o.forecastCategory);

    expect(categories).toContain('Commit');
    expect(categories).toContain('Best Case');
    expect(categories).toContain('Pipeline');
    expect(categories).toContain('Upside');
    expect(categories).toContain('Omitted');
  });

  it('creates opportunities with proper account associations', async () => {
    await seedDatabase();

    const opportunities = await Opportunity.find({}).populate('accountId');
    for (const opp of opportunities) {
      expect(opp.accountId).toBeTruthy();
    }
  });

  it('creates meetings of different types linked to opportunities', async () => {
    await seedDatabase();

    const meetings = await Meeting.find({}).populate('opportunityId');
    expect(meetings).toHaveLength(5);

    const types = meetings.map((m) => m.type);
    // Should have varied types
    const uniqueTypes = new Set(types);
    expect(uniqueTypes.size).toBeGreaterThanOrEqual(3);

    // Each meeting should be linked to an opportunity
    for (const meeting of meetings) {
      expect(meeting.opportunityId).toBeTruthy();
    }

    // Each meeting should have attendees
    for (const meeting of meetings) {
      expect(meeting.attendees.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('creates activities with proper associations', async () => {
    await seedDatabase();

    const activities = await Activity.find({});
    expect(activities.length).toBeGreaterThanOrEqual(1);

    for (const activity of activities) {
      expect(activity.contactId).toBeTruthy();
      expect(activity.opportunityId).toBeTruthy();
    }
  });

  it('creates opportunities with correct probability values matching their stage', async () => {
    await seedDatabase();

    const opportunities = await Opportunity.find({});
    expect(opportunities.length).toBeGreaterThan(0);

    for (const opp of opportunities) {
      const expectedProbability = STAGE_PROBABILITIES[opp.stage as Stage];
      expect(opp.probability).toBe(expectedProbability);
    }
  });

  it('sets probability correctly for each specific stage in seed data', async () => {
    await seedDatabase();

    const opportunities = await Opportunity.find({});

    // Verify specific stage-probability mappings from seed data
    const prospectOpp = opportunities.find((o) => o.stage === 'Prospect');
    expect(prospectOpp).toBeTruthy();
    expect(prospectOpp!.probability).toBe(5);

    const discoveryOpp = opportunities.find((o) => o.stage === 'Discovery');
    expect(discoveryOpp).toBeTruthy();
    expect(discoveryOpp!.probability).toBe(15);

    const scopingOpp = opportunities.find((o) => o.stage === 'Scoping');
    expect(scopingOpp).toBeTruthy();
    expect(scopingOpp!.probability).toBe(30);

    const techValOpp = opportunities.find((o) => o.stage === 'Technical Validation');
    expect(techValOpp).toBeTruthy();
    expect(techValOpp!.probability).toBe(50);

    const bizCaseOpp = opportunities.find((o) => o.stage === 'Business Case');
    expect(bizCaseOpp).toBeTruthy();
    expect(bizCaseOpp!.probability).toBe(70);

    const negotiationOpp = opportunities.find((o) => o.stage === 'Negotiation');
    expect(negotiationOpp).toBeTruthy();
    expect(negotiationOpp!.probability).toBe(90);

    const closedWonOpp = opportunities.find((o) => o.stage === 'Closed Won');
    expect(closedWonOpp).toBeTruthy();
    expect(closedWonOpp!.probability).toBe(100);

    const closedLostOpp = opportunities.find((o) => o.stage === 'Closed Lost');
    expect(closedLostOpp).toBeTruthy();
    expect(closedLostOpp!.probability).toBe(0);
  });

  it('is idempotent - calling twice produces same state', async () => {
    const firstResult = await seedDatabase();
    const secondResult = await seedDatabase();

    expect(secondResult).toEqual(firstResult);

    // Verify actual counts match
    const accounts = await Account.countDocuments({});
    const contacts = await Contact.countDocuments({});
    const opportunities = await Opportunity.countDocuments({});
    const meetings = await Meeting.countDocuments({});
    const activities = await Activity.countDocuments({});

    expect(accounts).toBe(8);
    expect(contacts).toBe(firstResult.contacts);
    expect(opportunities).toBe(firstResult.opportunities);
    expect(meetings).toBe(5);
    expect(activities).toBe(firstResult.activities);
  });

  it('clears existing data before seeding', async () => {
    // Create some manual data first
    await Account.create({
      name: 'Manual Account',
      industry: 'Other',
      icpTier: 'Tier 1',
      segment: 'Enterprise',
    });

    const preCount = await Account.countDocuments({});
    expect(preCount).toBe(1);

    await seedDatabase();

    const postCount = await Account.countDocuments({});
    expect(postCount).toBe(8); // Only seed data, no manual account
  });
});
