import { Award, BookOpen, CheckSquare, Code2, FileBarChart2, TrendingUp } from 'lucide-react';
import type { SaarthiOverviewData } from './types';

function ProgressRing({ pct, color }: { pct: number | null; color: string }) {
  const r = 19;
  const c = 2 * Math.PI * r;
  const valid = pct !== null && Number.isFinite(pct);
  const clamped = valid ? Math.max(0, Math.min(100, pct)) : 0;
  const offset = c - (clamped / 100) * c;

  return (
    <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="3.5" />
      {valid && (
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 24 24)"
          className="transition-all duration-700"
        />
      )}
    </svg>
  );
}

export function SaarthiOverview({ overview, demo = false }: { overview: SaarthiOverviewData | null; demo?: boolean }) {
  const k = overview?.kpis;
  const cards = [
    {
      label: 'TOTAL TESTS',
      value: k?.total_tests != null ? String(k.total_tests) : null,
      sub: k?.total_tests != null ? (demo ? 'Sample test records' : 'Authorized test records') : 'Awaiting sync or import',
      pct: k?.total_tests != null ? 100 : null,
      color: '#00c8ff',
      Icon: FileBarChart2,
    },
    {
      label: 'AVERAGE TEST PERFORMANCE',
      value: k?.average_test_pct != null ? `${k.average_test_pct.toFixed(1)}%` : null,
      sub: k?.average_test_pct != null ? 'From records with valid %' : 'Awaiting sync or import',
      pct: k?.average_test_pct ?? null,
      color: '#246bff',
      Icon: TrendingUp,
    },
    {
      label: 'COMPLETED MODULES',
      value:
        k?.completed_modules != null && k?.total_modules != null
          ? `${k.completed_modules} / ${k.total_modules}`
          : null,
      sub: k?.total_modules != null ? (demo ? 'Sample course progression' : 'Verified course progression') : 'Awaiting sync or import',
      pct:
        k?.completed_modules != null && k?.total_modules
          ? (k.completed_modules / k.total_modules) * 100
          : null,
      color: '#a855f7',
      Icon: BookOpen,
    },
    {
      label: 'ASSIGNMENTS COMPLETED',
      value:
        k?.assignments_completed != null && k?.total_assignments != null
          ? `${k.assignments_completed} / ${k.total_assignments}`
          : null,
      sub: k?.total_assignments != null ? 'Submitted / graded labs' : 'Awaiting sync or import',
      pct:
        k?.assignments_completed != null && k?.total_assignments
          ? (k.assignments_completed / k.total_assignments) * 100
          : null,
      color: '#00c8ff',
      Icon: CheckSquare,
    },
    {
      label: 'CODING TEST PERFORMANCE',
      value:
        k?.coding_problems_solved != null && k?.coding_problems_total != null
          ? `${k.coding_problems_solved} / ${k.coding_problems_total}`
          : k?.coding_tests != null
          ? `${k.coding_tests} tests`
          : null,
      sub:
        k?.coding_problems_solved != null
          ? 'Problems solved'
          : k?.coding_tests != null
          ? 'Submissions recorded'
          : 'Awaiting sync or import',
      pct:
        k?.coding_problems_solved != null && k?.coding_problems_total
          ? (k.coding_problems_solved / k.coding_problems_total) * 100
          : null,
      color: '#792eff',
      Icon: Code2,
    },
    {
      label: 'EARNED ACHIEVEMENTS',
      value: k?.earned_badges != null ? String(k.earned_badges) : null,
      sub: k?.earned_badges != null ? (demo ? 'Sample achievement records' : 'Imported achievement records') : 'No upstream badges table',
      pct: k?.earned_badges != null ? 100 : null,
      color: '#a855f7',
      Icon: Award,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ label, value, sub, pct, color, Icon }) => (
        <div
          key={label}
          className="system-panel flex items-center justify-between gap-4 rounded-xl border-[#00c8ff]/22 bg-[#080d25]/80 p-5"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-400">
              <Icon className="h-3.5 w-3.5 text-[#00c8ff]" />
              <span className="truncate">{label}</span>
            </div>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#f4f6ff]">
              {value ?? <span className="font-mono text-xs font-semibold text-slate-500">DATA NOT AVAILABLE</span>}
            </p>
            <p className="mt-1 font-mono text-[10px] text-slate-400">{sub}</p>
          </div>
          <ProgressRing pct={pct} color={color} />
        </div>
      ))}
    </div>
  );
}
