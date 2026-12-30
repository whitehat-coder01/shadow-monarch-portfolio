import { useState, type FormEvent } from 'react';
import { ChevronDown, Database, Search } from 'lucide-react';
import { RAG_FACTS, retrieveFacts, type RagHit } from '../../utils/ragTfidf';

const PRESET_QUERIES = [
  'CareCost results?',
  'How does GridSense work?',
  'Education & CGPA?',
  'AWS pipeline?',
  'Contact & email?',
  'Cybersecurity training?',
];

export function RagSearchLab() {
  const [query, setQuery] = useState('CareCost results?');
  const [useRetrieval, setUseRetrieval] = useState(true);
  const [topK, setTopK] = useState(3);
  const [showAllFacts, setShowAllFacts] = useState(false);
  const [hits, setHits] = useState<RagHit[]>(() => retrieveFacts('CareCost results?', 3));

  const runSearch = (q: string, k = topK) => {
    setQuery(q);
    setHits(retrieveFacts(q, k));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="space-y-5">
      <div className="system-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-cyan-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              RAG SEARCH PIPELINE (14 VERIFIED FACTS)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 font-mono text-[10px] text-cyan-200">
              <span>TOP-K: {topK}</span>
              <input
                type="range"
                min={1}
                max={5}
                value={topK}
                onChange={(e) => {
                  const nk = Number(e.target.value);
                  setTopK(nk);
                  runSearch(query, nk);
                }}
                className="w-20 accent-cyan-400"
              />
            </label>

            <button
              type="button"
              onClick={() => setUseRetrieval((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                useRetrieval
                  ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  useRetrieval ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]' : 'bg-slate-600'
                }`}
              />
              {useRetrieval ? 'RETRIEVAL: ON' : 'RETRIEVAL: OFF'}
            </button>
          </div>
        </div>

        {/* Visual Pipeline Stage Strip */}
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {[
            { label: '1 · QUERY', active: query.trim().length > 0 },
            { label: '2 · TOKENIZE', active: query.trim().length > 0 },
            { label: '3 · TF-IDF', active: useRetrieval },
            { label: '4 · COSINE RANK', active: useRetrieval && hits.length > 0 },
            { label: '5 · GROUNDED REPLY', active: useRetrieval && hits.length > 0 },
          ].map((s) => (
            <div
              key={s.label}
              className={`rounded-md border px-2 py-1.5 text-center font-mono text-[9px] font-semibold tracking-[0.12em] transition ${
                s.active
                  ? 'border-cyan-400/45 bg-cyan-500/12 text-cyan-100'
                  : 'border-slate-800 bg-slate-950/60 text-slate-500'
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="rag-search-input"
              type="text"
              value={query}
              onChange={(e) => runSearch(e.target.value)}
              placeholder="Ask about Harsh’s projects, skills, education, or metrics..."
              className="w-full rounded-lg border border-slate-700 bg-[#040714] py-2.5 pr-4 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg border border-cyan-400/55 bg-blue-600/25 px-5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-white transition hover:border-cyan-300"
          >
            RETRIEVE
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESET_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => runSearch(q)}
              className="rounded-full border border-slate-700/80 bg-slate-950/70 px-3 py-1 font-mono text-[10px] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-violet-400/35 bg-[#070b22]/85 p-4 lg:col-span-7">
            <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-violet-300 uppercase">
              {useRetrieval ? 'GROUNDED RESPONSE (WITH CITATIONS)' : 'UNGROUNDED BASELINE (NO RETRIEVAL)'}
            </p>
            {useRetrieval ? (
              hits.length > 0 ? (
                <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-slate-100">
                  {hits.slice(0, 2).map((h, i) => (
                    <p key={h.fact.id} className={i > 0 ? 'text-slate-300' : ''}>
                      {h.fact.text}{' '}
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                          i === 0
                            ? 'bg-cyan-500/20 text-cyan-200'
                            : 'bg-violet-500/20 text-violet-200'
                        }`}
                      >
                        [{h.fact.id}]
                      </span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="mt-2.5 text-xs text-slate-400">
                  No indexed portfolio fact matched above threshold (0.08). Try CareCost, GridSense, AWS, education, skills, or contact.
                </p>
              )
            ) : (
              <p className="mt-2.5 text-xs leading-relaxed text-amber-200/90">
                Retrieval is disabled — without injecting matching context facts, an LLM has no verified grounding for Harsh’s specific repositories, CGPA, or CareCost metrics and should decline to guess.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#040714] p-4 lg:col-span-5">
            <p className="mb-2.5 font-mono text-[10px] tracking-[0.18em] text-cyan-300 uppercase">
              VECTOR MATCHES ({hits.length} / {topK})
            </p>
            {hits.length > 0 ? (
              <ul className="space-y-2.5">
                {hits.map((h) => (
                  <li key={h.fact.id} className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="truncate text-slate-200">
                        [{h.fact.id}] {h.fact.topic}
                      </span>
                      <span className="shrink-0 font-bold text-cyan-300">
                        {h.score.toFixed(2)} sim
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] via-[#2563eb] to-[#9333ea]"
                        style={{ width: `${Math.min(100, h.score * 160)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-mono text-[10px] text-slate-500">0 chunks above threshold.</p>
            )}
          </div>
        </div>
      </div>

      {/* Expandable 14-Fact Knowledge Base Browser */}
      <div className="system-panel rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAllFacts((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left font-mono text-[11px] font-semibold tracking-[0.16em] text-cyan-200 transition hover:bg-blue-600/10"
        >
          <span>BROWSE ALL {RAG_FACTS.length} INDEXED PORTFOLIO FACTS</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${showAllFacts ? 'rotate-180' : ''}`} />
        </button>

        {showAllFacts && (
          <div className="grid grid-cols-1 gap-2.5 border-t border-slate-800 p-4 sm:grid-cols-2">
            {RAG_FACTS.map((f) => {
              const matched = hits.some((h) => h.fact.id === f.id);
              return (
                <div
                  key={f.id}
                  className={`rounded-lg border p-3 text-xs ${
                    matched
                      ? 'border-cyan-400/50 bg-cyan-500/8 text-slate-100'
                      : 'border-slate-800 bg-[#040714] text-slate-400'
                  }`}
                >
                  <p className="font-mono text-[10px] font-bold text-cyan-300">
                    [{f.id}] {f.topic}
                  </p>
                  <p className="mt-1 leading-relaxed">{f.text}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
