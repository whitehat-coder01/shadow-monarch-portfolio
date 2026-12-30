import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BrainCircuit,
  Download,
  FolderGit2,
  GraduationCap,
  Lock,
  Shield,
  Terminal,
  Trophy,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  HUNTER_STATUS_FIELDS,
  LEVEL_META,
  PROJECTS,
  SITE_CONFIG,
  SKILL_BRANCHES,
} from '../data/portfolio';
import { EXPLORATION_BADGES, useSystem } from './SystemContext';

type StatusTab = 'overview' | 'skills' | 'projects' | 'achievements' | 'education';

export function HunterStatusModal() {
  const {
    hunterStatusOpen,
    setHunterStatusOpen,
    openPortfolio,
    unlockedIds,
    setTerminalOpen,
    unlockBadge,
    sfx,
    notify,
  } = useSystem();
  const [tab, setTab] = useState<StatusTab>('overview');

  useEffect(() => {
    if (!hunterStatusOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHunterStatusOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [hunterStatusOpen, setHunterStatusOpen]);

  const progressPct = Math.round((unlockedIds.length / EXPLORATION_BADGES.length) * 100);

  const jumpTo = (sectionId: string) => {
    sfx('tap');
    setHunterStatusOpen(false);
    window.setTimeout(() => {
      openPortfolio(sectionId);
    }, 80);
  };

  return (
    <AnimatePresence>
      {hunterStatusOpen && (
        <motion.div
          key="hunter-status-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setHunterStatusOpen(false)}
          className="fixed inset-0 z-[92] flex items-center justify-center bg-[#03050f]/88 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hunter-status-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="system-panel system-corners flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-cyan-400/45"
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-cyan-400/20 bg-[#070d24]/90 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/45 bg-cyan-500/12 text-cyan-300">
                  <Shield className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10px] tracking-[0.24em] text-cyan-300 uppercase">
                    [ INTERACTIVE CHARACTER STATUS ]
                  </p>
                  <h2
                    id="hunter-status-title"
                    className="font-[family-name:var(--font-display)] text-base font-bold tracking-[0.08em] text-white sm:text-lg"
                  >
                    {SITE_CONFIG.displayName} — HUNTER STATUS
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setHunterStatusOpen(false)}
                aria-label="Close Hunter Status"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-200 transition hover:border-violet-400/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800/90 bg-[#050a1c]/90 px-4 py-2.5 sm:px-7">
              {(
                [
                  { id: 'overview', label: 'OVERVIEW', Icon: Shield },
                  { id: 'skills', label: 'SKILLS', Icon: BrainCircuit },
                  { id: 'projects', label: 'QUESTS', Icon: FolderGit2 },
                  { id: 'achievements', label: 'ACHIEVEMENTS', Icon: Trophy },
                  { id: 'education', label: 'EDUCATION', Icon: GraduationCap },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      sfx('tap');
                      setTab(id);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-1.5 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] transition ${
                      active
                        ? 'border-cyan-400/65 bg-gradient-to-r from-blue-600/25 to-violet-600/25 text-white shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              {tab === 'overview' && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div className="flex flex-col items-center md:col-span-4">
                    <div className="relative aspect-[1200/1132] w-44 overflow-hidden rounded-2xl border border-cyan-400/45 bg-[#070f28] shadow-[0_0_32px_rgba(37,99,235,0.32)]">
                      <img
                        src={SITE_CONFIG.hunterAvatar}
                        alt="Harsh Jadhav — 3D Neon Hunter Profile Avatar"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-3 font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
                      {SITE_CONFIG.displayName}
                    </p>
                    <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-300">
                      {SITE_CONFIG.location}
                    </p>

                    <div className="mt-5 flex w-full flex-col gap-2">
                      <a
                        href={SITE_CONFIG.resumeUrl}
                        download
                        onClick={() => notify('ACCESS GRANTED', 'Downloading Resume PDF.')}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-400/50 bg-blue-600/20 px-4 py-2 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-white transition hover:border-cyan-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                        RESUME PDF
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setHunterStatusOpen(false);
                          setTerminalOpen(true);
                          unlockBadge('terminal', 'violet');
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-violet-400/45 bg-violet-600/15 px-4 py-2 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-violet-100 transition hover:border-violet-300"
                      >
                        <Terminal className="h-3.5 w-3.5" />
                        OPEN TERMINAL
                      </button>
                    </div>
                  </div>

                  <div className="space-y-5 md:col-span-8">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {HUNTER_STATUS_FIELDS.map((field) => (
                        <div
                          key={field.label}
                          className="rounded-lg border border-slate-800 bg-slate-950/65 px-3.5 py-2.5"
                        >
                          <p className="font-mono text-[9px] tracking-[0.2em] text-cyan-400">
                            {field.label}
                          </p>
                          <p className="mt-0.5 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.08em] text-white">
                            {field.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Session Exploration Unlock Progress */}
                    <div className="rounded-xl border border-violet-400/30 bg-[#080d26]/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-violet-300">
                          <Award className="h-3.5 w-3.5" />
                          PORTFOLIO EXPLORATION
                        </span>
                        <span className="font-mono text-[11px] font-bold text-cyan-300">
                          {unlockedIds.length} / {EXPLORATION_BADGES.length} UNLOCKED ({progressPct}%)
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] via-[#2563eb] to-[#9333ea] transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {EXPLORATION_BADGES.map((b) => {
                          const unlocked = unlockedIds.includes(b.id);
                          return (
                            <div
                              key={b.id}
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[10px] ${
                                unlocked
                                  ? 'border-cyan-400/45 bg-cyan-500/10 text-cyan-100'
                                  : 'border-slate-800 bg-slate-950/50 text-slate-500'
                              }`}
                            >
                              {unlocked ? (
                                <Award className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                              ) : (
                                <Lock className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                              )}
                              <span className="truncate font-mono">{b.title}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'skills' && (
                <div className="space-y-4">
                  {SKILL_BRANCHES.map((branch) => (
                    <div key={branch.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.14em] text-cyan-300">
                        {branch.title}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {branch.skills.map((s) => (
                          <span
                            key={s.id}
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${LEVEL_META[s.level].className}`}
                          >
                            <span className="font-medium text-white">{s.name}</span>
                            <span className="font-mono text-[9px] opacity-80">
                              {LEVEL_META[s.level].short}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => jumpTo('skills')}
                    className="rounded-lg border border-cyan-400/45 bg-blue-600/15 px-4 py-2 font-mono text-xs text-cyan-200 transition hover:border-cyan-300"
                  >
                    Jump to Interactive Skill Tree →
                  </button>
                </div>
              )}

              {tab === 'projects' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PROJECTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => jumpTo('projects')}
                      className="rounded-xl border border-slate-800 bg-slate-950/65 p-4 text-left transition hover:border-cyan-400/50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-cyan-400">
                          QUEST {p.questNo} · {p.rank}-RANK
                        </span>
                        <span className="font-mono text-[9px] text-slate-500">
                          {p.githubUrl ? 'REPO LINKED' : 'PENDING'}
                        </span>
                      </div>
                      <p className="mt-1 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        {p.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{p.categoryLabel}</p>
                    </button>
                  ))}
                </div>
              )}

              {tab === 'achievements' && (
                <div className="space-y-3">
                  {ACHIEVEMENTS.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/65 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                          {a.title}
                        </p>
                        <span className="font-mono text-[10px] text-violet-300">{a.badge}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-cyan-300">{a.organization}</p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">{a.summary}</p>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'education' && (
                <div className="space-y-4">
                  {EDUCATION.map((e) => (
                    <div
                      key={e.id}
                      className="rounded-xl border border-cyan-400/25 bg-slate-950/65 p-4"
                    >
                      <p className="font-mono text-[10px] text-cyan-400">{e.period}</p>
                      <p className="mt-1 text-sm font-bold text-white">{e.degree}</p>
                      <p className="text-xs text-violet-300">{e.institution}</p>
                      <p className="mt-2 text-xs text-slate-300">{e.summary}</p>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => jumpTo('education')}
                    className="rounded-lg border border-violet-400/45 bg-violet-600/15 px-4 py-2 font-mono text-xs text-violet-200 transition hover:border-violet-300"
                  >
                    Open Full Certifications Vault →
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
