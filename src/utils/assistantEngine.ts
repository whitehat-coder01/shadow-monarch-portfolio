import {
  ABOUT_CONTENT,
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  LEVEL_META,
  PROJECTS,
  SITE_CONFIG,
  SKILL_BRANCHES,
} from '../data/portfolio';

export interface AssistantAction {
  label: string;
  href?: string;
  sectionId?: string;
  external?: boolean;
  download?: boolean;
}

export interface AssistantAnswer {
  title: string;
  body: string[];
  bullets?: string[];
  actions?: AssistantAction[];
}

function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9+\s]/g, ' ');
}

function hasAny(text: string, words: string[]) {
  return words.some((w) => text.includes(w));
}

export function answerSystemQuery(raw: string): AssistantAnswer {
  const q = norm(raw).trim();

  if (!q || hasAny(q, ['hello', 'hi ', 'hey', 'who are you', 'what can you do', 'help'])) {
    return {
      title: 'SYSTEM INTERFACE ONLINE',
      body: [
        'I am SYSTEM — Harsh Rakesh Jadhav’s portfolio assistant. Every answer I provide is pulled strictly from Harsh’s verified projects, skills, education, certifications, and GitHub repositories.',
        'Ask me about OpsPilot AI, GridSense, AWS E-commerce Pipeline, Consumer Lending Risk, UPI System, SortPath, CareCost, skills, CDAC/education, achievements, or contact info.',
      ],
      actions: [
        { label: 'Explore Projects', sectionId: 'projects' },
        { label: 'GitHub Profile', href: SITE_CONFIG.github, external: true },
      ],
    };
  }

  // Specific projects
  if (hasAny(q, ['opspilot', 'ops pilot', 'dataops', 'finops', 'agentic'])) {
    const p = PROJECTS[0];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.solution],
      bullets: [
        `Stack: ${p.technologies.join(', ')}`,
        `Contribution: ${p.contribution}`,
        p.honestNote || '',
      ].filter(Boolean),
      actions: [
        { label: 'View Projects Section', sectionId: 'projects' },
        { label: 'GitHub Profile', href: SITE_CONFIG.github, external: true },
      ],
    };
  }

  if (hasAny(q, ['gridsense', 'grid sense', 'ev ', 'charging', 'kafka', 'smart grid', 'isolation forest'])) {
    const p = PROJECTS[1];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.solution],
      bullets: [
        `Stack: ${p.technologies.join(', ')}`,
        'Kafka: 3 partitions, replication factor 3, acks=all, min ISR 2.',
        'Storage & Streaming: Redis AOF hot state + Bronze/Silver/Gold Parquet + FastAPI WebSockets.',
        'Anomaly Detection: Isolation Forest model flagging unusual telemetry.',
      ],
      actions: [
        { label: 'Open GridSense Repo', href: p.githubUrl!, external: true },
        { label: 'View Projects Section', sectionId: 'projects' },
      ],
    };
  }

  if (hasAny(q, ['aws', 'ecommerce', 'e-commerce', 'kinesis', 'lambda', 'dynamodb', 'athena', 'moto', 'pytest'])) {
    const p = PROJECTS[2];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.honestNote || ''],
      bullets: [
        `Stack: ${p.technologies.join(', ')}`,
        'Idempotency ledger in DynamoDB prevents duplicate order processing.',
        'Invalid records route to S3 quarantine; failures route to SQS; alerts via CloudWatch & SNS.',
      ],
      actions: [
        { label: 'Open AWS Pipeline Repo', href: p.githubUrl!, external: true },
        { label: 'View Projects Section', sectionId: 'projects' },
      ],
    };
  }

  if (hasAny(q, ['lending', 'consumer', 'credit', 'welch', 'mann', 'chi'])) {
    const p = PROJECTS[3];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.honestNote || ''],
      bullets: p.implementationDetails.slice(0, 4),
      actions: [
        { label: 'Open Repo', href: p.githubUrl!, external: true },
        { label: 'View Projects Section', sectionId: 'projects' },
      ],
    };
  }

  if (hasAny(q, ['upi', 'flask', 'payment', 'bank', 'pin'])) {
    const p = PROJECTS[4];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.honestNote || ''],
      bullets: p.implementationDetails.slice(0, 4),
      actions: [{ label: 'Open UPI Repo', href: p.githubUrl!, external: true }],
    };
  }

  if (hasAny(q, ['sortpath', 'sort path', 'dijkstra', 'a*', 'sorting', 'pathfinding', 'algorithm'])) {
    const p = PROJECTS[5];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.honestNote || ''],
      bullets: p.implementationDetails,
      actions: [{ label: 'View Projects Section', sectionId: 'projects' }],
    };
  }

  if (hasAny(q, ['carecost', 'care cost', 'insurance', 'hackathon', 'xgboost', 'adaboost', 'roc', 'rmse', 'metrics'])) {
    const p = PROJECTS[6];
    return {
      title: `QUEST ${p.questNo} · ${p.title}`,
      body: [p.summary, p.honestNote || ''],
      bullets: [
        ...(p.recordedMetrics?.map((m) => `${m.label}: ${m.value}`) || []),
        'Stack: Python, Pandas, NumPy, scikit-learn, XGBoost, Jupyter, Streamlit.',
      ],
      actions: [
        { label: 'Open CareCost Repo', href: p.githubUrl!, external: true },
        { label: 'View Projects Section', sectionId: 'projects' },
      ],
    };
  }

  // Projects overview
  if (hasAny(q, ['project', 'quest', 'build', 'portfolio', 'repo', 'github'])) {
    return {
      title: 'QUEST ARCHIVE (7 VERIFIED ENTRIES)',
      body: ['Harsh’s verified projects span Agentic AI, Real-Time Big Data, Cloud Data Engineering, Statistical Analytics, Backend Databases, and ML:'],
      bullets: PROJECTS.map((p) => `${p.questNo}. ${p.title} — ${p.categoryLabel}`),
      actions: [
        { label: 'Jump to Projects', sectionId: 'projects' },
        { label: 'Open GitHub', href: SITE_CONFIG.github, external: true },
      ],
    };
  }

  // Skills
  if (hasAny(q, ['skill', 'tech', 'stack', 'python', 'spark', 'sql', 'docker', 'react', 'fastapi', 'databricks', 'llm', 'genai'])) {
    return {
      title: 'SKILL TREE SUMMARY',
      body: ['Harsh transparently separates project-applied skills from foundational and currently learning technologies:'],
      bullets: SKILL_BRANCHES.map((b) => {
        const list = b.skills.map((s) => `${s.name} (${LEVEL_META[s.level].short.toLowerCase()})`).join(', ');
        return `${b.title}: ${list}`;
      }),
      actions: [{ label: 'Open Skill Tree', sectionId: 'skills' }],
    };
  }

  // Education & Certifications
  if (hasAny(q, ['education', 'degree', 'cdac', 'mumbai', 'university', 'pgcp', 'dbda', 'college', 'certif', 'course'])) {
    return {
      title: 'EDUCATION & CERTIFICATIONS',
      body: EDUCATION.map((e) => `${e.degree} — ${e.institution} (${e.period})`),
      bullets: [
        'AWS Basic Course (details/verification link pending)',
        'Databricks Basic Course (details/verification link pending)',
        ...CERTIFICATIONS.filter((c) => c.status === 'verified-entry')
          .slice(0, 4)
          .map((c) => `${c.title} — ${c.issuer} (${c.date})`),
      ],
      actions: [{ label: 'View System Archive', sectionId: 'education' }],
    };
  }

  // Leadership / Experience / Achievements
  if (hasAny(q, ['experience', 'achievement', 'leader', 'team lead', 'nss', 'treasurer', 'council', 'shadow army'])) {
    return {
      title: 'EXPERIENCE & ACHIEVEMENTS',
      body: ['Harsh focuses on verified academic, leadership, and project milestones without inventing employment history:'],
      bullets: ACHIEVEMENTS.map((a) => `${a.title} — ${a.organization} (${a.period})`),
      actions: [{ label: 'View Achievements', sectionId: 'achievements' }],
    };
  }

  // Contact / Resume / Hire
  if (hasAny(q, ['contact', 'email', 'hire', 'reach', 'linkedin', 'resume', 'cv', 'download'])) {
    return {
      title: 'CONTACT & RESUME',
      body: [
        'Connect directly with Harsh via LinkedIn or GitHub, or use the message form in the Final Quest section.',
        SITE_CONFIG.email
          ? `Direct Email: ${SITE_CONFIG.email}`
          : 'Direct email can be configured in site settings; LinkedIn is currently the fastest way to reach Harsh.',
      ],
      actions: [
        { label: 'Go to Contact', sectionId: 'contact' },
        { label: 'LinkedIn', href: SITE_CONFIG.linkedin, external: true },
        { label: 'Download Resume PDF', href: SITE_CONFIG.resumeUrl, download: true },
      ],
    };
  }

  // About / Summary
  if (hasAny(q, ['about', 'harsh', 'background', 'bio', 'objective', 'goal'])) {
    return {
      title: 'PLAYER PROFILE — HARSH JADHAV',
      body: [ABOUT_CONTENT.intro[0], ABOUT_CONTENT.careerDirection],
      bullets: [`Location: ${SITE_CONFIG.location}`, `Focus: ${ABOUT_CONTENT.interests.join(', ')}`],
      actions: [
        { label: 'View Hunter Profile', sectionId: 'about' },
        { label: 'Download Resume PDF', href: SITE_CONFIG.resumeUrl, download: true },
      ],
    };
  }

  return {
    title: 'QUERY NOT INDEXED',
    body: [
      'I only answer strictly from Harsh’s verified portfolio records so I never invent metrics or unverified claims.',
      'Try asking about: OpsPilot AI, GridSense, AWS Pipeline, Consumer Lending, UPI System, SortPath, CareCost, skills, CDAC/education, achievements, or contact.',
    ],
    actions: [
      { label: 'View Projects', sectionId: 'projects' },
      { label: 'View Skills', sectionId: 'skills' },
    ],
  };
}
