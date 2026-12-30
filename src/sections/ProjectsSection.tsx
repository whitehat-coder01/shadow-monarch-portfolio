import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Eye, Github } from 'lucide-react';
import { PROJECT_FILTERS, PROJECTS, type ProjectQuest } from '../data/portfolio';
import { SectionHeader } from '../components/SectionHeader';
import { QuestModal } from '../components/QuestModal';
import { FloatingPanel } from '../components/FloatingPanel';
import { ScrollReveal } from '../components/ScrollReveal';
import { useSystem } from '../components/SystemContext';

function QuestCard({
  quest,
  index,
  hoveredId,
  onHover,
  onOpen,
}: {
  quest: ProjectQuest;
  index: number;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onOpen: (q: ProjectQuest) => void;
}) {
  const rankStyle =
    quest.rank === 'S'
      ? 'border-[#a855f7]/60 bg-[#792eff]/25 text-violet-100 shadow-[0_0_16px_rgba(121,46,255,0.34)]'
      : quest.rank === 'A'
      ? 'border-[#00c8ff]/55 bg-[#00c8ff]/18 text-[#00c8ff]'
      : 'border-indigo-400/45 bg-indigo-500/16 text-indigo-200';

  const isDimmed = hoveredId !== null && hoveredId !== quest.id;
  const dir = index % 3 === 0 ? 'left' : index % 3 === 2 ? 'right' : 'depth';

  return (
    <ScrollReveal direction={dir} delay={(index % 3) * 0.06} className="h-full">
      <div
        onMouseEnter={() => onHover(quest.id)}
        onMouseLeave={() => onHover(null)}
        className={`h-full transition-all duration-300 ${
          isDimmed ? 'scale-[0.985] opacity-72' : 'scale-100 opacity-100'
        }`}
      >
        <FloatingPanel depth={1.15} accent={quest.rank === 'S' ? 'violet' : 'cyan'} className="h-full rounded-xl">
          <motion.article
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="system-panel system-corners group flex h-full flex-col overflow-hidden rounded-xl transition-shadow hover:border-[#00c8ff]/55 hover:shadow-[0_0_38px_rgba(0,200,255,0.22)]"
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

      {/* Card Artwork Header */}
      <button
        type="button"
        onClick={() => onOpen(quest)}
        className="relative block h-48 w-full overflow-hidden text-left focus:outline-none sm:h-52"
        aria-label={`Open details for ${quest.title}`}
      >
        <img
          src={quest.image}
          alt={`${quest.title} visual preview`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050816] via-[#050816]/25 to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="rounded border border-cyan-400/40 bg-[#030712]/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-cyan-200 backdrop-blur-md">
            QUEST {quest.questNo}
          </span>
        </div>

        <span
          className={`absolute top-3 right-3 rounded border px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.18em] backdrop-blur-md ${rankStyle}`}
        >
          {quest.rank}-RANK
        </span>
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-cyan-400 uppercase">
          {quest.categoryLabel}
        </p>
        <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.05em] text-white transition group-hover:text-cyan-200">
          {quest.title}
        </h3>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-300/90">
          {quest.summary}
        </p>

        {/* Tech Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {quest.technologies.slice(0, 5).map((t) => (
            <span
              key={t}
              className="rounded border border-slate-700/80 bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] text-slate-300"
            >
              {t}
            </span>
          ))}
          {quest.technologies.length > 5 && (
            <span className="rounded border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              +{quest.technologies.length - 5}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-800/90 pt-4">
          <button
            type="button"
            onClick={() => onOpen(quest)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/12 px-3.5 py-2 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] text-cyan-100 transition hover:border-violet-400/70 hover:bg-violet-500/20"
          >
            <Eye className="h-3.5 w-3.5" />
            VIEW DETAILS
          </button>

          {quest.githubUrl ? (
            <a
              href={quest.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300 transition hover:text-cyan-300"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          ) : (
            <span className="font-mono text-[10px] text-slate-500">Repo pending</span>
          )}
        </div>
      </div>
    </motion.article>
        </FloatingPanel>
      </div>
    </ScrollReveal>
  );
}

export function ProjectsSection() {
  const { sfx, notify, unlockBadge } = useSystem();
  const [filter, setFilter] = useState<string>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedQuest, setSelectedQuest] = useState<ProjectQuest | null>(null);

  const visibleProjects =
    filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.filterKey === filter);

  const openQuest = (quest: ProjectQuest) => {
    sfx('open');
    setSelectedQuest(quest);
    unlockBadge('quest-detail', 'violet');
    notify('QUEST DOSSIER', `Opened ${quest.title} architecture briefing.`, 'violet');
  };

  return (
    <section id="projects" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          systemTag="QUEST ARCHIVE"
          title="FEATURED MISSIONS"
          subtitle="Verified engineering builds across Agentic AI, real-time streaming pipelines, cloud data engineering, statistical analytics, backend databases, and algorithm visualization — grounded directly in my GitHub repositories."
        />

        {/* Filter Bar */}
        <div className="mb-10 flex flex-wrap items-center gap-2">
          {PROJECT_FILTERS.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sfx('tap');
                  setFilter(tab.id);
                }}
                className={`rounded-lg border px-4 py-2 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.15em] transition ${
                  isActive
                    ? 'border-[#00c8ff]/70 bg-gradient-to-r from-[#246bff]/25 to-[#792eff]/25 text-white shadow-[0_0_20px_rgba(0,200,255,0.22)]'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-[#00c8ff]/35 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Project Grid */}
        <div
          style={{ perspective: '1200px' }}
          className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((quest, idx) => (
              <QuestCard
                key={quest.id}
                quest={quest}
                index={idx}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                onOpen={openQuest}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Truthfulness Note */}
        <p className="mt-8 text-center font-mono text-[11px] text-slate-400">
          SOURCE OF TRUTH:{' '}
          <a
            href="https://github.com/whitehat-coder01"
            target="_blank"
            rel="noreferrer"
            className="text-cyan-400 underline-offset-4 hover:underline"
          >
            github.com/whitehat-coder01
          </a>{' '}
          · Rank badges denote visual project-scope grouping, not formal certifications.
        </p>
      </div>

      <QuestModal quest={selectedQuest} onClose={() => setSelectedQuest(null)} />
    </section>
  );
}
