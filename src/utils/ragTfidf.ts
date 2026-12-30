// 14-fact verified portfolio knowledge base + client-side TF-IDF cosine retrieval.
// Strictly grounded in Harsh Rakesh Jadhav's verified repositories & resume PDF.

export interface RagFact {
  id: number;
  topic: string;
  text: string;
}

export const RAG_FACTS: RagFact[] = [
  {
    id: 1,
    topic: 'Profile',
    text: 'Harsh Rakesh Jadhav is a Computer Engineering graduate based in Mumbai, India, specializing in AI/ML, Generative AI, Big Data, and Data Engineering.',
  },
  {
    id: 2,
    topic: 'Availability',
    text: 'Entry-level AI/ML and Data Engineering candidate seeking a first role building machine learning systems, LLM workflows, or reliable data pipelines.',
  },
  {
    id: 3,
    topic: 'Education & training',
    text: 'B.E. in Computer Engineering from Bharat College of Engineering, Badlapur (University of Mumbai, Dec 2021 – May 2025, CGPA 8.38/10), currently pursuing PGCP-DBDA at C-DAC Mumbai (Aug 2026 – Present).',
  },
  {
    id: 4,
    topic: 'Data engineering',
    text: 'Core stack includes Python, SQL, PySpark, Apache Kafka, ETL/ELT pipelines, PostgreSQL, MySQL, Redis, Docker, FastAPI, AWS (Kinesis, Lambda, S3, DynamoDB, Athena, SQS, CloudWatch, SNS), and Databricks.',
  },
  {
    id: 5,
    topic: 'Statistics & ML',
    text: 'Applied Python, Pandas, NumPy, scikit-learn, XGBoost, regression, classification, cross-validation, Welch’s t-test, Mann–Whitney U, and Chi-square hypothesis testing.',
  },
  {
    id: 6,
    topic: 'Deep learning & AI',
    text: 'Exploring neural networks, deep learning, CNN/RNN concepts, NLP, transformers, BERT, LLMs, prompt engineering, RAG pipelines, and agentic AI workflows.',
  },
  {
    id: 7,
    topic: 'Featured projects',
    text: 'Verified portfolio quests include OpsPilot AI, GridSense, AWS E-commerce Data Pipeline, Consumer Lending Risk Insights, UPI Transaction Management System, SortPath Visual Studio, and CareCost.',
  },
  {
    id: 8,
    topic: 'GridSense',
    text: 'GridSense (team project GridSense---team4) ingests real-time smart grid and EV charging telemetry using Kafka (3 partitions, RF3, acks=all), Redis AOF hot state, Bronze/Silver/Gold Parquet storage, FastAPI WebSockets, and Isolation Forest anomaly detection.',
  },
  {
    id: 9,
    topic: 'CareCost models',
    text: 'CareCost compared regression families, trees, bagging, AdaBoost, XGBoost, and ANN models using leak-free 5-fold cross-validation with fold-local preprocessing and a Streamlit interface.',
  },
  {
    id: 10,
    topic: 'CareCost results',
    text: 'On the 800-row CareCost holdout, the recorded study results were R² 0.6870, RMSE ₹48.644k, MAE ₹21.637k, ROC-AUC 0.7406, and five-fold CV AUC 0.746 ± 0.020 (offline study outputs, not live predictions).',
  },
  {
    id: 11,
    topic: 'Agentic DataOps & FinOps',
    text: 'OpsPilot AI is an agent-assisted DataOps and FinOps operations platform for pipeline monitoring, data quality validation, record quarantine, root-cause analysis, and cloud cost visibility under human review.',
  },
  {
    id: 12,
    topic: 'Cybersecurity & certifications',
    text: 'Completed TATA Strive Cybersecurity Analyst Training (Jan – Apr 2026), Python Basics (Coursera), C/C++ (KLIC YCMOU: 87/100 & 94/100), Google AI Essentials, and Forage simulations (Tata, Deloitte Australia). AWS Basic & Databricks Basic verification links are pending.',
  },
  {
    id: 13,
    topic: 'Other builds',
    text: 'AWS E-commerce Data Pipeline uses Kinesis, Lambda, DynamoDB idempotency, S3, SQS, Athena, CloudWatch, and SNS with 21 local Pytest/Moto tests. Consumer Lending Risk Insights is strictly exploratory statistical EDA (not a predictive credit model).',
  },
  {
    id: 14,
    topic: 'Contact & links',
    text: 'Email: harsh2003jadhav@gmail.com | GitHub: github.com/whitehat-coder01 | LinkedIn: linkedin.com/in/harsh-jadhav-9a4242343/ | Resume PDF is available for direct download across the site.',
  },
];

const STOP = new Set([
  'a', 'an', 'the', 'is', 'in', 'on', 'of', 'to', 'for', 'with', 'and', 'or', 'are', 'was',
  'what', 'which', 'who', 'how', 'does', 'did', 'has', 'have', 'his', 'him', 'he', 'me', 'tell',
  'about', 'show', 'give', 'my', 'your', 'can', 'i', 'at', 'by', 'from', 'it', 'this',
]);

const ALIASES: Record<string, string> = {
  stats: 'statistics',
  degree: 'education',
  college: 'education',
  school: 'education',
  cgpa: '8.38',
  score: 'results',
  scores: 'results',
  metrics: 'results',
  stack: 'skills',
  tech: 'skills',
  email: 'contact',
  linkedin: 'contact',
  github: 'contact',
  reach: 'contact',
  resume: 'contact',
  cv: 'contact',
  dataops: 'opspilot',
  finops: 'opspilot',
  grid: 'gridsense',
  ev: 'gridsense',
  kafka: 'gridsense',
  ecommerce: 'aws',
  pipeline: 'aws',
};

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9.₹]+/g) || [])
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => ALIASES[t] || t);
}

export interface RagHit {
  fact: RagFact;
  score: number;
}

const DOC_TOKENS = RAG_FACTS.map((f) => tokenize(`${f.topic} ${f.text}`));
const DF: Record<string, number> = {};
for (const tokens of DOC_TOKENS) {
  for (const t of new Set(tokens)) {
    DF[t] = (DF[t] || 0) + 1;
  }
}

function vectorize(tokens: string[]): Map<string, number> {
  const tf: Record<string, number> = {};
  for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
  const vec = new Map<string, number>();
  const N = RAG_FACTS.length;
  for (const [t, count] of Object.entries(tf)) {
    const idf = Math.log((N + 1) / ((DF[t] || 0) + 1)) + 1;
    vec.set(t, count * idf);
  }
  return vec;
}

const DOC_VECS = DOC_TOKENS.map(vectorize);

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const v of a.values()) na += v * v;
  for (const v of b.values()) nb += v * v;
  if (na === 0 || nb === 0) return 0;
  for (const [k, v] of a.entries()) {
    const bv = b.get(k);
    if (bv) dot += v * bv;
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export function retrieveFacts(query: string, topK = 3): RagHit[] {
  const qVec = vectorize(tokenize(query));
  return RAG_FACTS.map((fact, idx) => ({
    fact,
    score: cosine(qVec, DOC_VECS[idx]),
  }))
    .filter((h) => h.score > 0.08)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
