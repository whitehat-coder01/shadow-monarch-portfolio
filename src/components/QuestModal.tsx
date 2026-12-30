import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  UserCheck,
  X,
} from 'lucide-react';
import type { ProjectQuest } from '../data/portfolio';

interface QuestModalProps {
  quest: ProjectQuest | null;
  onClose: () => void;
}

const ACCENT_NODE: Record<string, string> = {
  cyan: 'border-cyan-400/50 bg-cyan-500/12 text-cyan-200',
  blue: 'border-blue-400/50 bg-blue-500/12 text-blue-200',
  violet: 'border-violet-400/50 bg-violet-500/14 text-violet-200',
  indigo: 'border-indigo-400/50 bg-indigo-500/12 text-indigo-200',
};

export function QuestModal({ quest, onClose }: QuestModalProps) {
  useEffect(() => {
    if (!quest) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [quest, onClose]);

  return (
    <AnimatePresence>
      {quest && (
        <motion.div
          key="quest-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#01030a]/85 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quest-modal-title"
        >
          <motion.div
            key={quest.id}
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="system-panel system-corners relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border-cyan-400/40"
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

            {/* Sticky Header Image */}
            <div className="relative h-52 w-full overflow-hidden sm:h-64">
              <img
                src={quest.image}
                alt={`${quest.title} visual architecture artwork`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/55 to-transparent" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close quest details"
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/45 bg-[#030712]/80 text-slate-100 backdrop-blur-md transition hover:border-violet-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute right-5 bottom-4 left-5 sm:right-8 sm:left-8">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded border border-cyan-400/50 bg-cyan-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] text-cyan-200">
                    QUEST {quest.questNo}
                  </span>
                  <span className="rounded border border-violet-400/50 bg-violet-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] text-violet-200">
                    {quest.rank}-RANK
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-slate-300">
                    {quest.categoryLabel}
                  </span>
                </div>
                <h3
                  id="quest-modal-title"
                  className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[0.06em] text-white text-glow-mana sm:text-3xl"
                >
                  {quest.title}
                </h3>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-7 p-5 sm:p-8">
              {/* System Architecture Flow Diagram */}
              <div className="rounded-xl border border-cyan-400/25 bg-slate-950/70 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                  <Layers className="h-4 w-4" />
                  Architecture Pipeline Flow
                </div>
                <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center md:justify-between">
                  {quest.archFlow.map((node, idx) => (
                    <div key={node.label} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
                      <div
                        className={`w-full rounded-lg border px-3 py-2.5 text-center ${
                          ACCENT_NODE[node.accent || 'cyan']
                        }`}
                      >
                        <p className="font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.1em] text-white">
                          {node.label}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-300">{node.sub}</p>
                      </div>
                      {idx < quest.archFlow.length - 1 && (
                        <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-cyan-400/70 md:rotate-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Problem & Solution */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                  <h4 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-violet-300 uppercase">
                    Problem Statement
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{quest.problem}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                  <h4 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                    Solution Architecture
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{quest.solution}</p>
                </div>
              </div>

              {/* Contribution */}
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/6 p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                  <UserCheck className="h-4 w-4" />
                  My Contribution
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{quest.contribution}</p>
              </div>

              {/* Implementation Details */}
              <div>
                <h4 className="mb-3 font-mono text-[11px] font-semibold tracking-[0.2em] text-violet-300 uppercase">
                  Key Implementation Details
                </h4>
                <ul className="space-y-2.5">
                  {quest.implementationDetails.map((detail, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Verified Recorded Metrics (only when backed by repo data) */}
              {quest.recordedMetrics && quest.recordedMetrics.length > 0 && (
                <div>
                  <h4 className="mb-3 font-mono text-[11px] font-semibold tracking-[0.2em] text-cyan-300 uppercase">
                    Recorded Experimental Metrics (Study Output)
                  </h4>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {quest.recordedMetrics.map((m) => (
                      <div
                        key={m.label}
                        className="rounded-lg border border-cyan-400/25 bg-slate-950/70 p-3 text-center"
                      >
                        <p className="font-[family-name:var(--font-display)] text-base font-bold text-white sm:text-lg">
                          {m.value}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-400">{m.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Technologies */}
              <div>
                <h4 className="mb-3 font-mono text-[11px] font-semibold tracking-[0.2em] text-slate-400 uppercase">
                  Technologies Used
                </h4>
                <div className="flex flex-wrap gap-2">
                  {quest.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-cyan-400/25 bg-slate-900/80 px-3 py-1 font-mono text-[11px] text-cyan-100"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Honest Verification Caveat */}
              {quest.honestNote && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-500/8 p-4 text-xs leading-relaxed text-amber-100/90">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>{quest.honestNote}</span>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 pt-5">
                <div className="flex flex-wrap gap-3">
                  {quest.githubUrl ? (
                    <a
                      href={quest.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/18 px-5 py-2.5 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-white transition hover:border-cyan-300 hover:shadow-[0_0_22px_rgba(34,211,238,0.3)]"
                    >
                      <Github className="h-4 w-4" />
                      {quest.githubLabel.toUpperCase()}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-2.5 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-slate-400">
                      <Github className="h-4 w-4" />
                      REPO PENDING
                    </span>
                  )}

                  {quest.liveUrl && (
                    <a
                      href={quest.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-violet-400/55 bg-violet-500/18 px-5 py-2.5 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-violet-100 transition hover:border-violet-300"
                    >
                      <ExternalLink className="h-4 w-4" />
                      LIVE DEMO
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 px-4 py-2 font-mono text-[11px] tracking-[0.16em] text-slate-300 transition hover:border-slate-500 hover:text-white"
                >
                  CLOSE [ESC]
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
