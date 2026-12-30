import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FileBarChart2 } from 'lucide-react';
import type { SaarthiScore } from './types';

export function TestPerformance({ scores }: { scores: SaarthiScore[] }) {
  if (!scores.length) {
    return (
      <div className="system-panel rounded-2xl p-8 text-center">
        <FileBarChart2 className="mx-auto h-7 w-7 text-slate-600" />
        <p className="mt-3 font-mono text-xs tracking-[0.16em] text-slate-400">
          DATA NOT AVAILABLE
        </p>
        <p className="mt-1 text-xs text-slate-500">
          No authorized test score records have been synced or imported yet.
        </p>
      </div>
    );
  }

  const chartData = [...scores]
    .reverse()
    .filter((s) => s.percentage !== null)
    .map((s) => ({
      name: s.test_name.length > 18 ? `${s.test_name.slice(0, 18)}…` : s.test_name,
      pct: s.percentage,
      date: s.test_date || '',
    }));

  return (
    <div className="space-y-6">
      {chartData.length > 0 && (
        <div className="system-panel rounded-2xl p-5 sm:p-6">
          <p className="mb-4 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00c8ff]">
            PERFORMANCE HISTORY (%)
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080d25',
                    border: '1px solid rgba(0,200,255,0.4)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="pct"
                  name="Score %"
                  stroke="#00c8ff"
                  strokeWidth={2.5}
                  dot={{ fill: '#a855f7', r: 4 }}
                  activeDot={{ r: 6, fill: '#00c8ff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="system-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#05091a] font-mono text-[10px] tracking-[0.14em] text-[#00c8ff] uppercase">
              <tr>
                <th className="px-4 py-3">Test</th>
                <th className="px-4 py-3">Subject / Module</th>
                <th className="px-4 py-3">Marks</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {scores.map((s) => (
                <tr key={s.id} className="hover:bg-slate-900/50">
                  <td className="px-4 py-3 font-medium text-white">{s.test_name}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {s.subject || s.module_name || '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-200">
                    {s.obtained_marks != null && s.max_marks != null
                      ? `${s.obtained_marks} / ${s.max_marks}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#00c8ff]">
                    {s.percentage != null ? `${s.percentage.toFixed(1)}%` : 'N/A'}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-400">{s.test_date || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
