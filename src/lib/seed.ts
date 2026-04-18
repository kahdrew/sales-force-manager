import Account from '@/lib/models/Account';
import Contact from '@/lib/models/Contact';
import Opportunity from '@/lib/models/Opportunity';
import Meeting from '@/lib/models/Meeting';
import Activity from '@/lib/models/Activity';
import CoachingSession from '@/lib/models/CoachingSession';
import DealInspection from '@/lib/models/DealInspection';
import Forecast from '@/lib/models/Forecast';
import MutualActionPlan from '@/lib/models/MutualActionPlan';
import ValueCard from '@/lib/models/ValueCard';
import WinLoss from '@/lib/models/WinLoss';
import type { Stage, ForecastCategory, RiskLevel, CoachingSessionType, MapMilestoneStatus, MapMilestoneOwner, DifferentiationLevel } from '@/types';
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
// Value Cards Data
// ============================================================================

const valueCardsData = [
  {
    solutionName: 'Platform Suite Enterprise',
    elevatorPitch: 'Unified enterprise platform that accelerates digital transformation by consolidating workflows, enabling real-time analytics, and reducing operational complexity by 40%.',
    problemsWeSolve: [
      { problem: 'Siloed data across multiple legacy systems', persona: 'CTO', industry: 'Technology' },
      { problem: 'Slow time-to-insight for business decisions', persona: 'VP Operations', industry: 'Financial Services' },
      { problem: 'High operational costs from manual processes', persona: 'CFO', industry: 'Manufacturing' },
    ],
    requiredCapabilities: [
      { capability: 'Real-time data integration across 50+ connectors', differentiationLevel: 'Unique' as DifferentiationLevel },
      { capability: 'AI-powered workflow automation', differentiationLevel: 'Advantage' as DifferentiationLevel },
      { capability: 'Enterprise-grade security (SOC2, HIPAA, GDPR)', differentiationLevel: 'Parity' as DifferentiationLevel },
      { capability: 'No-code custom dashboard builder', differentiationLevel: 'Unique' as DifferentiationLevel },
    ],
    pbos: [
      { outcome: 'Reduce operational costs', quantifiedExample: '35% reduction in manual data entry costs within 6 months' },
      { outcome: 'Accelerate decision-making', quantifiedExample: '60% faster time-to-insight with real-time dashboards' },
      { outcome: 'Improve data accuracy', quantifiedExample: '95% reduction in data reconciliation errors' },
    ],
    ncs: [
      { consequence: 'Continued data silos lead to missed market opportunities', costOfInaction: '$2.5M annually in delayed decisions' },
      { consequence: 'Manual processes increase error rates and compliance risk', costOfInaction: '$500K potential audit penalties' },
      { consequence: 'Competitor agility gap widens', costOfInaction: '15% market share loss over 3 years' },
    ],
    proofPoints: [
      { customer: 'TechVision Solutions', metric: 'Time-to-insight', result: 'Reduced from 2 weeks to 2 hours' },
      { customer: 'Summit Financial Group', metric: 'Compliance audit time', result: 'Reduced by 70%' },
      { customer: 'DataStream Analytics', metric: 'Data processing costs', result: 'Decreased by $1.2M annually' },
    ],
    trapSettingQuestions: [
      'How do you currently consolidate data from your legacy systems for executive reporting?',
      'What is your average time from data collection to actionable insight?',
      'How many FTEs are dedicated to manual data reconciliation today?',
      'Have you quantified the cost of delayed business decisions due to data availability?',
    ],
    competitiveDifferentiators: [
      { us: '50+ native connectors with real-time sync', competitor: 'Competitor A has 20 connectors with batch sync only', gap: '2.5x more integrations, real-time vs batch' },
      { us: 'No-code dashboard builder with AI suggestions', competitor: 'Competitor B requires SQL knowledge for custom dashboards', gap: 'Democratizes analytics to business users' },
      { us: 'Single unified platform', competitor: 'Competitor C requires 3 separate products', gap: 'Lower TCO, simpler administration' },
    ],
  },
  {
    solutionName: 'Analytics Pro',
    elevatorPitch: 'Self-service analytics platform that empowers data teams to build, deploy, and scale ML models 3x faster with automated feature engineering and model monitoring.',
    problemsWeSolve: [
      { problem: 'Data scientists spend 80% of time on data prep', persona: 'Head of Data Science', industry: 'Technology' },
      { problem: 'ML models degrade in production without monitoring', persona: 'ML Engineer', industry: 'Financial Services' },
      { problem: 'Lack of reproducibility in ML experiments', persona: 'Data Scientist', industry: 'Healthcare' },
    ],
    requiredCapabilities: [
      { capability: 'Automated feature engineering with 100+ transforms', differentiationLevel: 'Unique' as DifferentiationLevel },
      { capability: 'Real-time model drift detection', differentiationLevel: 'Advantage' as DifferentiationLevel },
      { capability: 'Git-based experiment tracking', differentiationLevel: 'Parity' as DifferentiationLevel },
    ],
    pbos: [
      { outcome: 'Accelerate model development', quantifiedExample: '3x faster from idea to production' },
      { outcome: 'Improve model reliability', quantifiedExample: '50% reduction in model failures in production' },
    ],
    ncs: [
      { consequence: 'Slow model development leads to missed opportunities', costOfInaction: '$1M in unrealized predictive value annually' },
      { consequence: 'Model drift causes inaccurate predictions', costOfInaction: '$2M in bad decisions from stale models' },
    ],
    proofPoints: [
      { customer: 'DataStream Analytics', metric: 'Model deployment time', result: 'Reduced from 3 months to 3 weeks' },
    ],
    trapSettingQuestions: [
      'What percentage of your data scientists\' time is spent on data preparation vs modeling?',
      'How do you currently detect when a production model starts to degrade?',
    ],
    competitiveDifferentiators: [
      { us: 'Automated feature store with 100+ pre-built transforms', competitor: 'Competitor requires manual feature engineering', gap: 'Saves 40 hours per model' },
    ],
  },
  {
    solutionName: 'Compliance Module',
    elevatorPitch: 'Automated compliance management platform that reduces audit preparation time by 70% and provides continuous monitoring for regulatory requirements.',
    problemsWeSolve: [
      { problem: 'Manual compliance tracking is error-prone', persona: 'Compliance Officer', industry: 'Financial Services' },
      { problem: 'Audit preparation takes weeks of effort', persona: 'CFO', industry: 'Healthcare' },
    ],
    requiredCapabilities: [
      { capability: 'Pre-built templates for SOC2, HIPAA, GDPR, PCI-DSS', differentiationLevel: 'Advantage' as DifferentiationLevel },
      { capability: 'Continuous control monitoring with alerts', differentiationLevel: 'Unique' as DifferentiationLevel },
      { capability: 'Automated evidence collection', differentiationLevel: 'Unique' as DifferentiationLevel },
    ],
    pbos: [
      { outcome: 'Reduce audit preparation time', quantifiedExample: '70% reduction in audit prep hours' },
      { outcome: 'Achieve continuous compliance', quantifiedExample: 'Real-time compliance score with 99.5% accuracy' },
    ],
    ncs: [
      { consequence: 'Manual compliance gaps lead to audit findings', costOfInaction: '$500K average cost per compliance violation' },
      { consequence: 'Reactive approach increases risk exposure', costOfInaction: 'Potential license revocation or fines' },
    ],
    proofPoints: [
      { customer: 'Summit Financial Group', metric: 'Audit prep time', result: 'Reduced from 6 weeks to 1.5 weeks' },
    ],
    trapSettingQuestions: [
      'How many hours does your team spend preparing for each audit?',
      'How do you currently track control effectiveness between audits?',
    ],
    competitiveDifferentiators: [
      { us: 'Continuous monitoring with real-time alerts', competitor: 'Competitor only provides point-in-time assessments', gap: 'Proactive vs reactive compliance' },
    ],
  },
];

// ============================================================================
// Coaching Sessions Data
// ============================================================================

interface CoachingSessionSeedData {
  repName: string;
  managerName: string;
  dateOffset: number;
  type: CoachingSessionType;
  opportunityIndex: number | null;
  gapsIdentified: { meddpicc: string[]; messaging: string[] };
  coachingActions: { action: string; skillArea: string; followUpDateOffset: number }[];
  meddpiccScore: number;
  cotmAlignmentScore: number;
  nextBestAction: string;
}

const coachingSessionsData: CoachingSessionSeedData[] = [
  {
    repName: 'Sarah Johnson',
    managerName: 'Jennifer Martinez',
    dateOffset: -5,
    type: 'deal_coaching',
    opportunityIndex: 0,
    gapsIdentified: {
      meddpicc: ['Economic Buyer access is indirect', 'Paper process timeline unclear'],
      messaging: ['Need stronger quantified PBOs for CFO'],
    },
    coachingActions: [
      { action: 'Request executive sponsor introduction to CFO', skillArea: 'Champion Development', followUpDateOffset: 7 },
      { action: 'Build ROI model with 3-year TCO analysis', skillArea: 'Business Case', followUpDateOffset: 5 },
    ],
    meddpiccScore: 72,
    cotmAlignmentScore: 68,
    nextBestAction: 'Schedule call with champion to map procurement timeline',
  },
  {
    repName: 'Mark Williams',
    managerName: 'Jennifer Martinez',
    dateOffset: -3,
    type: 'pipeline_review',
    opportunityIndex: 1,
    gapsIdentified: {
      meddpicc: ['Decision criteria not fully documented', 'Competition strategy needed'],
      messaging: [],
    },
    coachingActions: [
      { action: 'Complete decision criteria worksheet with IT Director', skillArea: 'Discovery', followUpDateOffset: 10 },
    ],
    meddpiccScore: 65,
    cotmAlignmentScore: 75,
    nextBestAction: 'Send competitive battle card and practice objection handling',
  },
  {
    repName: 'Lisa Chen',
    managerName: 'Jennifer Martinez',
    dateOffset: -7,
    type: 'skill_coaching',
    opportunityIndex: null,
    gapsIdentified: {
      meddpicc: [],
      messaging: ['Needs practice articulating negative consequences', 'Trap-setting questions could be stronger'],
    },
    coachingActions: [
      { action: 'Role-play discovery calls focusing on pain quantification', skillArea: 'Discovery', followUpDateOffset: 14 },
      { action: 'Review CoTM training module on NCs', skillArea: 'Messaging', followUpDateOffset: 7 },
    ],
    meddpiccScore: 0,
    cotmAlignmentScore: 0,
    nextBestAction: 'Schedule weekly 30-min discovery practice sessions',
  },
  {
    repName: 'Sarah Johnson',
    managerName: 'Jennifer Martinez',
    dateOffset: -14,
    type: 'forecast_call',
    opportunityIndex: null,
    gapsIdentified: {
      meddpicc: ['Multiple deals need champion validation'],
      messaging: [],
    },
    coachingActions: [
      { action: 'Validate champion commitment on TechVision deal', skillArea: 'Champion Development', followUpDateOffset: 3 },
      { action: 'Update forecast categories based on MEDDPICC scores', skillArea: 'Pipeline Management', followUpDateOffset: 1 },
    ],
    meddpiccScore: 0,
    cotmAlignmentScore: 0,
    nextBestAction: 'Review and update all Best Case opportunities',
  },
];

// ============================================================================
// Deal Inspections Data
// ============================================================================

interface DealInspectionSeedData {
  opportunityIndex: number;
  dateOffset: number;
  inspector: string;
  riskLevel: RiskLevel;
  riskFactors: string;
  coachingNotes: string;
  meddpiccGaps: {
    hasIdentifiedPain: boolean;
    painQuantified: boolean;
    championConfirmed: boolean;
    economicBuyerEngaged: boolean;
    decisionCriteriaSet: boolean;
    decisionProcessMapped: boolean;
    paperProcessUnderstood: boolean;
    competitionIdentified: boolean;
    nextStepsConfirmed: boolean;
    mutualActionPlanActive: boolean;
  };
  cotmAlignment: {
    pboArticulated: boolean;
    ncArticulated: boolean;
    beforeAfterDocumented: boolean;
    requiredCapabilitiesMapped: boolean;
  };
  actionItems: { action: string; owner: string; dueDateOffset: number }[];
}

const dealInspectionsData: DealInspectionSeedData[] = [
  {
    opportunityIndex: 0,
    dateOffset: -2,
    inspector: 'Jennifer Martinez',
    riskLevel: 'low',
    riskFactors: 'Strong champion, clear timeline. Minor risk: CFO has not been directly engaged yet.',
    coachingNotes: 'Deal is well-qualified. Focus on getting CFO buy-in before final negotiation. Leverage Sarah Chen as internal champion.',
    meddpiccGaps: {
      hasIdentifiedPain: true,
      painQuantified: true,
      championConfirmed: true,
      economicBuyerEngaged: false,
      decisionCriteriaSet: true,
      decisionProcessMapped: true,
      paperProcessUnderstood: true,
      competitionIdentified: true,
      nextStepsConfirmed: true,
      mutualActionPlanActive: true,
    },
    cotmAlignment: {
      pboArticulated: true,
      ncArticulated: true,
      beforeAfterDocumented: true,
      requiredCapabilitiesMapped: true,
    },
    actionItems: [
      { action: 'Schedule CFO introduction via Sarah Chen', owner: 'Sarah Johnson', dueDateOffset: 7 },
      { action: 'Prepare executive summary for CFO', owner: 'Sarah Johnson', dueDateOffset: 5 },
    ],
  },
  {
    opportunityIndex: 1,
    dateOffset: -4,
    inspector: 'Jennifer Martinez',
    riskLevel: 'medium',
    riskFactors: 'Competition from incumbent vendor. Compliance Officer is neutral - need to convert to supporter.',
    coachingNotes: 'Good technical validation, but need to strengthen business case. Focus on compliance cost reduction ROI.',
    meddpiccGaps: {
      hasIdentifiedPain: true,
      painQuantified: false,
      championConfirmed: true,
      economicBuyerEngaged: true,
      decisionCriteriaSet: false,
      decisionProcessMapped: true,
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
      { action: 'Build pain quantification model with Compliance Officer input', owner: 'Mark Williams', dueDateOffset: 10 },
      { action: 'Document competitive differentiators vs incumbent', owner: 'Mark Williams', dueDateOffset: 7 },
      { action: 'Create before/after scenario document', owner: 'Mark Williams', dueDateOffset: 14 },
    ],
  },
  {
    opportunityIndex: 2,
    dateOffset: -1,
    inspector: 'Jennifer Martinez',
    riskLevel: 'high',
    riskFactors: 'Complex healthcare integration requirements. Budget not yet approved. Long procurement cycle expected.',
    coachingNotes: 'High potential deal but early stage. Need to accelerate champion development and get budget confirmation.',
    meddpiccGaps: {
      hasIdentifiedPain: true,
      painQuantified: false,
      championConfirmed: false,
      economicBuyerEngaged: false,
      decisionCriteriaSet: false,
      decisionProcessMapped: false,
      paperProcessUnderstood: false,
      competitionIdentified: false,
      nextStepsConfirmed: true,
      mutualActionPlanActive: false,
    },
    cotmAlignment: {
      pboArticulated: false,
      ncArticulated: false,
      beforeAfterDocumented: false,
      requiredCapabilitiesMapped: false,
    },
    actionItems: [
      { action: 'Identify and engage economic buyer', owner: 'Sarah Johnson', dueDateOffset: 14 },
      { action: 'Complete HIPAA compliance documentation', owner: 'Sarah Johnson', dueDateOffset: 21 },
      { action: 'Map full decision process with CMIO', owner: 'Sarah Johnson', dueDateOffset: 10 },
    ],
  },
];

// ============================================================================
// Forecasts Data
// ============================================================================

const forecastsData = [
  {
    period: 'April 2026',
    quarter: 'Q2',
    year: 2026,
    repName: 'Sarah Johnson',
    repCall: 2250000,
    managerCall: 2100000,
    commit: 1500000,
    bestCase: 750000,
    pipeline: 2000000,
    upside: 500000,
    closed: 0,
  },
  {
    period: 'April 2026',
    quarter: 'Q2',
    year: 2026,
    repName: 'Mark Williams',
    repCall: 1350000,
    managerCall: 1200000,
    commit: 850000,
    bestCase: 420000,
    pipeline: 320000,
    upside: 0,
    closed: 65000,
  },
  {
    period: 'April 2026',
    quarter: 'Q2',
    year: 2026,
    repName: 'Lisa Chen',
    repCall: 655000,
    managerCall: 500000,
    commit: 0,
    bestCase: 0,
    pipeline: 180000,
    upside: 475000,
    closed: 0,
  },
  {
    period: 'Q1 2026',
    quarter: 'Q1',
    year: 2026,
    repName: 'Sarah Johnson',
    repCall: 1800000,
    managerCall: 1800000,
    commit: 1200000,
    bestCase: 400000,
    pipeline: 200000,
    upside: 0,
    closed: 1850000,
  },
  {
    period: 'Q1 2026',
    quarter: 'Q1',
    year: 2026,
    repName: 'Mark Williams',
    repCall: 1100000,
    managerCall: 950000,
    commit: 700000,
    bestCase: 250000,
    pipeline: 150000,
    upside: 0,
    closed: 920000,
  },
  {
    period: 'Q1 2026',
    quarter: 'Q1',
    year: 2026,
    repName: 'Lisa Chen',
    repCall: 450000,
    managerCall: 380000,
    commit: 200000,
    bestCase: 180000,
    pipeline: 70000,
    upside: 0,
    closed: 395000,
  },
];

// ============================================================================
// Mutual Action Plans Data
// ============================================================================

interface MutualActionPlanSeedData {
  opportunityIndex: number;
  targetCloseDateOffset: number;
  milestones: {
    name: string;
    targetDateOffset: number;
    actualDateOffset?: number;
    owner: MapMilestoneOwner;
    status: MapMilestoneStatus;
    dependencies: string;
  }[];
}

const mutualActionPlansData: MutualActionPlanSeedData[] = [
  {
    opportunityIndex: 0,
    targetCloseDateOffset: 45,
    milestones: [
      { name: 'Technical requirements sign-off', targetDateOffset: -30, actualDateOffset: -32, owner: 'customer', status: 'complete', dependencies: '' },
      { name: 'Security review completion', targetDateOffset: -25, actualDateOffset: -24, owner: 'customer', status: 'complete', dependencies: 'Technical requirements' },
      { name: 'POC environment setup', targetDateOffset: -20, actualDateOffset: -18, owner: 'seller', status: 'complete', dependencies: 'Security review' },
      { name: 'POC execution and feedback', targetDateOffset: -10, actualDateOffset: -8, owner: 'customer', status: 'complete', dependencies: 'POC environment' },
      { name: 'Business case presentation to CFO', targetDateOffset: 5, owner: 'seller', status: 'pending', dependencies: 'POC results' },
      { name: 'Final pricing negotiation', targetDateOffset: 15, owner: 'seller', status: 'pending', dependencies: 'CFO approval' },
      { name: 'Legal/procurement review', targetDateOffset: 30, owner: 'customer', status: 'pending', dependencies: 'Pricing agreement' },
      { name: 'Contract signature', targetDateOffset: 45, owner: 'customer', status: 'pending', dependencies: 'Legal review' },
    ],
  },
  {
    opportunityIndex: 1,
    targetCloseDateOffset: 60,
    milestones: [
      { name: 'Initial discovery complete', targetDateOffset: -45, actualDateOffset: -44, owner: 'seller', status: 'complete', dependencies: '' },
      { name: 'Compliance requirements documentation', targetDateOffset: -35, actualDateOffset: -33, owner: 'customer', status: 'complete', dependencies: 'Discovery' },
      { name: 'Technical demo to IT team', targetDateOffset: -25, actualDateOffset: -23, owner: 'seller', status: 'complete', dependencies: '' },
      { name: 'ROI analysis presentation', targetDateOffset: -10, owner: 'seller', status: 'at_risk', dependencies: 'Demo feedback' },
      { name: 'CFO business case review', targetDateOffset: 10, owner: 'customer', status: 'pending', dependencies: 'ROI analysis' },
      { name: 'Vendor security assessment', targetDateOffset: 25, owner: 'customer', status: 'pending', dependencies: 'CFO approval' },
      { name: 'Contract negotiation', targetDateOffset: 45, owner: 'seller', status: 'pending', dependencies: 'Security assessment' },
      { name: 'Final signature', targetDateOffset: 60, owner: 'customer', status: 'pending', dependencies: 'Contract terms' },
    ],
  },
];

// ============================================================================
// Win/Loss Data
// ============================================================================

interface WinLossSeedData {
  opportunityIndex: number;
  outcome: 'won' | 'lost';
  primaryReason: string;
  competitor: string;
  meddpiccGapsAtLoss: string[];
  cotmRetrospective: {
    attachedToBiggestProblem: boolean;
    pbosQuantified: boolean;
    ncsArticulated: boolean;
    championSoldInternally: boolean;
  };
  lessonsLearned: string;
}

const winLossData: WinLossSeedData[] = [
  {
    opportunityIndex: 6,
    outcome: 'won',
    primaryReason: 'Strong product-market fit for startup needs. Fast implementation timeline sealed the deal.',
    competitor: 'In-house solution',
    meddpiccGapsAtLoss: [],
    cotmRetrospective: {
      attachedToBiggestProblem: true,
      pbosQuantified: true,
      ncsArticulated: true,
      championSoldInternally: true,
    },
    lessonsLearned: 'PLG motion effective for SMB. Quick time-to-value demonstration critical. CEO as champion accelerates decision.',
  },
  {
    opportunityIndex: 7,
    outcome: 'lost',
    primaryReason: 'Budget constraints - chose lower-cost competitor with fewer features.',
    competitor: 'RetailPOS Basic',
    meddpiccGapsAtLoss: ['Economic Buyer not engaged', 'Pain not quantified', 'No champion identified'],
    cotmRetrospective: {
      attachedToBiggestProblem: false,
      pbosQuantified: false,
      ncsArticulated: false,
      championSoldInternally: false,
    },
    lessonsLearned: 'Need to quantify cost of inaction earlier. SMB deals require faster sales cycles. Should have identified budget constraints in discovery.',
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
  coachingSessions: number;
  dealInspections: number;
  forecasts: number;
  mutualActionPlans: number;
  valueCards: number;
  winLossAnalyses: number;
}> {
  // Clear all existing data (idempotent)
  await Promise.all([
    Account.deleteMany({}),
    Contact.deleteMany({}),
    Opportunity.deleteMany({}),
    Meeting.deleteMany({}),
    Activity.deleteMany({}),
    CoachingSession.deleteMany({}),
    DealInspection.deleteMany({}),
    Forecast.deleteMany({}),
    MutualActionPlan.deleteMany({}),
    ValueCard.deleteMany({}),
    WinLoss.deleteMany({}),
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

  // Create value cards
  await ValueCard.insertMany(valueCardsData);

  // Create coaching sessions
  const coachingSessionDocs = coachingSessionsData.map((cs) => {
    const date = new Date(now);
    date.setDate(date.getDate() + cs.dateOffset);

    return {
      repName: cs.repName,
      managerName: cs.managerName,
      date,
      type: cs.type,
      opportunityId: cs.opportunityIndex !== null ? opportunities[cs.opportunityIndex]._id : undefined,
      gapsIdentified: cs.gapsIdentified,
      coachingActions: cs.coachingActions.map((ca) => {
        const followUpDate = new Date(now);
        followUpDate.setDate(followUpDate.getDate() + ca.followUpDateOffset);
        return {
          action: ca.action,
          skillArea: ca.skillArea,
          followUpDate,
        };
      }),
      meddpiccScore: cs.meddpiccScore,
      cotmAlignmentScore: cs.cotmAlignmentScore,
      nextBestAction: cs.nextBestAction,
    };
  });
  await CoachingSession.insertMany(coachingSessionDocs);

  // Create deal inspections
  const dealInspectionDocs = dealInspectionsData.map((di) => {
    const inspectionDate = new Date(now);
    inspectionDate.setDate(inspectionDate.getDate() + di.dateOffset);

    return {
      opportunityId: opportunities[di.opportunityIndex]._id,
      inspectionDate,
      inspector: di.inspector,
      riskLevel: di.riskLevel,
      riskFactors: di.riskFactors,
      coachingNotes: di.coachingNotes,
      meddpiccGaps: di.meddpiccGaps,
      cotmAlignment: di.cotmAlignment,
      actionItems: di.actionItems.map((ai) => {
        const dueDate = new Date(now);
        dueDate.setDate(dueDate.getDate() + ai.dueDateOffset);
        return {
          action: ai.action,
          owner: ai.owner,
          dueDate,
        };
      }),
    };
  });
  await DealInspection.insertMany(dealInspectionDocs);

  // Create forecasts
  await Forecast.insertMany(forecastsData);

  // Create mutual action plans
  const mutualActionPlanDocs = mutualActionPlansData.map((map) => {
    const targetCloseDate = new Date(now);
    targetCloseDate.setDate(targetCloseDate.getDate() + map.targetCloseDateOffset);

    return {
      opportunityId: opportunities[map.opportunityIndex]._id,
      targetCloseDate,
      milestones: map.milestones.map((m) => {
        const targetDate = new Date(now);
        targetDate.setDate(targetDate.getDate() + m.targetDateOffset);

        const milestone: Record<string, unknown> = {
          name: m.name,
          targetDate,
          owner: m.owner,
          status: m.status,
          dependencies: m.dependencies,
        };

        if (m.actualDateOffset !== undefined) {
          const actualDate = new Date(now);
          actualDate.setDate(actualDate.getDate() + m.actualDateOffset);
          milestone.actualDate = actualDate;
        }

        return milestone;
      }),
    };
  });
  await MutualActionPlan.insertMany(mutualActionPlanDocs);

  // Create win/loss analyses
  const winLossDocs = winLossData.map((wl) => ({
    opportunityId: opportunities[wl.opportunityIndex]._id,
    outcome: wl.outcome,
    primaryReason: wl.primaryReason,
    competitor: wl.competitor,
    meddpiccGapsAtLoss: wl.meddpiccGapsAtLoss,
    cotmRetrospective: wl.cotmRetrospective,
    lessonsLearned: wl.lessonsLearned,
  }));
  await WinLoss.insertMany(winLossDocs);

  return {
    accounts: accounts.length,
    contacts: contacts.length,
    opportunities: opportunities.length,
    meetings: meetingDocs.length,
    activities: activityDocs.length,
    coachingSessions: coachingSessionDocs.length,
    dealInspections: dealInspectionDocs.length,
    forecasts: forecastsData.length,
    mutualActionPlans: mutualActionPlanDocs.length,
    valueCards: valueCardsData.length,
    winLossAnalyses: winLossDocs.length,
  };
}
