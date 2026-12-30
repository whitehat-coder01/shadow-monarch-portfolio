import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Code2, Search } from 'lucide-react';
import type { SaarthiCoding } from './types';

interface GroupedQuestion {
  testName: string;
  attempts: number;
  bestScore: number | null;
  maxScore: number | null;
  bestPassed: number | null;
  totalCases: number | null;
  latestDate: string | null;
  language: string | null;
}

const PAGE_SIZE = 24;

function shortDate(raw: string | null): string {
  if (!raw) return '—';
  return raw.length >= 10 ? raw.slice(0, 10) : raw;
}

export function CodingProgress({ coding }: { coding: SaarthiCoding[] }) {
  const [view, setView] = useState<'grouped' | 'attempts'>('grouped');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const isRawExport = useMemo(
    () =>
      coding.some(
        (c) =>
          c.source === 'manual_import_saarthi_coding_json' ||
          (c.language === null && c.test_name.startsWith('Question #'))
      ),
    [coding]
  );

  const unitLabel = isRawExport ? 'TEST CASES' : 'PROBLEMS';

  const stats = useMemo(() => {
    const groupedMap = new Map<string, GroupedQuestion>();
    let totalScoreAll = 0;
    let hasScore = false;
    let totalPassed = 0;
    let totalCases = 0;
    let hasCases = false;
    const dates: string[] = [];

    for (const c of coding) {
      if (c.score != null) {
        totalScoreAll += c.score;
        hasScore = true;
      }
      if (c.solved_problems != null) {
        totalPassed += c.solved_problems;
        hasCases = true;
      }
      if (c.total_problems != null) {
        totalCases += c.total_problems;
        hasCases = true;
      }
      if (c.test_date) {
        dates.push(shortDate(c.test_date));
      }

      const prev = groupedMap.get(c.test_name);
      if (!prev) {
        groupedMap.set(c.test_name, {
          testName: c.test_name,
          attempts: 1,
          bestScore: c.score,
          maxScore: c.max_score,
          bestPassed: c.solved_problems,
          totalCases: c.total_problems,
          latestDate: c.test_date,
          language: c.language,
        });
      } else {
        prev.attempts += 1;
        if (c.score != null && (prev.bestScore == null || c.score > prev.bestScore)) {
          prev.bestScore = c.score;
        }
        if (
          c.solved_problems != null &&
          (prev.bestPassed == null || c.solved_problems > prev.bestPassed)
        ) {
          prev.bestPassed = c.solved_problems;
          if (c.total_problems != null) prev.totalCases = c.total_problems;
        }
        if (c.test_date && (!prev.latestDate || c.test_date > prev.latestDate)) {
          prev.latestDate = c.test_date;
        }
      }
    }

    const grouped = Array.from(groupedMap.values()).sort((a, b) =>
      (b.latestDate ?? '').localeCompare(a.latestDate ?? '')
    );
    const bestScoreSum = grouped.reduce((acc, g) => acc + (g.bestScore ?? 0), 0);
    dates.sort();

    return {
      grouped,
      totalSubmissions: coding.length,
      uniqueQuestions: grouped.length,
      totalScoreAll: hasScore ? Math.round(totalScoreAll * 100) / 100 : null,
      bestScoreSum: hasScore ? Math.round(bestScoreSum * 100) / 100 : null,
      totalPassed: hasCases ? totalPassed : null,
      totalCases: hasCases ? totalCases : null,
      dateRange: dates.length ? `${dates[0]} → ${dates[dates.length - 1]}` : null,
    };
  }, [coding]);

  const chartData = useMemo(() => {
    if (coding.length <= 15) {
      return {
        mode: 'items' as const,
        rows: coding
          .filter((c) => c.solved_problems !== null)
          .map((c) => ({
            name: c.test_name.length > 16 ? `${c.test_name.slice(0, 16)}…` : c.test_name,
            solved: c.solved_problems,
            total: c.total_problems ?? c.solved_problems,
          })),
      };
    }

    const byMonth = new Map<string, { name: string; submissions: number; score: number }>();
    for (const c of coding) {
      const month = c.test_date && c.test_date.length >= 7 ? c.test_date.slice(0, 7) : 'Unknown';
      const entry = byMonth.get(month) ?? { name: month, submissions: 0, score: 0 };
      entry.submissions += 1;
      entry.score += c.score ?? 0;
      byMonth.set(month, entry);
    }
    return {
      mode: 'timeline' as const,
      rows: Array.from(byMonth.values()).sort((a, b) => a.name.localeCompare(b.name)),
    };
  }, [coding]);

  const filteredGrouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stats.grouped;
    return stats.grouped.filter(
      (g) =>
        g.testName.toLowerCase().includes(q) ||
        (g.latestDate ?? '').toLowerCase().includes(q) ||
        (g.language ?? '').toLowerCase().includes(q)
    );
  }, [stats.grouped, query]);

  const filteredAttempts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return coding;
    return coding.filter(
      (c) =>
        c.test_name.toLowerCase().includes(q) ||
        (c.test_date ?? '').toLowerCase().includes(q) ||
        (c.language ?? '').toLowerCase().includes(q)
    );
  }, [coding, query]);

  if (!coding.length) {
    return (
      <div className="system-panel rounded-2xl p-8 text-center">
        <Code2 className="mx-auto h-7 w-7 text-slate-600" />
        <p className="mt-3 font-mono text-xs tracking-[0.16em] text-slate-400">
          DATA NOT AVAILABLE
        </p>
        <p className="mt-1 text-xs text-slate-500">
          No coding test records have been synced or imported yet.
        </p>
      </div>
    );
  }

  const activeListLength = view === 'grouped' ? filteredGrouped.length : filteredAttempts.length;
  const totalPages = Math.max(1, Math.ceil(activeListLength / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const visibleGrouped = filteredGrouped.slice(start, start + PAGE_SIZE);
  const visibleAttempts = filteredAttempts.slice(start, start + PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Honest Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="system-panel rounded-xl p-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-slate-400">
            SUBMISSIONS
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#00c8ff]">
            {stats.totalSubmissions}
          </p>
          {stats.dateRange && (
            <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
              {stats.dateRange}
            </p>
          )}
        </div>
        <div className="system-panel rounded-xl p-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-slate-400">
            UNIQUE QUESTIONS
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
            {stats.uniqueQuestions}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">Deduplicated by ID</p>
        </div>
        <div className="system-panel rounded-xl p-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-slate-400">
            BEST-PER-Q SCORE
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#a855f7]">
            {stats.bestScoreSum != null ? stats.bestScoreSum : '—'}
          </p>
          {stats.totalScoreAll != null && stats.totalScoreAll !== stats.bestScoreSum && (
            <p className="mt-0.5 font-mono text-[10px] text-slate-500">
              All attempts: {stats.totalScoreAll}
            </p>
          )}
        </div>
        <div className="system-panel rounded-xl p-4">
          <p className="font-mono text-[10px] tracking-[0.16em] text-slate-400">
            {unitLabel} PASSED
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-emerald-300">
            {stats.totalPassed != null ? `${stats.totalPassed}` : '—'}
            {stats.totalCases != null ? (
              <span className="text-base text-slate-400"> / {stats.totalCases}</span>
            ) : null}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
            {isRawExport ? 'Test cases across submissions' : 'Reported by source'}
          </p>
        </div>
      </div>

      {isRawExport && (
        <p className="rounded-xl border border-[#00c8ff]/25 bg-[#00c8ff]/5 px-4 py-2.5 font-mono text-[11px] text-slate-300">
          Raw Saarthi 360 coding export detected: proctoring/integrity fields were stripped, and
          unreported fields (language, max score, question titles) remain intentionally blank.
        </p>
      )}

      {/* Chart */}
      {chartData.rows.length > 0 && (
        <div className="system-panel rounded-2xl p-5 sm:p-6">
          <p className="mb-4 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#a855f7]">
            {chartData.mode === 'timeline'
              ? 'MONTHLY SUBMISSIONS & SCORE'
              : `${unitLabel} PASSED VS TOTAL`}
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartData.mode === 'timeline' ? (
                <BarChart data={chartData.rows}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080d25',
                      border: '1px solid rgba(168,85,247,0.45)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="submissions"
                    name="Submissions"
                    fill="#00c8ff"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="score"
                    name="Score (All Attempts)"
                    fill="#792eff"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              ) : (
                <BarChart data={chartData.rows}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#080d25',
                      border: '1px solid rgba(168,85,247,0.45)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="solved"
                    name={isRawExport ? 'Passed' : 'Solved'}
                    fill="#00c8ff"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar dataKey="total" name="Total" fill="#792eff" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filter & View Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-800 bg-[#080d25]/80 p-1">
          <button
            type="button"
            onClick={() => {
              setView('grouped');
              setPage(1);
            }}
            className={`rounded-md px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] transition ${
              view === 'grouped'
                ? 'bg-[#246bff]/35 text-[#00c8ff]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            UNIQUE ({stats.uniqueQuestions})
          </button>
          <button
            type="button"
            onClick={() => {
              setView('attempts');
              setPage(1);
            }}
            className={`rounded-md px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] transition ${
              view === 'attempts'
                ? 'bg-[#792eff]/35 text-violet-200'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ALL ATTEMPTS ({stats.totalSubmissions})
          </button>
        </div>

        <label className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by Question # or date..."
            className="w-full rounded-lg border border-slate-700/90 bg-[#03040b] py-1.5 pr-3 pl-9 font-mono text-xs text-white placeholder:text-slate-500 focus:border-[#00c8ff] focus:outline-none"
          />
        </label>
      </div>

      {/* Cards */}
      {view === 'grouped' ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visibleGrouped.map((g) => (
            <div key={g.testName} className="system-panel rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  {g.testName}
                </p>
                {g.language ? (
                  <span className="rounded border border-[#00c8ff]/35 bg-[#00c8ff]/10 px-2 py-0.5 font-mono text-[10px] text-[#00c8ff]">
                    {g.language}
                  </span>
                ) : (
                  <span className="rounded border border-slate-700 bg-slate-900/70 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                    {g.attempts}x
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 font-mono text-[11px] text-slate-300">
                <span>
                  {isRawExport ? 'CASES' : 'SOLVED'}:{' '}
                  <strong className="text-white">
                    {g.bestPassed != null ? g.bestPassed : '—'} /{' '}
                    {g.totalCases != null ? g.totalCases : '—'}
                  </strong>
                </span>
                <span>
                  BEST:{' '}
                  <strong className="text-[#a855f7]">
                    {g.bestScore != null ? g.bestScore : '—'}
                    {g.maxScore != null ? ` / ${g.maxScore}` : ''}
                  </strong>
                </span>
                <span className="text-slate-400">{shortDate(g.latestDate)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleAttempts.map((c) => (
            <div key={c.id} className="system-panel rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  {c.test_name}
                </p>
                {c.language && (
                  <span className="rounded border border-[#00c8ff]/35 bg-[#00c8ff]/10 px-2 py-0.5 font-mono text-[10px] text-[#00c8ff]">
                    {c.language}
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-4 font-mono text-[11px] text-slate-300">
                <span>
                  {isRawExport ? 'CASES' : 'SOLVED'}:{' '}
                  <strong className="text-white">
                    {c.solved_problems != null ? c.solved_problems : '—'} /{' '}
                    {c.total_problems != null ? c.total_problems : '—'}
                  </strong>
                </span>
                <span>
                  SCORE:{' '}
                  <strong className="text-[#a855f7]">
                    {c.score != null ? c.score : '—'}
                    {c.max_score != null ? ` / ${c.max_score}` : ''}
                  </strong>
                </span>
                {c.test_date && <span className="text-slate-400">{shortDate(c.test_date)}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
          <span>
            Showing {start + 1}–{Math.min(start + PAGE_SIZE, activeListLength)} of {activeListLength}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-slate-700 px-3 py-1 transition hover:border-[#00c8ff] disabled:opacity-40"
            >
              PREV
            </button>
            <span className="px-2 py-1 text-white">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-slate-700 px-3 py-1 transition hover:border-[#00c8ff] disabled:opacity-40"
            >
              NEXT
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
