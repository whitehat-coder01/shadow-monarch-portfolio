import { CheckSquare } from 'lucide-react';
import type { SaarthiAssignment } from './types';

export function AssignmentTracker({ assignments }: { assignments: SaarthiAssignment[] }) {
  if (!assignments.length) {
    return (
      <div className="system-panel rounded-2xl p-8 text-center">
        <CheckSquare className="mx-auto h-7 w-7 text-slate-600" />
        <p className="mt-3 font-mono text-xs tracking-[0.16em] text-slate-400">
          DATA NOT AVAILABLE
        </p>
        <p className="mt-1 text-xs text-slate-500">
          No assignment submission records have been synced or imported yet.
        </p>
      </div>
    );
  }

  return (
    <div className="system-panel overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-slate-800 bg-[#05091a] font-mono text-[10px] tracking-[0.14em] text-[#00c8ff] uppercase">
            <tr>
              <th className="px-4 py-3">Assignment</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Due / Submitted</th>
              <th className="px-4 py-3">Marks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {assignments.map((a) => (
              <tr key={a.id} className="hover:bg-slate-900/50">
                <td className="px-4 py-3 font-medium text-white">{a.assignment_name}</td>
                <td className="px-4 py-3 text-slate-300">{a.subject || '—'}</td>
                <td className="px-4 py-3">
                  <span className="rounded border border-[#00c8ff]/35 bg-[#00c8ff]/10 px-2 py-0.5 font-mono text-[10px] text-[#00c8ff]">
                    {a.submission_status || 'Unknown'}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-slate-400">
                  {a.due_date || '—'} / {a.submitted_date || '—'}
                </td>
                <td className="px-4 py-3 font-mono text-slate-200">
                  {a.marks != null && a.max_marks != null
                    ? `${a.marks} / ${a.max_marks}`
                    : a.marks != null
                    ? String(a.marks)
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
