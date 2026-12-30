import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckSquare,
  Code2,
  FileBarChart2,
  GraduationCap,
  Info,
  KeyRound,
  LayoutDashboard,
  Upload,
} from 'lucide-react';
import { useSystem } from '../SystemContext';
import { SaarthiSyncButton } from './SaarthiSyncButton';
import { SaarthiOverview } from './SaarthiOverview';
import { TestPerformance } from './TestPerformance';
import { ModuleProgress } from './ModuleProgress';
import { AssignmentTracker } from './AssignmentTracker';
import { CodingProgress } from './CodingProgress';
import { AchievementGallery } from './AchievementGallery';
import { PlacementReadiness } from './PlacementReadiness';
import { saarthiApi } from './saarthiApi';
import type {
  SaarthiAssignment,
  SaarthiBadge,
  SaarthiCoding,
  SaarthiModule,
  SaarthiOverviewData,
  SaarthiPlacement,
  SaarthiScore,
  SyncStatus,
} from './types';

type AcademyTab =
  | 'overview'
  | 'scores'
  | 'modules'
  | 'assignments'
  | 'coding'
  | 'badges'
  | 'placement';

const TABS: Array<{ id: AcademyTab; label: string; Icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'OVERVIEW', Icon: LayoutDashboard },
  { id: 'scores', label: 'TEST SCORES', Icon: FileBarChart2 },
  { id: 'modules', label: 'MODULES', Icon: BookOpen },
  { id: 'assignments', label: 'ASSIGNMENTS', Icon: CheckSquare },
  { id: 'coding', label: 'CODING', Icon: Code2 },
  { id: 'badges', label: 'BADGES', Icon: Award },
  { id: 'placement', label: 'PLACEMENT', Icon: Briefcase },
];

export function SaarthiDashboard() {
  const { openPortfolio, notify, sfx } = useSystem();
  const [tab, setTab] = useState<AcademyTab>('overview');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('ready');
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [backendOffline, setBackendOffline] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [ownerKey, setOwnerKey] = useState<string>('');
  const [showImport, setShowImport] = useState(false);
  const [importCategory, setImportCategory] = useState<string>('scores');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  const [overview, setOverview] = useState<SaarthiOverviewData | null>(null);
  const [scores, setScores] = useState<SaarthiScore[]>([]);
  const [modules, setModules] = useState<SaarthiModule[]>([]);
  const [assignments, setAssignments] = useState<SaarthiAssignment[]>([]);
  const [coding, setCoding] = useState<SaarthiCoding[]>([]);
  const [badges, setBadges] = useState<SaarthiBadge[]>([]);
  const [placement, setPlacement] = useState<SaarthiPlacement[]>([]);

  const loadAll = useCallback(async () => {
    try {
      const [ov, sc, md, asg, cd, bg, pl] = await Promise.all([
        saarthiApi.getOverview(),
        saarthiApi.getScores(),
        saarthiApi.getModules(),
        saarthiApi.getAssignments(),
        saarthiApi.getCoding(),
        saarthiApi.getBadges(),
        saarthiApi.getPlacement(),
      ]);
      setBackendOffline(false);
      setOverview(ov.data);
      setScores(sc.data || []);
      setModules(md.data || []);
      setAssignments(asg.data || []);
      setCoding(cd.data || []);
      setBadges(bg.data || []);
      setPlacement(pl.data || []);
      setLastSynced(ov.last_synced);
      setSyncStatus(ov.status === 'no_data' ? 'ready' : ov.status);
      setStatusMessage(ov.message);
    } catch {
      setBackendOffline(true);
      setSyncStatus('failed');
      setStatusMessage(
        'FastAPI backend unreachable at /api/saarthi. Start backend (uvicorn backend.main:app --port 8000) to view live or imported student data.'
      );
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSync = async () => {
    if (!ownerKey.trim()) {
      setSyncStatus('auth_required');
      setStatusMessage(
        'Enter your backend PORTFOLIO_OWNER_API_KEY above to authorize synchronization.'
      );
      return;
    }
    sfx('tap');
    setSyncStatus('syncing');
    setStatusMessage('Requesting authorized Saarthi 360 synchronization...');
    try {
      const res = await saarthiApi.sync(ownerKey.trim());
      setSyncStatus(res.status);
      setLastSynced(res.last_synced || lastSynced);
      setStatusMessage(res.message);
      await loadAll();
      notify(
        res.success ? 'SYNC COMPLETED' : 'SYNC NOTICE',
        res.message,
        res.success ? 'cyan' : 'violet'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Synchronization failed.';
      setSyncStatus(msg.includes('401') || msg.toLowerCase().includes('key') ? 'auth_required' : 'failed');
      setStatusMessage(msg);
      notify('SYNC FAILED', msg, 'violet');
    }
  };

  const handleImport = async (e: FormEvent) => {
    e.preventDefault();
    if (!importFile) {
      setStatusMessage('Select a CSV, JSON, or PDF report file to import.');
      return;
    }
    if (!ownerKey.trim()) {
      setSyncStatus('auth_required');
      setStatusMessage('Enter your PORTFOLIO_OWNER_API_KEY to authorize file import.');
      return;
    }
    setImporting(true);
    try {
      const isCsv = importFile.name.toLowerCase().endsWith('.csv');
      const res = await saarthiApi.importFile(
        importFile,
        isCsv ? importCategory : null,
        ownerKey.trim()
      );
      setStatusMessage(res.message);
      setImportFile(null);
      await loadAll();
      notify('IMPORT COMPLETE', res.message, 'cyan');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Import failed.';
      setStatusMessage(msg);
      notify('IMPORT FAILED', msg, 'violet');
    } finally {
      setImporting(false);
    }
  };

  return (
    <section
      id="academy"
      className="relative min-h-screen bg-[#03040b] pt-26 pb-24 text-[#f4f6ff]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button
          id="academy-back-btn"
          type="button"
          onClick={() => {
            sfx('tap');
            openPortfolio('home');
          }}
          className="mb-6 inline-flex items-center gap-2 rounded-lg border border-[#00c8ff]/35 bg-[#080d25]/80 px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#00c8ff] transition hover:border-[#00c8ff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          BACK TO PORTFOLIO
        </button>

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.26em] text-[#a855f7]">
              <GraduationCap className="h-4 w-4" />
              [ HUNTER ACADEMY · SAARTHI 360 ]
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[0.06em] text-[#f4f6ff] text-glow-mana sm:text-4xl">
              CDAC STUDENT COMMAND CENTER
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Track your training, analyze your performance, and level up your technical abilities.
              Every metric is sourced strictly from authorized backend records or validated manual
              imports — zero fabricated numbers.
            </p>
          </div>
          <span className="rounded-md border border-[#a855f7]/45 bg-[#792eff]/18 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-violet-200">
            CDAC PGCP-DBDA
          </span>
        </div>

        {/* Sync Bar + Owner Key (in-memory only, never saved to localStorage) */}
        <div className="system-panel mb-6 space-y-4 rounded-2xl border-[#00c8ff]/30 bg-[#080d25]/85 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SaarthiSyncButton
              status={syncStatus}
              lastSynced={lastSynced}
              onSync={handleSync}
            />
            <button
              id="saarthi-toggle-import-btn"
              type="button"
              onClick={() => {
                sfx('tap');
                setShowImport((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#a855f7]/45 bg-[#792eff]/15 px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-violet-100 transition hover:border-[#a855f7]"
            >
              <Upload className="h-3.5 w-3.5" />
              {showImport ? 'HIDE IMPORT' : 'MANUAL IMPORT (CSV / JSON / PDF)'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-4">
            <KeyRound className="h-4 w-4 text-[#00c8ff]" />
            <input
              id="saarthi-owner-key"
              type="password"
              value={ownerKey}
              onChange={(e) => setOwnerKey(e.target.value)}
              placeholder="Owner API Key (X-Owner-Key — kept in memory only, never stored)"
              autoComplete="off"
              className="min-w-[240px] flex-1 rounded-lg border border-slate-700/90 bg-[#03040b] px-3 py-1.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-[#00c8ff] focus:outline-none"
            />
            {statusMessage && (
              <p
                className={`w-full font-mono text-[11px] ${
                  backendOffline || syncStatus === 'failed'
                    ? 'text-rose-300'
                    : syncStatus === 'auth_required'
                    ? 'text-amber-200'
                    : 'text-[#00c8ff]'
                }`}
              >
                {statusMessage}
              </p>
            )}
          </div>

          {/* Optional Manual Report Import Form */}
          {showImport && (
            <form
              onSubmit={handleImport}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#a855f7]/35 bg-[#03040b]/85 p-4 md:grid-cols-12 md:items-end"
            >
              <label className="block md:col-span-5">
                <span className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-violet-300">
                  DOWNLOADED REPORT (.JSON / .CSV / .PDF) — RAW SAARTHI CODING JSON AUTO-SANITIZED
                </span>
                <input
                  type="file"
                  accept=".json,.csv,.pdf"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080d25] px-3 py-1.5 text-xs text-slate-200 file:mr-3 file:rounded file:border-0 file:bg-[#246bff]/30 file:px-2.5 file:py-1 file:text-xs file:text-[#00c8ff]"
                />
              </label>
              <label className="block md:col-span-4">
                <span className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-violet-300">
                  CSV CATEGORY (IF .CSV)
                </span>
                <select
                  value={importCategory}
                  onChange={(e) => setImportCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080d25] px-3 py-2 text-xs text-white focus:border-[#00c8ff] focus:outline-none"
                >
                  <option value="scores">Test Scores (scores)</option>
                  <option value="modules">Module Progress (modules)</option>
                  <option value="assignments">Assignments (assignments)</option>
                  <option value="coding">Coding Tests (coding)</option>
                </select>
              </label>
              <button
                type="submit"
                disabled={importing || !importFile}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#a855f7]/60 bg-[#792eff]/30 px-4 font-mono text-[11px] font-bold text-white transition hover:border-[#a855f7] disabled:opacity-50 md:col-span-3"
              >
                <Upload className="h-3.5 w-3.5" />
                {importing ? 'IMPORTING...' : 'VALIDATE & IMPORT'}
              </button>
            </form>
          )}
        </div>

        {/* Category Tabs */}
        <div className="mb-6 flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                id={`academy-tab-${id}`}
                type="button"
                onClick={() => {
                  sfx('tap');
                  setTab(id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-[10px] font-bold tracking-[0.14em] transition ${
                  active
                    ? 'border-[#00c8ff] bg-gradient-to-r from-[#246bff]/35 to-[#792eff]/35 text-white shadow-[0_0_18px_rgba(0,200,255,0.22)]'
                    : 'border-slate-800 bg-[#080d25]/60 text-slate-400 hover:border-slate-600 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Active View */}
        {tab === 'overview' && <SaarthiOverview overview={overview} />}
        {tab === 'scores' && <TestPerformance scores={scores} />}
        {tab === 'modules' && <ModuleProgress modules={modules} />}
        {tab === 'assignments' && <AssignmentTracker assignments={assignments} />}
        {tab === 'coding' && <CodingProgress coding={coding} />}
        {tab === 'badges' && <AchievementGallery badges={badges} />}
        {tab === 'placement' && <PlacementReadiness items={placement} />}

        {/* Architecture & Security Disclosure */}
        <div className="mt-10 rounded-xl border border-slate-800/90 bg-[#080d25]/60 p-5 text-xs leading-relaxed text-slate-400">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00c8ff]" />
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#00c8ff]">
                VERIFIED INTEGRATION NOTES — SAARTHI 360
              </p>
              <p className="mt-1.5">
                Public repository inspection of <code>CDACMum/Saarthi360</code> confirmed the active
                app uses a custom token-based session against <strong>Supabase</strong> (with a
                legacy unused Google Sheets script in <code>one.js</code>). No third-party OAuth
                API exists and no dedicated <code>badges</code> table exists upstream. This
                dashboard never embeds credentials, never bypasses authentication, and displays{' '}
                <code>DATA NOT AVAILABLE</code> whenever records are missing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
