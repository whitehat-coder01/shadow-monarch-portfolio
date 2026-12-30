import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BarChart3, BrainCircuit, Cpu, Database, FolderGit2, Sparkles } from 'lucide-react';
import { StatsLab } from '../components/lab/StatsLab';
import { MLPlaygroundLab } from '../components/lab/MLPlaygroundLab';
import { DeepLearningLab } from '../components/lab/DeepLearningLab';
import { AIAttentionLab } from '../components/lab/AIAttentionLab';
import { RagSearchLab } from '../components/lab/RagSearchLab';
import { useSystem, type LabTabId } from '../components/SystemContext';

const LAB_TABS: Array<{ id: LabTabId; label: string; desc: string; Icon: typeof Cpu }> = [
  { id: 'ml', label: 'ML PLAYGROUND', desc: 'Drag Regression · kNN Boundaries · DBSCAN · CareCost', Icon: Cpu },
  { id: 'stats', label: 'STATISTICS', desc: 'Animated CLT Stream · Hover Bins · Test Picker', Icon: BarChart3 },
  { id: 'dl', label: 'DEEP LEARNING', desc: 'Auto-Train Loss Curve · Vanishing Gradients', Icon: BrainCircuit },
  { id: 'ai', label: 'AI & ATTENTION', desc: 'SVG Arcs · Temp τ · EN → HI Alignment', Icon: Sparkles },
  { id: 'rag', label: 'RAG SEARCH', desc: '14 Verified Facts · TF-IDF Cosine Pipeline', Icon: Database },
];

export function AILabSection() {
  const { labTab, setLabTab, openPortfolio, sfx } = useSystem();
  const currentMeta = LAB_TABS.find((t) => t.id === labTab) || LAB_TABS[0];

  return (
    <section
      id="lab"
      className="relative min-h-screen overflow-hidden pt-26 pb-24 sm:pt-30"
    >
      {/* Subtle Ambient Lab Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_18%_12%,rgba(37,99,235,0.14),transparent_62%),radial-gradient(ellipse_55%_45%_at_86%_16%,rgba(147,51,234,0.14),transparent_62%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Workspace Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-cyan-400/20 pb-6">
          <div>
            <button
              id="lab-back-btn"
              type="button"
              onClick={() => {
                sfx('tap');
                openPortfolio('home');
              }}
              className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#070d22]/80 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-cyan-200 transition hover:border-cyan-400/60 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              BACK TO PORTFOLIO
            </button>

            <h1 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[0.06em] text-white text-glow-mana sm:text-4xl">
              AI / ML INTELLIGENCE LAB
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Dedicated interactive workspace separated from the main portfolio for cleaner browsing. Experiment with live simulations below or inspect CareCost’s real recorded holdout scoreboard.
            </p>
          </div>

          <span className="rounded-lg border border-violet-400/40 bg-violet-600/15 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-violet-200">
            5 INTERACTIVE MODULES
          </span>
        </div>

        {/* Dedicated Lab Module Cards / Tabs */}
        <div className="mb-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {LAB_TABS.map(({ id, label, desc, Icon }) => {
            const active = labTab === id;
            return (
              <button
                key={id}
                id={`lab-tab-${id}`}
                type="button"
                onClick={() => {
                  sfx('tap');
                  setLabTab(id);
                }}
                className={`group flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-cyan-400/75 bg-gradient-to-br from-blue-600/28 via-[#091230]/95 to-violet-600/28 shadow-[0_0_24px_rgba(34,211,238,0.2)]'
                    : 'border-slate-800/90 bg-[#05091a]/80 hover:border-cyan-400/40 hover:bg-[#08102b]/85'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon className={`h-4 w-4 ${active ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'}`} />
                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                  )}
                </div>
                <span className="mt-2.5 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-white">
                  {label}
                </span>
                <span className="mt-1 line-clamp-2 text-[10px] leading-snug text-slate-400">
                  {desc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Interactive Lab Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={labTab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-slate-400">
              <span>ACTIVE MODULE: <strong className="text-cyan-300">{currentMeta.label}</strong></span>
              <span className="hidden sm:inline">{currentMeta.desc}</span>
            </div>

            {labTab === 'ml' && <MLPlaygroundLab />}
            {labTab === 'stats' && <StatsLab />}
            {labTab === 'dl' && <DeepLearningLab />}
            {labTab === 'ai' && <AIAttentionLab />}
            {labTab === 'rag' && <RagSearchLab />}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Workspace Footer Navigation */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
          <button
            type="button"
            onClick={() => openPortfolio('home')}
            className="inline-flex items-center gap-2 font-mono text-xs text-slate-300 transition hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Main Portfolio
          </button>

          <button
            type="button"
            onClick={() => openPortfolio('projects')}
            className="inline-flex items-center gap-2 rounded-lg border border-violet-400/45 bg-violet-600/15 px-4 py-2 font-mono text-xs font-semibold text-violet-100 transition hover:border-violet-300"
          >
            <FolderGit2 className="h-4 w-4" />
            View Verified Projects →
          </button>
        </div>
      </div>
    </section>
  );
}
