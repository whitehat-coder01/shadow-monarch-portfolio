import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Cloud, Code2, Cpu, Database, FolderGit2, Wrench } from 'lucide-react';
import { LEVEL_META, SKILL_BRANCHES, type SkillBranch, type SkillNode } from '../data/portfolio';
import { SectionHeader } from '../components/SectionHeader';
import { useSystem } from '../components/SystemContext';

const BRANCH_ICONS: Record<string, typeof Code2> = {
  programming: Code2,
  'ai-ml': BrainCircuit,
  'data-eng': Database,
  cloud: Cloud,
  tools: Wrench,
};

const COLOR_STYLES: Record<
  SkillBranch['color'],
  { border: string; glow: string; text: string; line: string; dot: string }
> = {
  cyan: {
    border: 'border-cyan-400/55',
    glow: 'shadow-[0_0_22px_rgba(34,211,238,0.32)]',
    text: 'text-cyan-300',
    line: '#22d3ee',
    dot: 'bg-cyan-400',
  },
  violet: {
    border: 'border-violet-400/55',
    glow: 'shadow-[0_0_22px_rgba(147,51,234,0.34)]',
    text: 'text-violet-300',
    line: '#9333ea',
    dot: 'bg-violet-400',
  },
  blue: {
    border: 'border-blue-400/55',
    glow: 'shadow-[0_0_22px_rgba(59,130,246,0.32)]',
    text: 'text-blue-300',
    line: '#3b82f6',
    dot: 'bg-blue-400',
  },
  indigo: {
    border: 'border-indigo-400/55',
    glow: 'shadow-[0_0_22px_rgba(99,102,241,0.32)]',
    text: 'text-indigo-300',
    line: '#6366f1',
    dot: 'bg-indigo-400',
  },
  sky: {
    border: 'border-cyan-400/55',
    glow: 'shadow-[0_0_22px_rgba(34,211,238,0.3)]',
    text: 'text-cyan-300',
    line: '#22d3ee',
    dot: 'bg-cyan-400',
  },
};

export function SkillTreeSection() {
  const { sfx, notify } = useSystem();
  const [activeBranchId, setActiveBranchId] = useState<string>('data-eng');
  const [selectedSkill, setSelectedSkill] = useState<SkillNode>(
    SKILL_BRANCHES[2].skills[1] // Kafka highlighted initially
  );

  const activeBranch = useMemo(
    () => SKILL_BRANCHES.find((b) => b.id === activeBranchId) || SKILL_BRANCHES[0],
    [activeBranchId]
  );

  const selectBranch = (branch: SkillBranch) => {
    sfx('tap');
    setActiveBranchId(branch.id);
    if (branch.skills.length > 0) {
      setSelectedSkill(branch.skills[0]);
    }
  };

  const selectSkill = (skill: SkillNode, branchId: string) => {
    sfx('open');
    setActiveBranchId(branchId);
    setSelectedSkill(skill);
    notify(
      'SKILL ACQUIRED',
      `${skill.name} — ${LEVEL_META[skill.level].label}`,
      skill.level === 'learning' ? 'violet' : 'cyan'
    );
  };

  return (
    <section id="skills" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          systemTag="SKILL TREE"
          title="ABILITIES & TECH MATRIX"
          subtitle="Interactive skill graph organized across five engineering branches. Each node honestly distinguishes project-applied skills from foundational and currently learning technologies."
          accent="violet"
        />

        {/* Legend */}
        <div className="mb-8 flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.18em]">
          {(['practical', 'familiar', 'learning'] as const).map((lvl) => (
            <span
              key={lvl}
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 ${LEVEL_META[lvl].className}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {LEVEL_META[lvl].short} — {LEVEL_META[lvl].label.toUpperCase()}
            </span>
          ))}
        </div>

        {/* Desktop Interactive Radial Skill Tree + Inspector */}
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* LEFT — Interactive Constellation Tree */}
          <div className="system-panel system-corners relative overflow-hidden p-5 sm:p-8 xl:col-span-8">
            <span className="corner-tr" />
            <span className="corner-bl" />

            {/* Branch Quick Tabs */}
            <div className="relative z-10 mb-6 flex flex-wrap gap-2">
              {SKILL_BRANCHES.map((branch) => {
                const Icon = BRANCH_ICONS[branch.id] || Cpu;
                const isActive = branch.id === activeBranchId;
                const st = COLOR_STYLES[branch.color];
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => selectBranch(branch)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.14em] transition ${
                      isActive
                        ? `${st.border} ${st.glow} bg-slate-900/90 text-white`
                        : 'border-slate-800 bg-slate-950/55 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? st.text : ''}`} />
                    {branch.title}
                  </button>
                );
              })}
            </div>

            {/* Interactive SVG Core + Branch Hub (Desktop md+) */}
            <div className="relative mx-auto hidden h-[360px] w-full max-w-[660px] md:block">
              <svg viewBox="0 0 660 360" className="h-full w-full" aria-hidden="true">
                {/* Ambient Concentric Rings */}
                <circle cx="330" cy="180" r="145" fill="none" stroke="rgba(34,211,238,0.12)" strokeDasharray="5 8" />
                <circle cx="330" cy="180" r="95" fill="none" stroke="rgba(147,51,234,0.16)" />

                {/* Connecting Lines from SHADOW CORE to 5 Branch Hubs */}
                {SKILL_BRANCHES.map((branch, idx) => {
                  const positions = [
                    { x: 118, y: 82 },
                    { x: 330, y: 48 },
                    { x: 542, y: 82 },
                    { x: 520, y: 274 },
                    { x: 140, y: 274 },
                  ];
                  const pos = positions[idx];
                  const isActive = branch.id === activeBranchId;
                  const stroke = isActive ? COLOR_STYLES[branch.color].line : 'rgba(148,163,184,0.22)';
                  return (
                    <g key={branch.id}>
                      <line
                        x1="330"
                        y1="180"
                        x2={pos.x}
                        y2={pos.y}
                        stroke={stroke}
                        strokeWidth={isActive ? 2.5 : 1.2}
                        strokeDasharray={isActive ? 'none' : '4 5'}
                      />
                      {isActive && (
                        <circle r="4" fill={stroke}>
                          <animateMotion
                            dur="2.1s"
                            repeatCount="indefinite"
                            path={`M330,180 L${pos.x},${pos.y}`}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Central Core Node */}
              <div className="pointer-events-none absolute top-1/2 left-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-cyan-400/55 bg-[#07112b] text-center shadow-[0_0_40px_rgba(34,211,238,0.28),inset_0_0_24px_rgba(147,51,234,0.22)]">
                <Cpu className="mb-1 h-5 w-5 text-cyan-300" />
                <span className="font-[family-name:var(--font-display)] text-[10px] font-bold tracking-[0.14em] text-white">
                  SYSTEM
                </span>
                <span className="font-mono text-[9px] tracking-[0.2em] text-violet-300">
                  CORE
                </span>
              </div>

              {/* 5 Positioned Branch Nodes */}
              {SKILL_BRANCHES.map((branch, idx) => {
                const coords = [
                  'top-[12%] left-[4%]',
                  'top-[2%] left-1/2 -translate-x-1/2',
                  'top-[12%] right-[4%]',
                  'bottom-[12%] right-[7%]',
                  'bottom-[12%] left-[7%]',
                ];
                const Icon = BRANCH_ICONS[branch.id] || Cpu;
                const isActive = branch.id === activeBranchId;
                const st = COLOR_STYLES[branch.color];
                return (
                  <motion.button
                    key={branch.id}
                    type="button"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => selectBranch(branch)}
                    className={`absolute ${coords[idx]} flex w-38 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left backdrop-blur-md transition ${
                      isActive
                        ? `${st.border} ${st.glow} bg-slate-900/95 text-white`
                        : 'border-slate-700/80 bg-slate-950/80 text-slate-300 hover:border-cyan-400/45'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-current/25 bg-slate-900 ${st.text}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.1em] text-white truncate">
                        {branch.shortTitle}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400">
                        {branch.skills.length} nodes
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Unlockable Ability Nodes Grid for Active Branch */}
            <div className="mt-4 border-t border-slate-800/90 pt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.14em] text-white">
                    {activeBranch.title} BRANCH
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{activeBranch.summary}</p>
                </div>
                <span className="font-mono text-[10px] tracking-[0.18em] text-cyan-400">
                  SELECT NODE TO INSPECT
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {activeBranch.skills.map((skill) => {
                    const isSelected = selectedSkill.id === skill.id;
                    const meta = LEVEL_META[skill.level];
                    return (
                      <motion.button
                        key={skill.id}
                        layout
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.22 }}
                        type="button"
                        onClick={() => selectSkill(skill, activeBranch.id)}
                        className={`group flex flex-col items-start rounded-xl border p-4 text-left transition ${
                          isSelected
                            ? 'border-cyan-400/75 bg-cyan-500/14 shadow-[0_0_24px_rgba(34,211,238,0.22)]'
                            : 'border-slate-800/90 bg-slate-950/65 hover:border-violet-400/50 hover:bg-slate-900/80'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-[family-name:var(--font-heading)] text-sm font-semibold text-white">
                            {skill.name}
                          </span>
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              skill.level === 'practical'
                                ? 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]'
                                : skill.level === 'familiar'
                                ? 'bg-indigo-400'
                                : 'bg-violet-400 shadow-[0_0_8px_#9333ea]'
                            }`}
                          />
                        </div>
                        <span
                          className={`mt-2.5 inline-flex rounded border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.16em] ${meta.className}`}
                        >
                          {meta.short}
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* RIGHT — Skill Inspector Window */}
          <div className="system-panel system-panel-violet system-corners flex flex-col justify-between p-6 xl:col-span-4">
            <span className="corner-tr" />
            <span className="corner-bl" />

            <div>
              <div className="mb-4 flex items-center justify-between border-b border-violet-400/20 pb-3">
                <span className="font-mono text-[10px] font-semibold tracking-[0.22em] text-violet-300">
                  [ ABILITY INSPECTOR ]
                </span>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.16em] ${LEVEL_META[selectedSkill.level].className}`}
                >
                  {LEVEL_META[selectedSkill.level].short}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSkill.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                >
                  <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-400 uppercase">
                    BRANCH: {activeBranch.title}
                  </p>
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-[0.06em] text-white text-glow-mana">
                    {selectedSkill.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    Status: {LEVEL_META[selectedSkill.level].label}
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-slate-200/95">
                    {selectedSkill.description}
                  </p>

                  <div className="mt-6">
                    <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-cyan-300 uppercase">
                      <FolderGit2 className="h-4 w-4" />
                      Linked Quests
                    </div>
                    {selectedSkill.linkedProjects.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedSkill.linkedProjects.map((proj) => (
                          <a
                            key={proj}
                            href="#projects"
                            onClick={() => sfx('tap')}
                            className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-100 transition hover:border-violet-400/60 hover:bg-violet-500/20"
                          >
                            {proj}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
                        Currently developing foundational &amp; coursework depth — no standalone quest linked yet.
                      </p>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Compact Overview Matrix */}
            <div className="mt-8 border-t border-slate-800/80 pt-5">
              <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-slate-400">
                TOTAL TRACKED ABILITIES
              </p>
              <div className="grid grid-cols-3 gap-2 text-center">
                {(['practical', 'familiar', 'learning'] as const).map((lvl) => {
                  const count = SKILL_BRANCHES.reduce(
                    (acc, b) => acc + b.skills.filter((s) => s.level === lvl).length,
                    0
                  );
                  return (
                    <div
                      key={lvl}
                      className="rounded-lg border border-slate-800 bg-slate-950/70 px-2 py-2.5"
                    >
                      <p className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                        {count}
                      </p>
                      <p className="font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase">
                        {lvl}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
