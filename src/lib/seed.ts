import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';
import Meeting from '@/lib/models/Meeting';
import Activity from '@/lib/models/Activity';
import type { Stage, ForecastCategory } from '@/types';
import { STAGE_PROBABILITIES } from '@/types';

// ============================================================================
// Seed Data Definitions
// ============================================================================

const accountsData = [
  {
    name: 'TechVision Solutions',
    industry: 'Technology',
    employeeCount: 12000,
    arr: 1800000,
    icpTier: 'Tier 1' as const,
    segment: 'Enterprise' as const,
    territory: 'West',
    productsOwned: ['Platform Suite', 'Analytics Pro'],
    expansionPotential: 'High',
  },
  {
    name: 'Summit Financial Group',
    industry: 'Financial Services',
    employeeCount: 8500,
    arr: 950000,
    icpTier: 'Tier 1' as const,
    segment: 'Enterprise' as const,
    territory: 'East',
    productsOwned: ['Compliance Module'],
    expansionPotential: 'High',
  },
  {
    name: 'MedCore Health Systems',
    industry: 'Healthcare',
    employeeCount: 5200,
    arr: 620000,
    icpTier: 'Tier 2' as const,
    segment: 'Enterprise' as const,
    territory: 'Central',
    productsOwned: [],
    expansionPotential: 'Medium',
  },
  {
    name: 'Precision Manufacturing Co.',
    industry: 'Manufacturing',
    employeeCount: 3400,
    arr: 450000,
    icpTier: 'Tier 2' as const,
    segment: 'Mid-Market' as const,
    territory: 'West',
    productsOwned: ['Platform Suite'],
    expansionPotential: 'Medium',
  },
  {
    name: 'DataStream Analytics',
    industry: 'Technology',
    employeeCount: 1800,
    arr: 380000,
    icpTier: 'Tier 2' as const,
    segment: 'Mid-Market' as const,
    territory: 'East',
    productsOwned: ['Analytics Pro'],
    expansionPotential: 'High',
  },
  {
    name: 'GreenLeaf Energy',
    industry: 'Energy',
    employeeCount: 900,
    arr: 210000,
    icpTier: 'Tier 3' as const,
    segment: 'Mid-Market' as const,
    territory: 'Central',
    productsOwned: [],
    expansionPotential: 'Low',
  },
  {
    name: 'CloudBridge Software',
    industry: 'Technology',
    employeeCount: 250,
    arr: 85000,
    icpTier: 'Tier 3' as const,
    segment: 'SMB' as const,
    territory: 'West',
    productsOwned: [],
    expansionPotential: 'Medium',
  },
  {
    name: 'Apex Retail Solutions',
    industry: 'Retail',
    employeeCount: 150,
    arr: 42000,
    icpTier: 'Tier 3' as const,
    segment: 'SMB' as const,
    territory: 'East',
    productsOwned: [],
    expansionPotential: 'Low',
  },
];

interface ContactSeedData {
  name: string;
  title: string;
  email: string;
  phone: string;
  role: string;
  persona: string;
  accountIndex: number;
  relationshipStrength: string;
  engagementLevel: string;
}

const contactsData: ContactSeedData[] = [
  // TechVision Solutions (index 0) - 3 contacts
  {
    name: 'Sarah Chen',
    title: 'VP of Engineering',
    email: 'sarah.chen@techvision.com',
    phone: '+1-415-555-0101',
    role: 'Decision Maker',
    persona: 'Technical Leader',
    accountIndex: 0,
    relationshipStrength: 'Strong',
    engagementLevel: 'Champion',
  },
  {
    name: 'Michael Roberts',
    title: 'CTO',
    email: 'michael.roberts@techvision.com',
    phone: '+1-415-555-0102',
    role: 'Economic Buyer',
    persona: 'Executive',
    accountIndex: 0,
    relationshipStrength: 'Medium',
    engagementLevel: 'Supporter',
  },
  {
    name: 'Jessica Liu',
    title: 'Senior Developer',
    email: 'jessica.liu@techvision.com',
    phone: '+1-415-555-0103',
    role: 'End User',
    persona: 'Developer',
    accountIndex: 0,
    relationshipStrength: 'Strong',
    engagementLevel: 'Champion',
  },
  // Summit Financial Group (index 1) - 3 contacts
  {
    name: 'David Thompson',
    title: 'CFO',
    email: 'david.thompson@summitfg.com',
    phone: '+1-212-555-0201',
    role: 'Economic Buyer',
    persona: 'Executive',
    accountIndex: 1,
    relationshipStrength: 'Strong',
    engagementLevel: 'Supporter',
  },
  {
    name: 'Amanda Foster',
    title: 'Director of IT',
    email: 'amanda.foster@summitfg.com',
    phone: '+1-212-555-0202',
    role: 'Technical Buyer',
    persona: 'IT Leader',
    accountIndex: 1,
    relationshipStrength: 'Medium',
    engagementLevel: 'Champion',
  },
  {
    name: 'Robert Kim',
    title: 'Compliance Officer',
    email: 'robert.kim@summitfg.com',
    phone: '+1-212-555-0203',
    role: 'Influencer',
    persona: 'Compliance',
    accountIndex: 1,
    relationshipStrength: 'Weak',
    engagementLevel: 'Neutral',
  },
  // MedCore Health Systems (index 2) - 2 contacts
  {
    name: 'Dr. Patricia Hernandez',
    title: 'Chief Medical Informatics Officer',
    email: 'patricia.hernandez@medcore.com',
    phone: '+1-312-555-0301',
    role: 'Decision Maker',
    persona: 'Healthcare Executive',
    accountIndex: 2,
    relationshipStrength: 'Medium',
    engagementLevel: 'Supporter',
  },
  {
    name: 'James Walker',
    title: 'IT Infrastructure Manager',
    email: 'james.walker@medcore.com',
    phone: '+1-312-555-0302',
    role: 'Technical Buyer',
    persona: 'IT Operations',
    accountIndex: 2,
    relationshipStrength: 'Strong',
    engagementLevel: 'Champion',
  },
  // Precision Manufacturing Co. (index 3) - 2 contacts
  {
    name: 'Thomas Mueller',
    title: 'VP of Operations',
    email: 'thomas.mueller@precisionmfg.com',
    phone: '+1-503-555-0401',
    role: 'Decision Maker',
    persona: 'Operations Leader',
    accountIndex: 3,
    relationshipStrength: 'Medium',
    engagementLevel: 'Supporter',
  },
  {
    name: 'Linda Park',
    title: 'Procurement Director',
    email: 'linda.park@precisionmfg.com',
    phone: '+1-503-555-0402',
    role: 'Gatekeeper',
    persona: 'Procurement',
    accountIndex: 3,
    relationshipStrength: 'Weak',
    engagementLevel: 'Blocker',
  },
  // DataStream Analytics (index 4) - 2 contacts
  {
    name: 'Alex Rivera',
    title: 'Head of Data Science',
    email: 'alex.rivera@datastream.io',
    phone: '+1-617-555-0501',
    role: 'Champion',
    persona: 'Data Leader',
    accountIndex: 4,
    relationshipStrength: 'Strong',
    engagementLevel: 'Champion',
  },
  {
    name: 'Nina Patel',
    title: 'CEO',
    email: 'nina.patel@datastream.io',
    phone: '+1-617-555-0502',
    role: 'Economic Buyer',
    persona: 'Executive',
    accountIndex: 4,
    relationshipStrength: 'Medium',
    engagementLevel: 'Supporter',
  },
  // GreenLeaf Energy (index 5) - 2 contacts
  {
    name: 'Carlos Mendez',
    title: 'Director of Engineering',
    email: 'carlos.mendez@greenleaf.com',
    phone: '+1-720-555-0601',
    role: 'Technical Buyer',
    persona: 'Engineering Leader',
    accountIndex: 5,
    relationshipStrength: 'Medium',
    engagementLevel: 'Neutral',
  },
  {
    name: 'Emily Watson',
    title: 'COO',
    email: 'emily.watson@greenleaf.com',
    phone: '+1-720-555-0602',
    role: 'Decision Maker',
    persona: 'Executive',
    accountIndex: 5,
    relationshipStrength: 'Weak',
    engagementLevel: 'Neutral',
  },
  // CloudBridge Software (index 6) - 2 contacts
  {
    name: 'Ryan O\'Connor',
    title: 'Founder & CEO',
    email: 'ryan.oconnor@cloudbridge.dev',
    phone: '+1-510-555-0701',
    role: 'Economic Buyer',
    persona: 'Startup Founder',
    accountIndex: 6,
    relationshipStrength: 'Strong',
    engagementLevel: 'Champion',
  },
  {
    name: 'Mei Zhang',
    title: 'Lead Engineer',
    email: 'mei.zhang@cloudbridge.dev',
    phone: '+1-510-555-0702',
    role: 'End User',
    persona: 'Developer',
    accountIndex: 6,
    relationshipStrength: 'Medium',
    engagementLevel: 'Supporter',
  },
  // Apex Retail Solutions (index 7) - 2 contacts
  {
    name: 'Karen Davis',
    title: 'General Manager',
    email: 'karen.davis@apexretail.com',
    phone: '+1-404-555-0801',
    role: 'Decision Maker',
    persona: 'Retail Leader',
    accountIndex: 7,
    relationshipStrength: 'Weak',
    engagementLevel: 'Neutral',
  },
  {
    name: 'Jason Brown',
    title: 'IT Manager',
    email: 'jason.brown@apexretail.com',
    phone: '+1-404-555-0802',
    role: 'Technical Buyer',
    persona: 'IT Operations',
    accountIndex: 7,
    relationshipStrength: 'Weak',
    engagementLevel: 'Blocker',
  },
];

interface OpportunitySeedData {
  name: string;
  accountIndex: number;
  amount: number;
  closeDateOffset: number; // days from now
  stage: Stage;
  owner: string;
  forecastCategory: ForecastCategory;
  description: string;
  source: string;
  nextStep: string;
}

const opportunitiesData: OpportunitySeedData[] = [
  {
    name: 'TechVision Platform Expansion',
    accountIndex: 0,
    amount: 1500000,
    closeDateOffset: 45,
    stage: 'Negotiation',
    owner: 'Sarah Johnson',
    forecastCategory: 'Commit',
    description: 'Expanding platform suite deployment across all engineering teams with advanced analytics integration',
    source: 'Existing Customer',
    nextStep: 'Final pricing review with procurement',
  },
  {
    name: 'Summit Financial Compliance Suite',
    accountIndex: 1,
    amount: 850000,
    closeDateOffset: 60,
    stage: 'Business Case',
    owner: 'Mark Williams',
    forecastCategory: 'Best Case',
    description: 'Full compliance module deployment for regulatory reporting and audit trail management',
    source: 'Partner Referral',
    nextStep: 'Present ROI analysis to CFO',
  },
  {
    name: 'MedCore Digital Transformation',
    accountIndex: 2,
    amount: 2000000,
    closeDateOffset: 90,
    stage: 'Technical Validation',
    owner: 'Sarah Johnson',
    forecastCategory: 'Pipeline',
    description: 'Hospital-wide digital transformation initiative including EHR integration and analytics',
    source: 'Conference Lead',
    nextStep: 'Complete POC with IT team',
  },
  {
    name: 'Precision Mfg IoT Integration',
    accountIndex: 3,
    amount: 320000,
    closeDateOffset: 30,
    stage: 'Scoping',
    owner: 'Mark Williams',
    forecastCategory: 'Pipeline',
    description: 'IoT sensor data integration with existing platform for predictive maintenance',
    source: 'Outbound',
    nextStep: 'Technical requirements workshop',
  },
  {
    name: 'DataStream Enterprise Upgrade',
    accountIndex: 4,
    amount: 475000,
    closeDateOffset: 75,
    stage: 'Discovery',
    owner: 'Lisa Chen',
    forecastCategory: 'Upside',
    description: 'Upgrading from Analytics Pro to full Enterprise suite with custom dashboards',
    source: 'Existing Customer',
    nextStep: 'Discovery call with data science team',
  },
  {
    name: 'GreenLeaf Sustainability Analytics',
    accountIndex: 5,
    amount: 180000,
    closeDateOffset: 120,
    stage: 'Prospect',
    owner: 'Lisa Chen',
    forecastCategory: 'Pipeline',
    description: 'Sustainability reporting and carbon footprint analytics platform',
    source: 'Inbound Website',
    nextStep: 'Initial outreach and qualification',
  },
  {
    name: 'CloudBridge DevOps Platform',
    accountIndex: 6,
    amount: 65000,
    closeDateOffset: 20,
    stage: 'Closed Won',
    owner: 'Mark Williams',
    forecastCategory: 'Commit',
    description: 'DevOps automation and CI/CD pipeline management platform for startup team',
    source: 'Product-Led Growth',
    nextStep: 'Onboarding scheduled',
  },
  {
    name: 'Apex Retail POS Integration',
    accountIndex: 7,
    amount: 25000,
    closeDateOffset: -15,
    stage: 'Closed Lost',
    owner: 'Lisa Chen',
    forecastCategory: 'Omitted',
    description: 'Point-of-sale system integration with inventory management',
    source: 'Outbound',
    nextStep: '',
    lossReason: 'Budget constraints — chose lower-cost competitor',
  } as OpportunitySeedData & { lossReason: string },
  {
    name: 'TechVision AI Module',
    accountIndex: 0,
    amount: 750000,
    closeDateOffset: 100,
    stage: 'Discovery',
    owner: 'Sarah Johnson',
    forecastCategory: 'Upside',
    description: 'AI/ML module for automated code review and developer productivity insights',
    source: 'Existing Customer',
    nextStep: 'Schedule demo with engineering leadership',
  },
  {
    name: 'Summit Risk Analytics',
    accountIndex: 1,
    amount: 420000,
    closeDateOffset: 55,
    stage: 'Scoping',
    owner: 'Mark Williams',
    forecastCategory: 'Best Case',
    description: 'Real-time risk analytics dashboard for portfolio management team',
    source: 'Cross-sell',
    nextStep: 'Requirements gathering session',
  },
];

interface MeetingSeedData {
  title: string;
  type: string;
  dateTimeOffset: number; // days from now (negative = past)
  duration: number;
  opportunityIndex: number;
  contactIndices: number[];
  notes: {
    agenda: string;
    outcomes: string;
    nextSteps: string;
  };
}

const meetingsData: MeetingSeedData[] = [
  {
    title: 'TechVision Contract Negotiation',
    type: 'Negotiation',
    dateTimeOffset: -3,
    duration: 60,
    opportunityIndex: 0,
    contactIndices: [0, 1],
    notes: {
      agenda: 'Review final pricing terms and SLA requirements',
      outcomes: 'Agreed on 3-year terms with 15% volume discount. SLA at 99.9% uptime.',
      nextSteps: 'Send revised MSA by end of week',
    },
  },
  {
    title: 'Summit Financial Business Case Review',
    type: 'Business Case',
    dateTimeOffset: -7,
    duration: 90,
    opportunityIndex: 1,
    contactIndices: [3, 4],
    notes: {
      agenda: 'Present ROI analysis and compliance cost reduction projections',
      outcomes: 'CFO requested additional data on competitor pricing. IT Director supportive.',
      nextSteps: 'Prepare competitive analysis and updated TCO model',
    },
  },
  {
    title: 'MedCore POC Review Session',
    type: 'POC Review',
    dateTimeOffset: -1,
    duration: 120,
    opportunityIndex: 2,
    contactIndices: [6, 7],
    notes: {
      agenda: 'Review POC results: EHR integration performance, data accuracy, user feedback',
      outcomes: 'POC met 90% of success criteria. HIPAA compliance verified. Minor performance issue noted.',
      nextSteps: 'Address performance bottleneck and schedule final POC sign-off',
    },
  },
  {
    title: 'DataStream Discovery Call',
    type: 'Discovery',
    dateTimeOffset: -5,
    duration: 45,
    opportunityIndex: 4,
    contactIndices: [10, 11],
    notes: {
      agenda: 'Understand current analytics stack, pain points, and expansion goals',
      outcomes: 'Identified need for real-time streaming analytics and custom ML model integration',
      nextSteps: 'Prepare demo environment with sample data pipeline',
    },
  },
  {
    title: 'Precision Manufacturing Demo',
    type: 'Demo',
    dateTimeOffset: 2,
    duration: 60,
    opportunityIndex: 3,
    contactIndices: [8],
    notes: {
      agenda: 'Demonstrate IoT integration capabilities with live sensor data',
      outcomes: '',
      nextSteps: 'Follow up on technical requirements post-demo',
    },
  },
];

interface ActivitySeedData {
  type: string;
  description: string;
  contactIndex: number;
  opportunityIndex: number;
  dateOffset: number;
}

const activitiesData: ActivitySeedData[] = [
  {
    type: 'Call',
    description: 'Follow-up call to discuss contract terms and timeline',
    contactIndex: 0,
    opportunityIndex: 0,
    dateOffset: -2,
  },
  {
    type: 'Email',
    description: 'Sent revised pricing proposal with volume discount options',
    contactIndex: 1,
    opportunityIndex: 0,
    dateOffset: -4,
  },
  {
    type: 'Email',
    description: 'Shared compliance module documentation and security certifications',
    contactIndex: 4,
    opportunityIndex: 1,
    dateOffset: -6,
  },
  {
    type: 'Call',
    description: 'Technical deep-dive on EHR integration architecture',
    contactIndex: 7,
    opportunityIndex: 2,
    dateOffset: -3,
  },
  {
    type: 'Note',
    description: 'Internal note: MedCore deal requires executive sponsor alignment before Business Case stage',
    contactIndex: 6,
    opportunityIndex: 2,
    dateOffset: -1,
  },
  {
    type: 'Email',
    description: 'Sent IoT integration case study from similar manufacturing deployment',
    contactIndex: 8,
    opportunityIndex: 3,
    dateOffset: -8,
  },
  {
    type: 'Call',
    description: 'Initial qualification call — strong interest in enterprise analytics upgrade',
    contactIndex: 10,
    opportunityIndex: 4,
    dateOffset: -10,
  },
  {
    type: 'Email',
    description: 'Welcome email with onboarding schedule and resource links',
    contactIndex: 14,
    opportunityIndex: 6,
    dateOffset: -1,
  },
];

// ============================================================================
// Seed Function
// ============================================================================

export async function seedDatabase(): Promise<{
  accounts: number;
  contacts: number;
  opportunities: number;
  meetings: number;
  activities: number;
}> {
  // Clear all existing data (idempotent)
  await Promise.all([
    Account.deleteMany({}),
    Contact.deleteMany({}),
    Opportunity.deleteMany({}),
    Meeting.deleteMany({}),
    Activity.deleteMany({}),
  ]);

  // Create accounts
  const accounts = await Account.insertMany(accountsData);

  // Create contacts with proper account references
  const contactDocs = contactsData.map((c) => ({
    name: c.name,
    title: c.title,
    email: c.email,
    phone: c.phone,
    role: c.role,
    persona: c.persona,
    accountId: accounts[c.accountIndex]._id,
    relationshipStrength: c.relationshipStrength,
    engagementLevel: c.engagementLevel,
  }));
  const contacts = await Contact.insertMany(contactDocs);

  // Create opportunities with proper account references
  const now = new Date();
  const opportunityDocs = opportunitiesData.map((o) => {
    const closeDate = new Date(now);
    closeDate.setDate(closeDate.getDate() + o.closeDateOffset);

    const doc: Record<string, unknown> = {
      name: o.name,
      accountId: accounts[o.accountIndex]._id,
      amount: o.amount,
      closeDate,
      stage: o.stage,
      probability: STAGE_PROBABILITIES[o.stage],
      owner: o.owner,
      forecastCategory: o.forecastCategory,
      description: o.description,
      source: o.source,
      nextStep: o.nextStep,
    };

    // Add loss reason for closed-lost deals
    if ('lossReason' in o) {
      doc.lossReason = (o as OpportunitySeedData & { lossReason: string }).lossReason;
    }

    return doc;
  });

  const opportunities = await Opportunity.insertMany(opportunityDocs);

  // Create meetings with proper references
  const meetingDocs = meetingsData.map((m) => {
    const dateTime = new Date(now);
    dateTime.setDate(dateTime.getDate() + m.dateTimeOffset);
    dateTime.setHours(10, 0, 0, 0);

    return {
      title: m.title,
      type: m.type,
      dateTime,
      duration: m.duration,
      opportunityId: opportunities[m.opportunityIndex]._id,
      attendees: m.contactIndices.map((i) => contacts[i]._id),
      notes: {
        agenda: m.notes.agenda,
        outcomes: m.notes.outcomes,
        nextSteps: m.notes.nextSteps,
        actionItems: [],
      },
    };
  });
  await Meeting.insertMany(meetingDocs);

  // Create activities with proper references
  const activityDocs = activitiesData.map((a) => {
    const date = new Date(now);
    date.setDate(date.getDate() + a.dateOffset);

    return {
      type: a.type,
      description: a.description,
      contactId: contacts[a.contactIndex]._id,
      opportunityId: opportunities[a.opportunityIndex]._id,
      date,
    };
  });
  await Activity.insertMany(activityDocs);

  return {
    accounts: accounts.length,
    contacts: contacts.length,
    opportunities: opportunities.length,
    meetings: meetingDocs.length,
    activities: activityDocs.length,
  };
}
