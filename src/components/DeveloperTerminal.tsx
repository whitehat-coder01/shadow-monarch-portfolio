import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import {
  ABOUT_CONTENT,
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  LEVEL_META,
  NAV_ITEMS,
  PROJECTS,
  SITE_CONFIG,
  SKILL_BRANCHES,
} from '../data/portfolio';
import { useSystem } from './SystemContext';

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'head' | 'err';
  text: string;
}

const QUICK_CMDS = ['help', 'lab', 'about', 'skills', 'projects', 'achievements', 'education', 'contact', 'status'];

export function DeveloperTerminal() {
  const {
    terminalOpen,
    setTerminalOpen,
    setHunterStatusOpen,
    openLab,
    openPortfolio,
    askAssistant,
    sfx,
  } = useSystem();

  const [lines, setLines] = useState<TermLine[]>([
    { id: 1, kind: 'head', text: 'SHADOW MONARCH OS — DEVELOPER TERMINAL v2.0' },
    { id: 2, kind: 'out', text: 'Verified data interface for Harsh Rakesh Jadhav. Type `help` to list commands.' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(3);

  const push = (items: Array<{ kind: TermLine['kind']; text: string }>) => {
    setLines((prev) => [
      ...prev,
      ...items.map((i) => ({ id: nextId.current++, ...i })),
    ]);
  };

  useEffect(() => {
    if (!terminalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => inputRef.current?.focus(), 100);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setTerminalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [terminalOpen, setTerminalOpen]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [lines]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    sfx('tap');
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistIdx(-1);
    setInput('');

    push([{ kind: 'cmd', text: `harsh@shadow-monarch:~$ ${trimmed}` }]);

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ').toLowerCase();

    if (cmd === 'clear') {
      setLines([{ id: nextId.current++, kind: 'head', text: 'CONSOLE CLEARED.' }]);
      return;
    }

    if (cmd === 'exit' || cmd === 'quit') {
      setTerminalOpen(false);
      return;
    }

    if (cmd === 'help') {
      push([
        { kind: 'head', text: 'AVAILABLE COMMANDS' },
        { kind: 'out', text: '  help                 List available commands' },
        { kind: 'out', text: '  about / whoami       Player identity, education & career focus' },
        { kind: 'out', text: '  skills               Technical stack (with honest proficiency tags)' },
        { kind: 'out', text: '  projects             List all 7 verified quests' },
        { kind: 'out', text: '  project <keyword>    Inspect a project (e.g. project gridsense)' },
        { kind: 'out', text: '  achievements         Leadership, hackathon & NSS milestones' },
        { kind: 'out', text: '  education            Degrees & focus areas' },
        { kind: 'out', text: '  certs                Certifications & simulations' },
        { kind: 'out', text: '  contact              LinkedIn, GitHub & Resume link' },
        { kind: 'out', text: '  lab                  Open dedicated AI/ML Intelligence Lab tab' },
        { kind: 'out', text: '  status               Open Interactive Hunter Status window' },
        { kind: 'out', text: '  system <question>    Ask the SYSTEM AI assistant' },
        { kind: 'out', text: '  goto <section>       Jump to home|about|skills|projects|achievements|education|contact|lab' },
        { kind: 'out', text: '  clear | exit         Clear screen or close terminal' },
      ]);
      return;
    }

    if (cmd === 'about' || cmd === 'whoami') {
      push([
        { kind: 'head', text: `PLAYER: ${SITE_CONFIG.fullName.toUpperCase()}` },
        { kind: 'out', text: `ROLE:     ${SITE_CONFIG.subtitle}` },
        { kind: 'out', text: `LOCATION: ${SITE_CONFIG.location}` },
        { kind: 'out', text: '' },
        { kind: 'out', text: ABOUT_CONTENT.intro[0] },
        { kind: 'out', text: `OBJECTIVE: ${ABOUT_CONTENT.objective}` },
      ]);
      return;
    }

    if (cmd === 'skills') {
      const out: Array<{ kind: TermLine['kind']; text: string }> = [
        { kind: 'head', text: 'SKILL TREE MATRIX (verified levels)' },
      ];
      for (const b of SKILL_BRANCHES) {
        if (arg && !b.title.toLowerCase().includes(arg) && !b.id.includes(arg)) continue;
        const list = b.skills
          .map((s) => `${s.name} [${LEVEL_META[s.level].short}]`)
          .join(', ');
        out.push({ kind: 'out', text: `${b.title.padEnd(17)} : ${list}` });
      }
      push(out.length > 1 ? out : [{ kind: 'err', text: `No branch matching "${arg}".` }]);
      return;
    }

    if (cmd === 'projects') {
      push([
        { kind: 'head', text: 'QUEST ARCHIVE (source: github.com/whitehat-coder01)' },
        ...PROJECTS.map((p) => ({
          kind: 'out' as const,
          text: `[${p.questNo}] ${p.title.padEnd(32)} | ${p.rank}-RANK | ${p.categoryLabel}`,
        })),
        { kind: 'out', text: 'Tip: run `project gridsense` or `project carecost` for details.' },
      ]);
      return;
    }

    if (cmd === 'project') {
      if (!arg) {
        push([{ kind: 'err', text: 'Usage: project <opspilot|gridsense|aws|lending|upi|sortpath|carecost>' }]);
        return;
      }
      const match = PROJECTS.find(
        (p) => p.id.toLowerCase().includes(arg) || p.title.toLowerCase().includes(arg)
      );
      if (!match) {
        push([{ kind: 'err', text: `Quest "${arg}" not found. Run \`projects\` to list all.` }]);
        return;
      }
      push([
        { kind: 'head', text: `QUEST ${match.questNo} · ${match.title} (${match.categoryLabel})` },
        { kind: 'out', text: match.summary },
        { kind: 'out', text: `STACK:  ${match.technologies.join(', ')}` },
        { kind: 'out', text: `REPO:   ${match.githubUrl || 'Repository pending'}` },
        ...(match.recordedMetrics
          ? [{ kind: 'out' as const, text: `STUDY:  ${match.recordedMetrics.map((m) => `${m.label}=${m.value}`).join(' | ')}` }]
          : []),
      ]);
      return;
    }

    if (cmd === 'achievements') {
      push([
        { kind: 'head', text: 'SHADOW ARMY — VERIFIED ACHIEVEMENTS' },
        ...ACHIEVEMENTS.map((a) => ({
          kind: 'out' as const,
          text: `• ${a.title} (${a.organization}) — ${a.period}`,
        })),
      ]);
      return;
    }

    if (cmd === 'education') {
      push([
        { kind: 'head', text: 'ACADEMIC ARCHIVE' },
        ...EDUCATION.map((e) => ({
          kind: 'out' as const,
          text: `• ${e.degree} — ${e.institution} [${e.period}]`,
        })),
      ]);
      return;
    }

    if (cmd === 'certs' || cmd === 'certifications') {
      push([
        { kind: 'head', text: 'CREDENTIAL VAULT' },
        ...CERTIFICATIONS.map((c) => ({
          kind: 'out' as const,
          text: `• ${c.title} — ${c.issuer} (${c.date})`,
        })),
      ]);
      return;
    }

    if (cmd === 'contact') {
      push([
        { kind: 'head', text: 'CONTACT CHANNELS' },
        { kind: 'out', text: `GitHub   : ${SITE_CONFIG.github}` },
        { kind: 'out', text: `LinkedIn : ${SITE_CONFIG.linkedin}` },
        { kind: 'out', text: `Resume   : ${SITE_CONFIG.resumeUrl}` },
        {
          kind: 'out',
          text: `Email    : ${SITE_CONFIG.email || 'Use Contact form or LinkedIn for direct reply'}`,
        },
      ]);
      return;
    }

    if (cmd === 'status') {
      setTerminalOpen(false);
      setHunterStatusOpen(true);
      return;
    }

    if (cmd === 'system') {
      setTerminalOpen(false);
      askAssistant(rest.join(' ') || 'help');
      return;
    }

    if (cmd === 'lab' || cmd === 'labs') {
      setTerminalOpen(false);
      openLab();
      return;
    }

    if (cmd === 'goto') {
      if (arg === 'lab' || arg === 'labs' || arg === 'ai-lab') {
        setTerminalOpen(false);
        openLab();
        return;
      }
      const target = NAV_ITEMS.find((n) => n.id === arg);
      if (!target) {
        push([
          {
            kind: 'err',
            text: `Unknown section "${arg}". Try: ${[...NAV_ITEMS.map((n) => n.id), 'lab'].join(', ')}`,
          },
        ]);
        return;
      }
      setTerminalOpen(false);
      openPortfolio(target.id);
      return;
    }

    push([
      { kind: 'err', text: `Command not found: "${cmd}". Type \`help\` for available commands.` },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const lower = input.toLowerCase();
      const found = QUICK_CMDS.find((c) => c.startsWith(lower));
      if (found) setInput(found);
    }
  };

  return (
    <AnimatePresence>
      {terminalOpen && (
        <motion.div
          key="terminal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setTerminalOpen(false)}
          className="fixed inset-0 z-[93] flex items-center justify-center bg-[#02040c]/86 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Developer Terminal"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="system-panel system-corners flex h-[540px] max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border-cyan-400/45 bg-[#050816]/96 shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

            {/* Titlebar */}
            <div className="flex items-center justify-between border-b border-cyan-400/20 bg-[#070d22] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <TerminalIcon className="h-4 w-4 text-cyan-300" />
                <span className="font-mono text-xs font-semibold tracking-[0.14em] text-slate-100">
                  harsh@shadow-monarch: ~
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTerminalOpen(false)}
                aria-label="Close Developer Terminal"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 text-slate-300 transition hover:border-violet-400/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Output Stream */}
            <div
              ref={bodyRef}
              onClick={() => inputRef.current?.focus()}
              className="flex-1 space-y-1.5 overflow-y-auto px-4 py-4 font-mono text-xs leading-relaxed sm:px-5"
            >
              {lines.map((line) => (
                <div
                  key={line.id}
                  className={
                    line.kind === 'cmd'
                      ? 'pt-1 font-semibold text-cyan-300'
                      : line.kind === 'head'
                      ? 'font-bold tracking-[0.12em] text-violet-300'
                      : line.kind === 'err'
                      ? 'text-rose-300'
                      : 'whitespace-pre-wrap text-slate-200'
                  }
                >
                  {line.text || '\u00A0'}
                </div>
              ))}
            </div>

            {/* Quick Command Bar */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-800/80 bg-[#040714] px-4 py-2">
              {QUICK_CMDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => runCommand(c)}
                  className="shrink-0 rounded border border-slate-700/80 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[10px] text-slate-300 transition hover:border-cyan-400/55 hover:text-cyan-200"
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Prompt Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-cyan-400/25 bg-[#060b1e] px-4 py-3 font-mono text-xs sm:px-5"
            >
              <span className="shrink-0 font-semibold text-cyan-400">harsh@system:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                spellCheck={false}
                placeholder="Type a command (try: help, projects, skills)..."
                className="flex-1 bg-transparent text-white placeholder:text-slate-600 focus:outline-none"
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
