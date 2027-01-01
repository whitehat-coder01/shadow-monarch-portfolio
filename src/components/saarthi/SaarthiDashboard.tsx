import { useCallback, useState, type FormEvent } from 'react';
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
import { demoOverview, demoScores, demoModules, demoAssignments, demoCoding, demoBadges, demoPlacement } from './demoData';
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

// Public builds always render a synthetic demo. Real data is available only
// from the loopback Vite development server and authenticated local API.
export function SaarthiDashboard() {
  const [ownerMode, setOwnerMode] = useState(false);
  const canUseOwner = import.meta.env.DEV &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

  return (
    <>
      {canUseOwner && (
        <div className="mx-auto max-w-7xl px-4 pt-24">
          <button type="button" aria-pressed={ownerMode}
            onClick={() => setOwnerMode(value => !value)}
            className="rounded-lg border border-cyan-400/50 px-4 py-2 font-mono text-xs text-cyan-300">
            {ownerMode ? 'LOCK PRIVATE DASHBOARD / RETURN TO DEMO' : 'OPEN LOCAL PRIVATE DASHBOARD'}
          </button>
        </div>
      )}
      {canUseOwner && ownerMode ? <SaarthiOwnerDashboard /> : <SaarthiDemo />}
    </>
  );
}

function SaarthiDemo() {
  const { openPortfolio, sfx } = useSystem();
  const [tab, setTab] = useState<AcademyTab>('overview');
  return (
    <section id="academy" className="relative min-h-screen bg-[#03040b] pt-26 pb-24 text-[#f4f6ff]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => openPortfolio('home')}
          className="mb-6 inline-flex items-center gap-2 rounded-lg border border-cyan-400/35 px-3.5 py-2 font-mono text-xs text-cyan-300">
          <ArrowLeft className="h-4 w-4" /> BACK TO PORTFOLIO
        </button>
        <p className="font-mono text-xs tracking-widest text-violet-300">HUNTER ACADEMY</p>
        <h1 className="mt-2 text-3xl font-extrabold text-glow-mana sm:text-4xl">STUDENT COMMAND CENTER</h1>
        <div role="note" className="system-panel my-6 rounded-xl border-violet-400/50 p-4">
          <strong className="text-violet-300">PUBLIC DEMO — SYNTHETIC DATA</strong>
          <p className="mt-2 text-sm text-slate-300">
            Explore a fictional student dashboard. All sample scores, progress and badges
            are illustrative and are not Harsh's academic results or live Saarthi records.
            No backend connection, personal data, credentials or uploads are required.
          </p>
        </div>
        <div className="mb-6 flex gap-1.5 overflow-x-auto pb-1">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={tab === id}
              onClick={() => { sfx('tap'); setTab(id); }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs ${tab === id ? 'border-cyan-400 bg-cyan-500/15 text-white' : 'border-slate-800 text-slate-400'}`}>
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
        {tab === 'overview' && <SaarthiOverview overview={demoOverview} demo />}
        {tab === 'scores' && <TestPerformance scores={demoScores} />}
        {tab === 'modules' && <ModuleProgress modules={demoModules} />}
        {tab === 'assignments' && <AssignmentTracker assignments={demoAssignments} />}
        {tab === 'coding' && <CodingProgress coding={demoCoding} />}
        {tab === 'badges' && <AchievementGallery badges={demoBadges} />}
        {tab === 'placement' && <PlacementReadiness items={demoPlacement} />}
        <p className="mt-6 text-xs text-slate-400">Synthetic demonstration only. The real dashboard is owner-only and runs locally.</p>
      </div>
    </section>
  );
}

function SaarthiOwnerDashboard() {
  const { openPortfolio, notify, sfx } = useSystem();
  const [tab, setTab] = useState<AcademyTab>('overview');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('auth_required');
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(false);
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

  const loadAll = useCallback(async (key: string) => {
    setLoading(true);
    try {
      const [ov, sc, md, asg, cd, bg, pl] = await Promise.all([
        saarthiApi.getOverview(key),
        saarthiApi.getScores(key),
        saarthiApi.getModules(key),
        saarthiApi.getAssignments(key),
        saarthiApi.getCoding(key),
        saarthiApi.getBadges(key),
        saarthiApi.getPlacement(key),
      ]);
      setBackendOffline(false);
      setAuthorized(true);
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
    } catch (err) {
      // Fail closed. Never leave prior private data visible after a failed read.
      setAuthorized(false);
      setOverview(null);
      setScores([]); setModules([]); setAssignments([]); setCoding([]);
      setBadges([]); setPlacement([]); setLastSynced(null);
      setShowImport(false); setImportFile(null);
      setOwnerKey('');
      const denied = err instanceof Error && err.message.startsWith('HTTP 401');
      setBackendOffline(!denied);
      setSyncStatus(denied ? 'auth_required' : 'failed');
      setStatusMessage(denied
        ? 'Owner authentication failed. Enter the correct local owner key.'
        : 'Local backend unavailable. Start FastAPI on 127.0.0.1:8000 and retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSync = async () => {
    if (!authorized || !ownerKey.trim()) {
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
      await loadAll(ownerKey.trim());
      notify(
        res.success ? 'SYNC COMPLETED' : 'SYNC NOTICE',
        res.success ? 'Local synchronization finished.' : 'Review the private dashboard for details.',
        res.success ? 'cyan' : 'violet'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Synchronization failed.';
      setSyncStatus(msg.includes('401') || msg.toLowerCase().includes('key') ? 'auth_required' : 'failed');
      setStatusMessage(msg);
      if (msg.startsWith('HTTP 401')) await loadAll(ownerKey.trim());
      notify('SYNC FAILED', 'Open the private dashboard for details.', 'violet');
    }
  };

  const handleImport = async (e: FormEvent) => {
    e.preventDefault();
    if (!importFile || loading || importing || syncStatus === 'syncing') {
      setStatusMessage('Select a CSV, JSON, or PDF report file to import.');
      return;
    }
    if (!authorized || !ownerKey.trim()) {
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
      setImportFile(null);
      if (res.status === 'partial') {
        setStatusMessage(res.message);
        notify('PDF REVIEW', 'Preview only; no records imported.', 'violet');
        return;
      }
      await loadAll(ownerKey.trim());
      setStatusMessage(res.message);
      notify('IMPORT COMPLETE', 'Local import request completed.', 'cyan');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Import failed.';
      setStatusMessage(msg);
      if (msg.startsWith('HTTP 401')) await loadAll(ownerKey.trim());
      notify('IMPORT FAILED', 'Open the private dashboard for details.', 'violet');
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
              [ PRIVATE HUNTER ACADEMY · SAARTHI 360 ]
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
              disabled={!authorized || loading || importing || syncStatus === 'syncing'}
            />
            <button
              id="saarthi-toggle-import-btn"
              type="button"
              disabled={!authorized || loading || importing || syncStatus === 'syncing'}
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
              disabled={authorized || loading}
              aria-label="Local owner API key"
              placeholder="Local owner API key — memory only"
              autoComplete="off"
              className="min-w-[240px] flex-1 rounded-lg border border-slate-700/90 bg-[#03040b] px-3 py-1.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-[#00c8ff] focus:outline-none"
            />
            {!authorized && (
              <button type="button" disabled={loading || !ownerKey.trim()}
                onClick={() => void loadAll(ownerKey.trim())}
                className="rounded-lg border border-cyan-400/50 px-4 py-2 text-xs text-cyan-300 disabled:opacity-50">
                {loading ? 'AUTHENTICATING…' : 'UNLOCK PRIVATE DASHBOARD'}
              </button>
            )}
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
          {authorized && showImport && (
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
                disabled={loading || importing || syncStatus === 'syncing' || !importFile}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#a855f7]/60 bg-[#792eff]/30 px-4 font-mono text-[11px] font-bold text-white transition hover:border-[#a855f7] disabled:opacity-50 md:col-span-3"
              >
                <Upload className="h-3.5 w-3.5" />
                {importing ? 'IMPORTING...' : 'VALIDATE & IMPORT'}
              </button>
            </form>
          )}
        </div>

        {/* Category Tabs */}
        {authorized ? (<>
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

        </>) : (
          <p role="status" className="system-panel rounded-xl p-6 text-slate-300">
            Private dashboard locked. Authenticate to view actual student records.
          </p>
        )}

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
