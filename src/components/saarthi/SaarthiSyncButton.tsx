import { RefreshCw, ShieldAlert, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import type { SyncStatus } from './types';

interface SaarthiSyncButtonProps {
  status: SyncStatus;
  lastSynced: string | null;
  onSync: () => void;
  disabled?: boolean;
}

const STATUS_META: Record<SyncStatus, { label: string; className: string; Icon: typeof RefreshCw }> = {
  ready: {
    label: 'READY TO SYNC',
    className: 'border-[#00c8ff]/35 bg-[#00c8ff]/10 text-[#00c8ff]',
    Icon: Clock,
  },
  syncing: {
    label: 'SYNCHRONIZING',
    className: 'border-[#246bff]/55 bg-[#246bff]/20 text-blue-200',
    Icon: RefreshCw,
  },
  completed: {
    label: 'SYNC COMPLETED',
    className: 'border-emerald-400/45 bg-emerald-500/12 text-emerald-200',
    Icon: CheckCircle2,
  },
  failed: {
    label: 'SYNC FAILED',
    className: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
    Icon: AlertTriangle,
  },
  auth_required: {
    label: 'AUTHENTICATION REQUIRED',
    className: 'border-amber-400/45 bg-amber-500/12 text-amber-200',
    Icon: ShieldAlert,
  },
  partial: {
    label: 'PARTIAL DATA AVAILABLE',
    className: 'border-[#a855f7]/45 bg-[#792eff]/18 text-violet-200',
    Icon: AlertTriangle,
  },
  no_data: {
    label: 'READY TO SYNC',
    className: 'border-slate-700 bg-slate-900/70 text-slate-300',
    Icon: Clock,
  },
};

export function SaarthiSyncButton({
  status,
  lastSynced,
  onSync,
  disabled = false,
}: SaarthiSyncButtonProps) {
  const meta = STATUS_META[status] || STATUS_META.ready;
  const Icon = meta.Icon;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        id="saarthi-sync-btn"
        type="button"
        disabled={disabled || status === 'syncing'}
        onClick={onSync}
        className="inline-flex items-center gap-2 rounded-lg border border-[#00c8ff]/65 bg-gradient-to-r from-[#246bff]/40 to-[#792eff]/40 px-4 py-2.5 font-[family-name:var(--font-display)] text-[11px] font-bold tracking-[0.14em] text-[#f4f6ff] shadow-[0_0_24px_rgba(36,107,255,0.28)] transition hover:border-[#00c8ff] disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${status === 'syncing' ? 'animate-spin' : ''}`} />
        <span>[ SYNC SAARTHI DATA ]</span>
      </button>

      <span
        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] ${meta.className}`}
      >
        <Icon className={`h-3.5 w-3.5 ${status === 'syncing' ? 'animate-spin' : ''}`} />
        {meta.label}
      </span>

      <span className="font-mono text-[10px] text-slate-400">
        {lastSynced ? `LAST SYNC: ${new Date(lastSynced).toLocaleString()}` : 'LAST SYNC: NEVER'}
      </span>
    </div>
  );
}
