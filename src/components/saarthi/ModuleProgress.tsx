import { BookOpen, CheckCircle2, Clock } from 'lucide-react';
import type { SaarthiModule } from './types';

export function ModuleProgress({ modules }: { modules: SaarthiModule[] }) {
  if (!modules.length) {
    return (
      <div className="system-panel rounded-2xl p-8 text-center">
        <BookOpen className="mx-auto h-7 w-7 text-slate-600" />
        <p className="mt-3 font-mono text-xs tracking-[0.16em] text-slate-400">
          DATA NOT AVAILABLE
        </p>
        <p className="mt-1 text-xs text-slate-500">
          No course module progress records have been synced or imported yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {modules.map((m) => {
        const done = (m.completion_status || '').toLowerCase().includes('complet');
        return (
          <div
            key={m.id}
            className="system-panel rounded-xl border-[#00c8ff]/22 bg-[#080d25]/80 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Clock className="h-4 w-4 text-[#a855f7]" />
                )}
                <h4 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#f4f6ff]">
                  {m.module_name}
                </h4>
              </div>
              <div className="flex items-center gap-2 font-mono text-[10px]">
                <span
                  className={`rounded border px-2 py-0.5 uppercase ${
                    done
                      ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200'
                      : 'border-[#a855f7]/40 bg-[#792eff]/16 text-violet-200'
                  }`}
                >
                  {m.completion_status || 'STATUS UNKNOWN'}
                </span>
                {m.completion_pct != null && (
                  <span className="font-bold text-[#00c8ff]">{m.completion_pct.toFixed(0)}%</span>
                )}
              </div>
            </div>

            {m.completion_pct != null && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00c8ff] via-[#246bff] to-[#a855f7]"
                  style={{ width: `${Math.max(0, Math.min(100, m.completion_pct))}%` }}
                />
              </div>
            )}

            {(m.completed_topics.length > 0 || m.pending_topics.length > 0) && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {m.completed_topics.length > 0 && (
                  <div>
                    <p className="mb-1.5 font-mono text-[9px] tracking-[0.16em] text-emerald-300">
                      COMPLETED TOPICS
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {m.completed_topics.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-emerald-400/25 bg-emerald-500/8 px-2 py-0.5 text-[11px] text-emerald-100"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {m.pending_topics.length > 0 && (
                  <div>
                    <p className="mb-1.5 font-mono text-[9px] tracking-[0.16em] text-amber-300">
                      PENDING TOPICS
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {m.pending_topics.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-amber-400/25 bg-amber-500/8 px-2 py-0.5 text-[11px] text-amber-100"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
