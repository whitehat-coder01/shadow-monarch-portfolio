import { Award, Info } from 'lucide-react';
import type { SaarthiBadge } from './types';

export function AchievementGallery({ badges }: { badges: SaarthiBadge[] }) {
  if (!badges.length) {
    return (
      <div className="system-panel rounded-2xl p-8 text-center">
        <Award className="mx-auto h-7 w-7 text-slate-600" />
        <p className="mt-3 font-mono text-xs tracking-[0.16em] text-slate-400">
          DATA NOT AVAILABLE
        </p>
        <p className="mx-auto mt-2 inline-flex max-w-md items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-500/8 px-3.5 py-2.5 text-left text-xs text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            Investigation of <code>CDACMum/Saarthi360</code> confirmed there is no dedicated badges
            table in Supabase — badges are derived client-side inside their UI. Import verified
            badge JSON records if you wish to showcase them here.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {badges.map((b) => (
        <div key={b.id} className="system-panel system-panel-violet rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <Award className="h-5 w-5 text-[#a855f7]" />
            {b.category && (
              <span className="rounded border border-[#a855f7]/35 bg-[#792eff]/15 px-2 py-0.5 font-mono text-[9px] uppercase text-violet-200">
                {b.category}
              </span>
            )}
          </div>
          <h4 className="mt-3 font-[family-name:var(--font-display)] text-sm font-bold text-white">
            {b.badge_name}
          </h4>
          {b.description && <p className="mt-1.5 text-xs text-slate-300">{b.description}</p>}
          {b.earned_date && (
            <p className="mt-3 font-mono text-[10px] text-[#00c8ff]">EARNED: {b.earned_date}</p>
          )}
        </div>
      ))}
    </div>
  );
}
