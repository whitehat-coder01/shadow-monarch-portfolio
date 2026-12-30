import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, ExternalLink, Send, Sparkles, X } from 'lucide-react';
import { answerSystemQuery, type AssistantAnswer } from '../utils/assistantEngine';
import { useSystem } from './SystemContext';

interface ChatMessage {
  id: number;
  role: 'user' | 'system';
  text?: string;
  answer?: AssistantAnswer;
}

const SUGGESTIONS = [
  'Tell me about GridSense',
  'What are Harsh’s skills?',
  'Explain CareCost metrics',
  'Education & CDAC',
  'How can I contact Harsh?',
];

export function SystemAssistant() {
  const {
    assistantOpen,
    setAssistantOpen,
    assistantSeedQuery,
    clearAssistantSeed,
    openPortfolio,
    unlockBadge,
    sfx,
  } = useSystem();

  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'system',
      answer: {
        title: 'SYSTEM ASSISTANT READY',
        body: [
          'Ask anything about Harsh’s projects, technical stack, architecture decisions, education, certifications, or achievements.',
          'Responses are grounded strictly in verified portfolio data — zero fabricated metrics.',
        ],
      },
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, assistantOpen]);

  const sendQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    sfx('tap');
    setMessages((prev) => [...prev, { id: nextId.current++, role: 'user', text: trimmed }]);
    setInput('');
    setTyping(true);

    window.setTimeout(() => {
      const answer = answerSystemQuery(trimmed);
      setMessages((prev) => [...prev, { id: nextId.current++, role: 'system', answer }]);
      setTyping(false);
      sfx('notify');
    }, 360);
  };

  useEffect(() => {
    if (assistantOpen && assistantSeedQuery) {
      sendQuery(assistantSeedQuery);
      clearAssistantSeed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assistantOpen, assistantSeedQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleAction = (sectionId?: string) => {
    if (sectionId) {
      setAssistantOpen(false);
      openPortfolio(sectionId);
    }
  };

  return (
    <>
      {/* Floating SYSTEM Launcher Pill */}
      <motion.button
        id="system-ai-launcher"
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => {
          sfx('open');
          const next = !assistantOpen;
          setAssistantOpen(next);
          if (next) unlockBadge('assistant', 'violet');
        }}
        aria-label="Toggle SYSTEM AI Portfolio Assistant"
        className="fixed right-4 bottom-4 z-[75] inline-flex items-center gap-2 rounded-full border border-cyan-400/55 bg-gradient-to-r from-[#07132f]/95 via-[#0f1740]/95 to-[#1f1140]/95 px-4 py-2.5 font-[family-name:var(--font-display)] text-[11px] font-bold tracking-[0.14em] text-white shadow-[0_0_26px_rgba(34,211,238,0.28),0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl transition hover:border-violet-400/80 sm:right-6 sm:bottom-6"
      >
        <Sparkles className="h-4 w-4 text-cyan-300" />
        <span>{assistantOpen ? 'CLOSE' : 'SYSTEM AI'}</span>
      </motion.button>

      {/* Assistant Chat Panel */}
      <AnimatePresence>
        {assistantOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            aria-label="SYSTEM AI Portfolio Assistant"
            className="system-panel system-corners fixed right-4 bottom-18 z-[76] flex h-[500px] max-h-[75vh] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border-cyan-400/45 shadow-[0_24px_70px_rgba(0,0,0,0.8)] sm:right-6 sm:bottom-20"
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-cyan-400/20 bg-[#060c22]/95 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/45 bg-blue-600/20 text-cyan-300">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.14em] text-white">
                    SYSTEM
                  </p>
                  <p className="font-mono text-[9px] tracking-[0.18em] text-cyan-300">
                    VERIFIED PORTFOLIO AI
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssistantOpen(false)}
                aria-label="Close SYSTEM AI"
                className="text-slate-400 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl rounded-br-sm border border-violet-400/40 bg-violet-600/25 px-3.5 py-2 text-xs text-white">
                      {m.text}
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="flex justify-start">
                    <div className="max-w-[94%] rounded-xl rounded-bl-sm border border-cyan-400/25 bg-[#08102a]/90 p-3.5 text-xs leading-relaxed text-slate-200">
                      <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-cyan-300">
                        {m.answer?.title}
                      </p>
                      <div className="mt-1.5 space-y-1.5">
                        {m.answer?.body.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                      {m.answer?.bullets && m.answer.bullets.length > 0 && (
                        <ul className="mt-2 space-y-1 border-t border-slate-800/90 pt-2 text-[11px] text-slate-300">
                          {m.answer.bullets.map((b, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {m.answer?.actions && m.answer.actions.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {m.answer.actions.map((a) =>
                            a.href ? (
                              <a
                                key={a.label}
                                href={a.href}
                                target={a.external ? '_blank' : undefined}
                                rel={a.external ? 'noreferrer' : undefined}
                                download={a.download}
                                className="inline-flex items-center gap-1 rounded border border-cyan-400/40 bg-blue-600/15 px-2 py-1 font-mono text-[10px] text-cyan-200 transition hover:border-cyan-300"
                              >
                                {a.label}
                                {a.external && <ExternalLink className="h-2.5 w-2.5" />}
                              </a>
                            ) : (
                              <button
                                key={a.label}
                                type="button"
                                onClick={() => handleAction(a.sectionId)}
                                className="rounded border border-violet-400/40 bg-violet-600/15 px-2 py-1 font-mono text-[10px] text-violet-200 transition hover:border-violet-300"
                              >
                                {a.label} →
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {typing && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/25 bg-[#08102a] px-3 py-2 font-mono text-[10px] text-cyan-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                  Querying verified portfolio index...
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-800/80 bg-[#05091a] px-3 py-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendQuery(s)}
                  className="shrink-0 rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-cyan-400/20 bg-[#060c22] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, CDAC..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question to SYSTEM"
                className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg border border-cyan-400/55 bg-blue-600/25 text-cyan-200 transition hover:border-cyan-300 hover:bg-violet-600/30"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
