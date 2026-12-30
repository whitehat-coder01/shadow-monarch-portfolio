import { Briefcase } from 'lucide-react';
import type { SaarthiPlacement } from './types';

export function PlacementReadiness({ items }: { items: SaarthiPlacement[] }) {
  if (!items.length) {
    return (
      <div className="system-panel rounded-2xl p-8 text-center">
        <Briefcase className="mx-auto h-7 w-7 text-slate-600" />
        <p className="mt-3 font-mono text-xs tracking-[0.16em] text-slate-400">
          DATA NOT AVAILABLE
        </p>
        <p className="mt-1 text-xs text-slate-500">
          No placement readiness reviews or assessments have been synced or imported yet. No
          artificial readiness score is calculated.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((p) => (
        <div key={p.id} className="system-panel rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[9px] tracking-[0.18em] text-[#a855f7] uppercase">
                {p.item_type}
              </p>
              <h4 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                {p.title}
              </h4>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px]">
              {p.status && (
                <span className="rounded border border-[#00c8ff]/35 bg-[#00c8ff]/12 px-2 py-0.5 text-[#00c8ff]">
                  {p.status}
                </span>
              )}
              {p.recorded_date && <span className="text-slate-400">{p.recorded_date}</span>}
            </div>
          </div>
          {p.notes && <p className="mt-3 text-xs leading-relaxed text-slate-300">{p.notes}</p>}
        </div>
      ))}
    </div>
  );
}
