// =====================================================================
// VERIFIED PORTFOLIO DATA — Harsh Rakesh Jadhav (Shadow Monarch System)
// All claims, repos, and metrics are strictly sourced from the user's
// uploaded files and public GitHub repositories (whitehat-coder01).
// =====================================================================
import imgOpsPilot from '../assets/projects/opspilot-ai.jpg';
import imgGridSense from '../assets/projects/gridsense.jpg';
import imgAwsPipeline from '../assets/projects/aws-pipeline.jpg';
import imgLendingRisk from '../assets/projects/lending-risk.jpg';
import imgUpiSystem from '../assets/projects/upi-system.jpg';
import imgSortPath from '../assets/projects/sortpath-studio.jpg';
import imgCareCost from '../assets/projects/carecost.jpg';
import imgNeonHunterAvatar from '../assets/neon-hunter-avatar.jpg';
import imgNeonHunterHQ from '../assets/neon-hunter-avatar-hq.webp';
import imgNeonHunterDepth from '../assets/neon-hunter-depth.png';
import imgHarshPortrait from '../assets/harsh-portrait.webp';
import imgHarshDepth from '../assets/harsh-depth.png';

export const SITE_CONFIG = {
  fullName: 'Harsh Rakesh Jadhav',
  displayName: 'HARSH JADHAV',
  title: 'AI/ML ENGINEER | DATA ENGINEER',
  subtitle: 'AI/ML Engineer | Data Engineer | Computer Engineering Graduate',
  tagline: 'Transforming Data Into Intelligence.',
  secondaryTagline: 'Every challenge is another level to conquer.',
  hunterRank: 'S-RANK',
  location: 'Mumbai, India',
  github: 'https://github.com/whitehat-coder01',
  linkedin: 'https://www.linkedin.com/in/harsh-jadhav-9a4242343/',
  email: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'harsh2003jadhav@gmail.com',
  // Optional Formspree endpoint (e.g. https://formspree.io/f/xxxxxxx)
  formspreeEndpoint: (import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined) || '',
  resumeUrl: `${import.meta.env.BASE_URL}Harsh_Jadhav_AI_ML_Engineer_Resume.pdf`,
  hunterAvatar: imgNeonHunterAvatar,
  hunterAvatarHQ: imgNeonHunterHQ,
  hunterAvatarDepth: imgNeonHunterDepth,
  portrait: imgHarshPortrait,
  portraitDepth: imgHarshDepth,
};

export const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'achievements', label: 'ACHIEVEMENTS' },
  { id: 'education', label: 'EDUCATION' },
  { id: 'contact', label: 'CONTACT' },
] as const;

export const HUNTER_STATUS_FIELDS = [
  { label: 'HUNTER STATUS', value: 'S-RANK' },
  { label: 'PLAYER PROFILE', value: 'HARSH JADHAV' },
  { label: 'CLASS', value: 'AI/ML ENGINEER | DATA ENGINEER' },
  { label: 'SPECIALIZATION', value: 'AI · ML · DATA ENGINEERING' },
  { label: 'EDUCATION', value: 'B.E. COMPUTER ENGG · PGCP-DBDA' },
  { label: 'GUILD BASE', value: 'MUMBAI, INDIA' },
];

export const ABOUT_CONTENT = {
  intro: [
    'I am a Computer Engineering graduate currently pursuing CDAC PGCP-DBDA, with a strong interest in Artificial Intelligence, Machine Learning, and Data Engineering.',
    'I enjoy solving real-world problems using technology, building intelligent applications, and developing data-driven systems — from streaming pipelines and cloud data workflows to analytics and agentic AI platforms.',
    'My goal is to build scalable and intelligent solutions that transform raw data into meaningful insights.',
  ],
  careerDirection:
    'Seeking opportunities to contribute as an AI/ML Engineer, Data Engineer, or Analytics Engineer — building reliable data infrastructure, practical ML models, and thoughtful agentic AI workflows.',
  objective:
    'Transform raw data into dependable pipelines and intelligent systems that solve real operational and analytical problems.',
  interests: [
    'Python',
    'Machine Learning',
    'Artificial Intelligence',
    'Data Engineering',
    'Big Data Technologies',
    'SQL',
    'Cloud Computing',
    'Data Analytics',
    'Agentic AI',
  ],
};

// ---------------- SKILL TREE ----------------
export type SkillLevel = 'practical' | 'familiar' | 'learning';

export interface SkillNode {
  id: string;
  name: string;
  categoryId: string;
  level: SkillLevel;
  description: string;
  linkedProjects: string[];
}

export interface SkillBranch {
  id: string;
  title: string;
  shortTitle: string;
  color: 'cyan' | 'blue' | 'violet' | 'indigo' | 'sky';
  summary: string;
  angleDeg: number; // radial layout angle in desktop Skill Tree
  skills: SkillNode[];
}

export const LEVEL_META: Record<SkillLevel, { label: string; short: string; className: string }> = {
  practical: {
    label: 'Applied in Projects',
    short: 'PRACTICAL',
    className: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/12',
  },
  familiar: {
    label: 'Foundational Knowledge',
    short: 'FOUNDATIONAL',
    className: 'text-indigo-300 border-indigo-400/40 bg-indigo-500/12',
  },
  learning: {
    label: 'Currently Learning',
    short: 'LEARNING',
    className: 'text-violet-300 border-violet-400/40 bg-violet-500/15',
  },
};

export const SKILL_BRANCHES: SkillBranch[] = [
  {
    id: 'programming',
    title: 'PROGRAMMING',
    shortTitle: 'CODE',
    color: 'cyan',
    summary: 'Core languages and relational querying powering pipelines, backends, and experiments.',
    angleDeg: -144,
    skills: [
      {
        id: 'python',
        name: 'Python',
        categoryId: 'programming',
        level: 'practical',
        description: 'Primary language across data pipelines, ML experiments, FastAPI/Flask services, and automated testing.',
        linkedProjects: ['OpsPilot AI', 'GridSense', 'AWS E-commerce Data Pipeline', 'CareCost', 'UPI Transaction Management System'],
      },
      {
        id: 'sql',
        name: 'SQL',
        categoryId: 'programming',
        level: 'practical',
        description: 'Relational queries, joins, aggregations, schema modeling, and analytical querying with Athena, PostgreSQL, and MySQL.',
        linkedProjects: ['AWS E-commerce Data Pipeline', 'UPI Transaction Management System', 'SortPath Visual Studio', 'OpsPilot AI'],
      },
      {
        id: 'c',
        name: 'C',
        categoryId: 'programming',
        level: 'familiar',
        description: 'Core programming fundamentals, pointers, memory awareness, and algorithmic problem-solving from Computer Engineering.',
        linkedProjects: [],
      },
      {
        id: 'cpp',
        name: 'C++',
        categoryId: 'programming',
        level: 'familiar',
        description: 'Object-oriented foundations, STL usage, and data structures & algorithms coursework.',
        linkedProjects: [],
      },
      {
        id: 'javascript',
        name: 'JavaScript',
        categoryId: 'programming',
        level: 'practical',
        description: 'Interactive frontends, DOM/Canvas visualizations, and React component architecture.',
        linkedProjects: ['SortPath Visual Studio', 'OpsPilot AI'],
      },
    ],
  },
  {
    id: 'ai-ml',
    title: 'AI / ML',
    shortTitle: 'AI / ML',
    color: 'violet',
    summary: 'Predictive modeling, evaluation rigor, generative AI exploration, and agentic workflows.',
    angleDeg: -72,
    skills: [
      {
        id: 'ml',
        name: 'Machine Learning',
        categoryId: 'ai-ml',
        level: 'practical',
        description: 'Supervised regression and classification, preprocessing, feature engineering, cross-validation, and honest model evaluation (scikit-learn, Isolation Forest).',
        linkedProjects: ['CareCost', 'GridSense'],
      },
      {
        id: 'dl',
        name: 'Deep Learning',
        categoryId: 'ai-ml',
        level: 'learning',
        description: 'Neural network fundamentals, architectures, activation functions, training loops, and optimization.',
        linkedProjects: ['CareCost'],
      },
      {
        id: 'genai',
        name: 'Generative AI',
        categoryId: 'ai-ml',
        level: 'learning',
        description: 'Prompt engineering, generative workflows, and responsible application of AI systems (Google AI Essentials & Forage simulations).',
        linkedProjects: ['OpsPilot AI'],
      },
      {
        id: 'nlp',
        name: 'NLP',
        categoryId: 'ai-ml',
        level: 'learning',
        description: 'Foundational exploration of text processing, embeddings, and retrieval-oriented representations.',
        linkedProjects: [],
      },
      {
        id: 'llms',
        name: 'LLMs',
        categoryId: 'ai-ml',
        level: 'learning',
        description: 'Studying large language model prompting patterns, RAG concepts, and tool-use orchestration.',
        linkedProjects: ['OpsPilot AI'],
      },
      {
        id: 'agentic-ai',
        name: 'Agentic AI',
        categoryId: 'ai-ml',
        level: 'learning',
        description: 'Designing agent-assisted investigation and remediation workflows with human-in-the-loop review.',
        linkedProjects: ['OpsPilot AI'],
      },
      {
        id: 'artificial-intelligence',
        name: 'Artificial Intelligence',
        categoryId: 'ai-ml',
        level: 'practical',
        description: 'Foundational AI problem framing, anomaly detection, intelligent automation, and responsible system design.',
        linkedProjects: ['OpsPilot AI', 'GridSense'],
      },
      {
        id: 'data-science',
        name: 'Data Science',
        categoryId: 'ai-ml',
        level: 'practical',
        description: 'Exploratory analysis, statistical hypothesis testing, visualization, and reproducible predictive modeling.',
        linkedProjects: ['CareCost', 'Consumer Lending Risk Insights'],
      },
    ],
  },
  {
    id: 'data-eng',
    title: 'DATA ENGINEERING',
    shortTitle: 'DATA ENG',
    color: 'blue',
    summary: 'Streaming ingestion, distributed transformation, data quality, and hot/cold storage.',
    angleDeg: 0,
    skills: [
      {
        id: 'spark',
        name: 'Apache Spark',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'Distributed data processing and batch/stream transformation using PySpark.',
        linkedProjects: ['GridSense'],
      },
      {
        id: 'kafka',
        name: 'Kafka',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'Distributed event streaming, multi-partition topics, replication, manual offset commits, and telemetry ingestion.',
        linkedProjects: ['GridSense', 'OpsPilot AI'],
      },
      {
        id: 'etl',
        name: 'ETL',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'Extract, validate, deduplicate, transform, quarantine, and load workflows for analytical readiness.',
        linkedProjects: ['AWS E-commerce Data Pipeline', 'GridSense', 'OpsPilot AI'],
      },
      {
        id: 'pipelines',
        name: 'Data Pipelines',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'End-to-end event-driven and batch pipelines with idempotency keys, Bronze/Silver/Gold Parquet layers, and observability.',
        linkedProjects: ['AWS E-commerce Data Pipeline', 'GridSense', 'OpsPilot AI'],
      },
      {
        id: 'bigdata',
        name: 'Big Data',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'Core PGCP-DBDA focus covering high-volume ingestion, distributed processing, Redis hot state, and Parquet lakes.',
        linkedProjects: ['GridSense', 'AWS E-commerce Data Pipeline'],
      },
      {
        id: 'db-mgmt',
        name: 'Database Management',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'Relational schema design, transactions, constraints, and querying across MySQL, PostgreSQL, and DynamoDB.',
        linkedProjects: ['UPI Transaction Management System', 'OpsPilot AI', 'AWS E-commerce Data Pipeline'],
      },
      {
        id: 'data-processing',
        name: 'Data Processing',
        categoryId: 'data-eng',
        level: 'practical',
        description: 'Batch and real-time cleaning, deduplication, schema validation, and Parquet transformation pipelines.',
        linkedProjects: ['GridSense', 'AWS E-commerce Data Pipeline'],
      },
    ],
  },
  {
    id: 'cloud',
    title: 'CLOUD',
    shortTitle: 'CLOUD',
    color: 'indigo',
    summary: 'Event-driven AWS building blocks and unified lakehouse platforms.',
    angleDeg: 72,
    skills: [
      {
        id: 'aws',
        name: 'AWS',
        categoryId: 'cloud',
        level: 'learning',
        description: 'Cloud engineering foundations including IAM concepts, SQS, SNS, CloudWatch, DynamoDB, and Athena (tested with Moto).',
        linkedProjects: ['AWS E-commerce Data Pipeline'],
      },
      {
        id: 's3',
        name: 'S3',
        categoryId: 'cloud',
        level: 'practical',
        description: 'Object storage for raw/processed analytical datasets, logs, and quarantined invalid records.',
        linkedProjects: ['AWS E-commerce Data Pipeline', 'OpsPilot AI'],
      },
      {
        id: 'lambda',
        name: 'Lambda',
        categoryId: 'cloud',
        level: 'practical',
        description: 'Serverless event processing for schema validation, deduplication, and quarantine routing.',
        linkedProjects: ['AWS E-commerce Data Pipeline'],
      },
      {
        id: 'kinesis',
        name: 'Kinesis',
        categoryId: 'cloud',
        level: 'practical',
        description: 'Streaming event ingestion for near-real-time eCommerce order events.',
        linkedProjects: ['AWS E-commerce Data Pipeline'],
      },
      {
        id: 'databricks',
        name: 'Databricks',
        categoryId: 'cloud',
        level: 'learning',
        description: 'Exploring unified lakehouse workflows for distributed analytics and ML engineering.',
        linkedProjects: [],
      },
    ],
  },
  {
    id: 'tools',
    title: 'TOOLS',
    shortTitle: 'TOOLS',
    color: 'sky',
    summary: 'Modern developer, API, containerization, and analytics tooling.',
    angleDeg: 144,
    skills: [
      {
        id: 'git',
        name: 'Git',
        categoryId: 'tools',
        level: 'practical',
        description: 'Version control, branching workflows, and collaborative project management.',
        linkedProjects: ['OpsPilot AI', 'GridSense', 'AWS E-commerce Data Pipeline', 'CareCost'],
      },
      {
        id: 'github',
        name: 'GitHub',
        categoryId: 'tools',
        level: 'practical',
        description: 'Hosting public engineering repositories, documentation, and team collaboration.',
        linkedProjects: ['GridSense', 'AWS E-commerce Data Pipeline', 'CareCost', 'Consumer Lending Risk Insights', 'UPI Transaction Management System'],
      },
      {
        id: 'docker',
        name: 'Docker',
        categoryId: 'tools',
        level: 'practical',
        description: 'Containerized local stacks via Docker Compose for Kafka, Redis, FastAPI, PostgreSQL, and simulators.',
        linkedProjects: ['GridSense', 'OpsPilot AI'],
      },
      {
        id: 'react',
        name: 'React',
        categoryId: 'tools',
        level: 'practical',
        description: 'Building interactive web UIs, algorithm visualizers, and real-time operational dashboards.',
        linkedProjects: ['SortPath Visual Studio', 'OpsPilot AI'],
      },
      {
        id: 'fastapi',
        name: 'FastAPI',
        categoryId: 'tools',
        level: 'practical',
        description: 'High-performance Python backends and WebSocket streaming APIs for live telemetry.',
        linkedProjects: ['GridSense', 'OpsPilot AI'],
      },
      {
        id: 'powerbi',
        name: 'Power BI',
        categoryId: 'tools',
        level: 'learning',
        description: 'Business intelligence dashboards and visual storytelling for analytical reporting.',
        linkedProjects: [],
      },
    ],
  },
];

// ---------------- QUEST ARCHIVE (PROJECTS) ----------------
export interface ArchNode {
  label: string;
  sub: string;
  accent?: 'cyan' | 'violet' | 'blue' | 'indigo';
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectQuest {
  id: string;
  questNo: string;
  rank: 'S' | 'A' | 'B';
  title: string;
  categoryLabel: string;
  filterKey: 'ai-ml' | 'big-data' | 'cloud' | 'analytics' | 'software';
  image: string;
  summary: string;
  problem: string;
  solution: string;
  technologies: string[];
  contribution: string;
  implementationDetails: string[];
  honestNote?: string;
  recordedMetrics?: ProjectMetric[];
  archFlow: ArchNode[];
  githubUrl: string | null;
  githubLabel: string;
  liveUrl: string | null;
  featuredOrder: number;
}

export const PROJECT_FILTERS = [
  { id: 'all', label: 'ALL QUESTS' },
  { id: 'ai-ml', label: 'AI / ML & AGENTIC' },
  { id: 'big-data', label: 'BIG DATA' },
  { id: 'cloud', label: 'CLOUD' },
  { id: 'analytics', label: 'ANALYTICS' },
  { id: 'software', label: 'SOFTWARE & ALGO' },
] as const;

export const PROJECTS: ProjectQuest[] = [
  {
    id: 'opspilot-ai',
    questNo: '01',
    rank: 'S',
    title: 'OpsPilot AI',
    categoryLabel: 'Agentic AI | DataOps | FinOps',
    filterKey: 'ai-ml',
    image: imgOpsPilot,
    summary:
      'An intelligent autonomous DataOps and FinOps platform designed to monitor data infrastructure, identify pipeline failures, perform root-cause analysis, monitor data quality, and support intelligent remediation.',
    problem:
      'Modern data infrastructure often fails silently through broken pipelines, schema or quality drift, and unexpected cloud spend spikes. Manual triage and ad-hoc root-cause analysis slow down operations teams.',
    solution:
      'OpsPilot AI unifies pipeline telemetry, automated data quality validation, record quarantine, incident tracking, cloud cost visibility, and agent-assisted investigation workflows inside a single operational dashboard.',
    technologies: ['Python', 'FastAPI', 'Kafka', 'PostgreSQL', 'Redis', 'Docker', 'React', 'S3-Compatible Storage'],
    contribution:
      'Designed the monitoring and data-quality validation workflow, implemented ingestion and quarantine logic, built the operations dashboard concept, and integrated the agent-based root-cause investigation flow.',
    implementationDetails: [
      'Telemetry and infrastructure events enter through a Kafka-backed ingestion layer.',
      'FastAPI processes telemetry, executes data-quality validation rules, and persists operational state in PostgreSQL.',
      'Redis holds low-latency state for active incidents and quarantine queues.',
      'Agent-based workflow assists with investigation planning, tool checks, and remediation proposals under human review.',
      'React frontend surfaces pipeline health, incidents, data quality status, and FinOps cost monitoring.',
    ],
    honestNote:
      'Agentic capabilities are designed to assist engineers by proposing root causes and remediation steps rather than executing unreviewed destructive actions. No standalone public repo link is published yet — links to GitHub profile.',
    archFlow: [
      { label: 'Telemetry', sub: 'Pipelines & Infra', accent: 'cyan' },
      { label: 'Kafka Bus', sub: 'Event Ingestion', accent: 'blue' },
      { label: 'FastAPI', sub: 'Validation & Agent', accent: 'violet' },
      { label: 'PG + Redis', sub: 'State & Quarantine', accent: 'indigo' },
      { label: 'React UI', sub: 'DataOps & FinOps', accent: 'cyan' },
    ],
    githubUrl: 'https://github.com/whitehat-coder01',
    githubLabel: 'View GitHub Profile',
    liveUrl: null,
    featuredOrder: 1,
  },
  {
    id: 'gridsense',
    questNo: '02',
    rank: 'S',
    title: 'GridSense',
    categoryLabel: 'Big Data | Real-Time Processing | AI',
    filterKey: 'big-data',
    image: imgGridSense,
    summary:
      'A smart grid and EV charging analytics platform built with real-time telemetry ingestion, stream processing, hot/cold storage separation, live WebSocket dashboards, and anomaly detection.',
    problem:
      'Smart grids and EV charging stations emit continuous telemetry with noise, late arrivals, and duplicate events. Batch-only processing hides real-time load hotspots and anomalies when operators need immediate visibility.',
    solution:
      'GridSense ingests live meter_reading and charger_event streams via Kafka, guarantees idempotent processing with Redis, separates hot state from Bronze/Silver/Gold Parquet storage, streams updates over WebSockets, and runs Isolation Forest anomaly detection.',
    technologies: ['Python', 'Apache Kafka', 'Redis', 'FastAPI', 'WebSockets', 'Docker Compose', 'Parquet', 'Isolation Forest'],
    contribution:
      'Team project (GridSense---team4). Contributed to the Kafka ingestion & streaming ETL architecture, validation/deduplication logic, hot/cold storage split, and anomaly-detection monitoring integration.',
    implementationDetails: [
      'Kafka topics configured with 3 partitions, replication factor 3, acks=all, and min ISR 2 for broker fault tolerance.',
      'Manual consumer offset commits execute only after both Redis AOF hot state and Bronze storage writes succeed.',
      'Redis event-ID guard ensures idempotent replay after worker restarts.',
      'Daily batch ETL promotes Bronze records into Silver/Gold Parquet layers alongside a versioned Isolation Forest model.',
      'FastAPI pushes live updates over WebSockets to both Grid Operations (/ops) and Customer Energy (/consumer) dashboards without polling.',
      'Includes configurable event simulator modeling noise, out-of-order timestamps, duplicates, and a peak-mode Kharghar transformer hotspot.',
    ],
    honestNote:
      'Live telemetry is generated by a configurable simulator sampling charger session values from caltech_ev_sessions.csv — designed for containerized local Docker Compose execution.',
    archFlow: [
      { label: 'Simulator', sub: 'Meters & EV Events', accent: 'cyan' },
      { label: 'Kafka (RF3)', sub: '3-Partition Topics', accent: 'blue' },
      { label: 'Stream Worker', sub: 'Validate & Dedup', accent: 'indigo' },
      { label: 'Redis + Lake', sub: 'Hot AOF / Parquet', accent: 'violet' },
      { label: 'FastAPI WS', sub: 'Live Ops + IF Model', accent: 'cyan' },
    ],
    githubUrl: 'https://github.com/whitehat-coder01/GridSense---team4',
    githubLabel: 'View Repository',
    liveUrl: null,
    featuredOrder: 2,
  },
  {
    id: 'aws-ecommerce-data-pipeline',
    questNo: '03',
    rank: 'A',
    title: 'AWS E-commerce Data Pipeline',
    categoryLabel: 'Cloud Data Engineering',
    filterKey: 'cloud',
    image: imgAwsPipeline,
    summary:
      'An event-driven AWS data pipeline that ingests eCommerce order events, validates records, prevents duplicates with DynamoDB idempotency, quarantines bad payloads, and prepares clean data for Athena SQL analytics.',
    problem:
      'High-frequency eCommerce order streams contain duplicate deliveries, malformed payloads, and schema issues that silently corrupt downstream analytics and inflate storage costs.',
    solution:
      'A decoupled serverless pipeline ingesting events through Kinesis, processing via Lambda, enforcing idempotency in DynamoDB, routing failures to SQS and quarantine S3 prefixes, and alerting via CloudWatch and SNS.',
    technologies: ['Python', 'Boto3', 'AWS Kinesis', 'AWS Lambda', 'Amazon S3', 'DynamoDB', 'Athena', 'SQS', 'CloudWatch', 'SNS', 'Pytest', 'Moto'],
    contribution:
      'Architected the event-driven ingestion flow, implemented schema validation, DynamoDB idempotency ledger, quarantine routing, and wrote automated tests using Pytest and Moto.',
    implementationDetails: [
      'Amazon Kinesis Data Streams ingests incoming order events in near real time.',
      'AWS Lambda validates records against schema rules and prevents duplicate writes using a DynamoDB order ledger.',
      'Invalid records are isolated into S3 quarantine storage; processing failures route to Amazon SQS.',
      'Valid clean records land in S3 structured for analytical querying through Amazon Athena.',
      'CloudWatch logging and SNS notifications provide pipeline observability and failure alerts.',
    ],
    honestNote:
      'Repository README documents 21 passing automated tests executed locally via Pytest and Moto (mocked AWS services) — verifying pipeline logic rather than a live production AWS deployment.',
    archFlow: [
      { label: 'Kinesis', sub: 'Order Stream', accent: 'cyan' },
      { label: 'AWS Lambda', sub: 'Validate & Dedup', accent: 'blue' },
      { label: 'DynamoDB', sub: 'Idempotency Ledger', accent: 'indigo' },
      { label: 'S3 + SQS', sub: 'Clean / Quarantine', accent: 'violet' },
      { label: 'Athena', sub: 'SQL Analytics', accent: 'cyan' },
    ],
    githubUrl: 'https://github.com/whitehat-coder01/aws-ecommerce-data-pipeline',
    githubLabel: 'View Repository',
    liveUrl: null,
    featuredOrder: 3,
  },
  {
    id: 'consumer-lending-risk-insights',
    questNo: '04',
    rank: 'A',
    title: 'Consumer Lending Risk Insights',
    categoryLabel: 'Data Science | Analytics',
    filterKey: 'analytics',
    image: imgLendingRisk,
    summary:
      'A business-analytics and statistical EDA case study examining consumer lending applicant profiles, historical loan behavior, and payment-difficulty associations using rigorous hypothesis testing.',
    problem:
      'Consumer lenders must balance credit losses against rejecting creditworthy applicants. Raw historical lending records require disciplined cleaning and statistical testing before informing portfolio review.',
    solution:
      'An end-to-end exploratory analytics workflow profiling applicant, previous-loan, and metadata datasets — applying both parametric and non-parametric tests to surface statistically backed portfolio observations.',
    technologies: ['Python', 'Jupyter Notebook', 'Statistical Testing', 'EDA', 'Data Cleaning', 'Data Visualization'],
    contribution:
      'Executed the full exploratory data analysis pipeline — data profiling, cleaning, parametric/non-parametric hypothesis testing, visualizations, and portfolio-level recommendations.',
    implementationDetails: [
      'Profiles supplied applicant records, previous-loan history, and metadata schemas.',
      'Performs systematic data cleaning and missing-value diagnostics prior to testing.',
      "Applies Welch's t-test for group mean comparisons where variance differs.",
      'Applies Mann–Whitney U non-parametric tests for skewed distributions.',
      'Uses Chi-square tests to evaluate associations between categorical lending attributes.',
    ],
    honestNote:
      'Per the repository README, this is strictly an exploratory and historical Business Analytics (EDA) case study. It does NOT train a predictive credit-scoring model, classify individual applicants, or establish causal drivers of default.',
    archFlow: [
      { label: 'Raw Datasets', sub: 'Applicants & Loans', accent: 'cyan' },
      { label: 'Data Cleaning', sub: 'Profiling & Prep', accent: 'blue' },
      { label: 'Stat Testing', sub: 'Welch / MWU / Chi²', accent: 'violet' },
      { label: 'Visual EDA', sub: 'Portfolio Patterns', accent: 'indigo' },
      { label: 'Insights', sub: 'Review Strategy', accent: 'cyan' },
    ],
    githubUrl: 'https://github.com/whitehat-coder01/Consumer-Lending-Risk-Insights-Through-Data-Driven-Analytics',
    githubLabel: 'View Repository',
    liveUrl: null,
    featuredOrder: 4,
  },
  {
    id: 'upi-transaction-management',
    questNo: '05',
    rank: 'B',
    title: 'UPI Transaction Management System',
    categoryLabel: 'Python | Backend | Database',
    filterKey: 'software',
    image: imgUpiSystem,
    summary:
      'A simplified Unified Payments Interface (UPI) backend and relational database management system supporting user registration, bank account linking, PIN management, and peer-to-peer transactions.',
    problem:
      'Payments-style workflows require well-normalized relational schemas, safe credential management, and accurate transaction accounting across linked user accounts.',
    solution:
      'Built a clean Python Flask application backed by a relational DBMS that models users, bank accounts, UPI credentials, and peer-to-peer transaction records.',
    technologies: ['Python', 'Flask', 'Relational DBMS', 'SQL'],
    contribution:
      'Designed the relational database schema, implemented Flask backend request flows, and built user account, bank linking, PIN management, and transaction operations.',
    implementationDetails: [
      'Normalized relational tables storing users, linked bank accounts, UPI credentials, and transaction logs.',
      'User registration flow with basic validation and account initialization.',
      'Bank account linking associating financial accounts with registered users.',
      'UPI PIN setup/verification flow for authorizing peer-to-peer transfers.',
      'Transaction handling recording debit/credit updates against linked accounts.',
    ],
    honestNote:
      'Educational DBMS and backend engineering project — simulates core UPI data flows and is not connected to real banking rails or NPCI infrastructure.',
    archFlow: [
      { label: 'Web UI', sub: 'Flask Templates', accent: 'cyan' },
      { label: 'Flask Routes', sub: 'Auth & Validation', accent: 'blue' },
      { label: 'PIN Layer', sub: 'Credential Check', accent: 'violet' },
      { label: 'TXN Engine', sub: 'P2P Transfer Logic', accent: 'indigo' },
      { label: 'RDBMS', sub: 'Relational Schema', accent: 'cyan' },
    ],
    githubUrl: 'https://github.com/whitehat-coder01/UPI-Transaction-Management-System',
    githubLabel: 'View Repository',
    liveUrl: null,
    featuredOrder: 5,
  },
  {
    id: 'sortpath-visual-studio',
    questNo: '06',
    rank: 'B',
    title: 'SortPath Visual Studio',
    categoryLabel: 'Algorithms | React | Data Structures',
    filterKey: 'software',
    image: imgSortPath,
    summary:
      'An interactive educational platform for visualizing sorting and pathfinding algorithms step by step — making abstract data structures and graph traversal tangible.',
    problem:
      'Core algorithms like Quick Sort, Dijkstra, and A* are often studied purely as static pseudocode, making node expansion, swaps, and heuristic trade-offs harder to intuit.',
    solution:
      'An interactive React studio with a step-based animation engine for sorting comparisons and live grid-based pathfinding, plus side-by-side comparison controls and SQL-backed scenario saving.',
    technologies: ['React', 'JavaScript', 'HTML', 'CSS', 'SQL'],
    contribution:
      'Designed the step-emitting animation architecture, implemented sorting and pathfinding visualizers (Dijkstra & A*), and built the interactive comparison interface.',
    implementationDetails: [
      'Sorting visualizers animate Bubble Sort, Quick Sort, and Linear Sort step by step.',
      'Pathfinding engine renders grid traversal for Dijkstra and A* algorithms in real time.',
      'Side-by-side comparison interface helps learners observe trade-offs between algorithms.',
      'SQL persistence layer supports saving configured scenarios.',
    ],
    honestNote:
      'No separate public GitHub repository URL is currently linked for this project — omitted intentionally rather than inventing a link.',
    archFlow: [
      { label: 'User Controls', sub: 'Grid / Array Config', accent: 'cyan' },
      { label: 'Algo Engine', sub: 'Sort / Dijkstra / A*', accent: 'violet' },
      { label: 'Step Queue', sub: 'Comparisons & Swaps', accent: 'blue' },
      { label: 'React Canvas', sub: 'Visual Playback', accent: 'cyan' },
      { label: 'SQL Store', sub: 'Saved Scenarios', accent: 'indigo' },
    ],
    githubUrl: null,
    githubLabel: 'Repository Pending',
    liveUrl: null,
    featuredOrder: 6,
  },
  {
    id: 'carecost',
    questNo: '07',
    rank: 'A',
    title: 'CareCost (Bonus Raid)',
    categoryLabel: 'Machine Learning | Hackathon | Case Study',
    filterKey: 'ai-ml',
    image: imgCareCost,
    summary:
      'A disciplined ML Case Study Hackathon project (Team 4) modeling health insurance claim costs and hospitalisation probability with leak-free 5-fold cross-validation, boosting comparisons, error analysis, and a Streamlit app.',
    problem:
      'Estimating healthcare claim amounts and hospitalisation likelihood from applicant attributes requires careful leakage prevention, model comparison across families, and honest reporting of subgroup limits.',
    solution:
      'Full reproducible ML pipeline comparing regression, tree/bagging, AdaBoost, XGBoost, and ANN models with fold-local preprocessing, CV grid tuning, error diagnostics, a model card, and an interactive Streamlit interface.',
    technologies: ['Python', 'Pandas', 'NumPy', 'scikit-learn', 'XGBoost', 'Jupyter', 'Streamlit'],
    contribution:
      'Team 4 hackathon build. Worked through EDA, leak-free preprocessing, regression & classification experimentation, model evaluation, documentation, and Streamlit presentation.',
    implementationDetails: [
      'Fold-local preprocessing strictly fit on training rows across 5 stratified outer folds (3,200 development rows).',
      'Evaluated regression families, trees & bagging, AdaBoost (patience 20 staged selection), XGBoost (early_stopping_rounds=25), and ANN learning curves.',
      'Recorded residual diagnostics, calibration, precision–recall, subgroup metrics, and permutation importance on the 800-row holdout.',
      'Packaged predictions, wellness flag, and illustrative comparison inside streamlit_app.py.',
    ],
    recordedMetrics: [
      { label: 'Holdout Rows', value: '800' },
      { label: 'Regression R²', value: '0.6870' },
      { label: 'RMSE', value: '₹48.644K' },
      { label: 'MAE', value: '₹21.637K' },
      { label: 'ROC-AUC', value: '0.7406' },
      { label: '5-Fold CV AUC', value: '0.746 ± 0.020' },
    ],
    honestNote:
      'Metrics shown are recorded offline experimental outputs from the CareCost hackathon study on the supplied dataset — not live production predictions or guaranteed real-world performance.',
    archFlow: [
      { label: 'EDA & Audit', sub: '3 Supplied Files', accent: 'cyan' },
      { label: 'Fold-Local Prep', sub: 'Leak-Free Pipelines', accent: 'blue' },
      { label: 'Model Families', sub: 'Reg / Tree / Boost / ANN', accent: 'violet' },
      { label: 'Evaluation', sub: '5-Fold CV + Holdout', accent: 'indigo' },
      { label: 'Streamlit App', sub: 'Model Card & UI', accent: 'cyan' },
    ],
    githubUrl: 'https://github.com/whitehat-coder01/CareCost',
    githubLabel: 'View Repository',
    liveUrl: null,
    featuredOrder: 7,
  },
];

// ---------------- SHADOW ARMY (EXPERIENCE & ACHIEVEMENTS) ----------------
export interface AchievementItem {
  id: string;
  phase: string;
  badge: string;
  title: string;
  organization: string;
  period: string;
  summary: string;
  highlights: string[];
  accent: 'cyan' | 'violet' | 'blue';
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'cdac-journey',
    phase: 'CURRENT ARC',
    badge: 'LEVEL UP',
    title: 'CDAC PGCP-DBDA Specialization',
    organization: 'Centre for Development of Advanced Computing (C-DAC)',
    period: '2026 — 2027 (In Progress)',
    summary:
      'Intensive post-graduate training focused on Data Science, Big Data Engineering, Distributed Processing, Machine Learning, Databases, and Cloud Analytics.',
    highlights: [
      'Hands-on work spanning Kafka, PySpark, ETL pipelines, Redis, Docker, and analytical databases.',
      'Translating theoretical ML and statistics into reproducible end-to-end projects.',
    ],
    accent: 'cyan',
  },
  {
    id: 'cdac-team-lead',
    phase: 'LEADERSHIP',
    badge: 'COMMANDER',
    title: 'Big Data Batch Team Lead',
    organization: 'CDAC Kharghar Big Data Batch',
    period: 'Current Batch',
    summary:
      'Serving as Team Lead coordinating peers across big data labs, engineering projects, and technical collaboration.',
    highlights: [
      'Facilitating alignment and coordination on team deliverables such as GridSense.',
      'Supporting collaborative debugging and peer learning across the batch.',
    ],
    accent: 'violet',
  },
  {
    id: 'hackathon',
    phase: 'RAID EVENT',
    badge: 'QUEST COMPLETED',
    title: 'ML Case Study Hackathon Participant',
    organization: 'CareCost — Team 4',
    period: 'Hackathon Build',
    summary:
      'Competed in a structured Machine Learning Case Study Hackathon strictly using organizer-supplied datasets to deliver both regression and classification models plus error analysis.',
    highlights: [
      'Implemented leak-free 5-fold CV pipelines, model card documentation, and Streamlit interface.',
      'Practiced transparent evaluation reporting including subgroup diagnostics and study limits.',
    ],
    accent: 'blue',
  },
  {
    id: 'student-council-treasurer',
    phase: 'CAMPUS LEADERSHIP',
    badge: 'OFFICER',
    title: 'Student Council Club Treasurer',
    organization: 'University of Mumbai',
    period: 'Undergraduate Tenure',
    summary:
      'Managed club finances responsibly — handling budgeting, expense tracking, and transparent reporting to enable student technical and cultural activities.',
    highlights: [
      'Maintained clear financial accountability and structured planning across events.',
      'Collaborated with faculty and student organizers to execute initiatives smoothly.',
    ],
    accent: 'cyan',
  },
  {
    id: 'nss-service',
    phase: 'COMMUNITY SERVICE',
    badge: 'HONOR',
    title: 'National Service Scheme (NSS) Member',
    organization: 'NSS — 2 Years',
    period: '2-Year Service',
    summary:
      'Contributed two years of active community service alongside Computer Engineering studies — organizing initiatives and working across diverse teams.',
    highlights: [
      'Demonstrated long-term commitment, discipline, and grassroots teamwork.',
      'Balanced civic responsibility with technical growth.',
    ],
    accent: 'violet',
  },
  {
    id: 'technical-milestones',
    phase: 'SKILL PROGRESSION',
    badge: 'EVOLUTION',
    title: 'Technical Learning Milestones',
    organization: 'Self-Driven Engineering Path',
    period: 'Foundation → Agentic AI',
    summary:
      'Progressive mastery arc: Computer Engineering fundamentals → Python & SQL → Big Data streaming (Kafka/Spark) → Machine Learning experiments → Generative AI & Agentic DataOps workflows.',
    highlights: [
      'Shipped 5 public GitHub repositories verified under github.com/whitehat-coder01.',
      'Continuously expanding depth in cloud engineering, LLMs, and intelligent data systems.',
    ],
    accent: 'blue',
  },
];

// ---------------- SYSTEM ARCHIVE (EDUCATION & CERTIFICATIONS) ----------------
export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  period: string;
  summary: string;
  focusAreas: string[];
}

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  platform: string;
  date: string;
  summary: string;
  status: 'verified-entry' | 'details-pending';
  highlight?: boolean;
  verifyUrl: string | null;
}

export const EDUCATION: EducationEntry[] = [
  {
    id: 'cdac-pgcp-dbda',
    degree: 'PGCP-DBDA — Post Graduate Certificate Program in Big Data & Analytics',
    institution: 'Centre for Development of Advanced Computing (C-DAC), Mumbai',
    period: 'Aug 2026 — Present',
    summary:
      'Advanced specialization deepening practical capability in distributed big data processing, data engineering, machine learning, MongoDB, Azure data services, cloud platforms, and applied AI.',
    focusAreas: ['Big Data', 'Distributed Processing', 'Machine Learning', 'Databases', 'Cloud Analytics', 'AI'],
  },
  {
    id: 'mumbai-university-be',
    degree: 'B.E. — Bachelor of Engineering in Computer Engineering (CGPA: 8.38/10)',
    institution: 'Bharat College of Engineering, Badlapur · University of Mumbai',
    period: 'Dec 2021 — May 2025',
    summary:
      'Core computer engineering degree (CGPA 8.38/10) establishing foundations in programming, data structures, databases, operating systems, and software engineering.',
    focusAreas: ['Programming', 'Data Structures', 'Databases', 'Operating Systems', 'Software Engineering'],
  },
];

export const CERTIFICATIONS: CertificationEntry[] = [
  {
    id: 'tata-strive-cyber',
    title: 'Cybersecurity Analyst Training',
    issuer: 'TATA Strive',
    platform: 'Structured Training Program',
    date: 'Jan 2026 — Apr 2026',
    summary:
      'Analyzed security logs across 50+ simulated incident scenarios, identified anomalous patterns, and produced structured incident documentation.',
    status: 'verified-entry',
    highlight: true,
    verifyUrl: null,
  },
  {
    id: 'python-basics-coursera',
    title: 'Python Basics',
    issuer: 'Coursera',
    platform: 'Coursera',
    date: 'Completed',
    summary: 'Foundational Python programming certification listed on the updated resume.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'klic-c-cpp',
    title: 'C and C++ Programming (Scores: 87/100 & 94/100)',
    issuer: 'KLIC, YCMOU',
    platform: 'YCMOU',
    date: 'Completed',
    summary: 'Structured C and C++ programming certification achieving 87/100 in C and 94/100 in C++.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'aws-basic',
    title: 'AWS Basic Course',
    issuer: 'Verification Details Pending',
    platform: 'AWS Learning Track',
    date: 'To Be Added',
    summary:
      'Foundational cloud course covering core AWS concepts. Add issuing organization, completion date, and credential verification link in src/data/portfolio.ts when available.',
    status: 'details-pending',
    verifyUrl: null,
  },
  {
    id: 'databricks-basic',
    title: 'Databricks Basic Course',
    issuer: 'Verification Details Pending',
    platform: 'Databricks Learning Track',
    date: 'To Be Added',
    summary:
      'Foundational lakehouse and distributed analytics course. Add issuing organization, completion date, and credential verification link in src/data/portfolio.ts when available.',
    status: 'details-pending',
    verifyUrl: null,
  },
  {
    id: 'tata-cyber-siksha',
    title: 'Tata Cyber Siksha',
    issuer: 'Tata',
    platform: 'Cybersecurity Learning Track',
    date: 'To Be Added',
    summary:
      'Cybersecurity awareness and foundational training track listed in portfolio learning milestones. Add completion date and credential link when available.',
    status: 'details-pending',
    verifyUrl: null,
  },
  {
    id: 'infosys-springboard',
    title: 'Infosys Springboard Learning',
    issuer: 'Infosys Springboard',
    platform: 'Self-Paced Learning Track',
    date: 'To Be Added',
    summary:
      'Ongoing self-paced learning coursework through Infosys Springboard. Specific course titles, dates, and certificates can be added when finalized.',
    status: 'details-pending',
    verifyUrl: null,
  },
  {
    id: 'tata-dataviz',
    title: 'Data Visualisation: Empowering Business with Effective Insights Job Simulation',
    issuer: 'Tata',
    platform: 'Forage',
    date: 'August 2026',
    summary: 'Practical simulation focused on translating analytical findings into clear business visual insights.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'google-prompting',
    title: 'Discover the Art of Prompting',
    issuer: 'Google',
    platform: 'Google',
    date: 'June 2026',
    summary: 'Structured foundations of prompt design and iterative context shaping for AI systems.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'google-ai-spec',
    title: 'Google AI Essentials Specialization',
    issuer: 'Google',
    platform: 'Google',
    date: 'June 2026',
    summary: 'Core specialization exploring foundational artificial intelligence capabilities and practical workflows.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'google-ai-v1',
    title: 'Google AI Essentials V1',
    issuer: 'Google',
    platform: 'Coursera',
    date: 'June 2026',
    summary: 'Applied AI essentials coursework completed through Coursera.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'google-intro-ai',
    title: 'Introduction to AI',
    issuer: 'Google',
    platform: 'Google',
    date: 'June 2026',
    summary: 'Introduction to artificial intelligence concepts, applications, and responsible thinking.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'deloitte-analytics',
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte Australia',
    platform: 'Forage',
    date: 'July 2025',
    summary: 'Job simulation exploring data analytics workflows and business problem framing.',
    status: 'verified-entry',
    verifyUrl: null,
  },
  {
    id: 'tata-genai-analytics',
    title: 'GenAI Powered Data Analytics Job Simulation',
    issuer: 'Tata',
    platform: 'Forage',
    date: 'July 2025',
    summary: 'Simulation combining generative AI concepts with exploratory data analytics practice.',
    status: 'verified-entry',
    verifyUrl: null,
  },
];
