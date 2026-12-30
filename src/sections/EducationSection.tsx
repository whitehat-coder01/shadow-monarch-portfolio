import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronDown, Clock, ExternalLink, GraduationCap, PlusCircle } from 'lucide-react';
import { CERTIFICATIONS, EDUCATION } from '../data/portfolio';
import { SectionHeader } from '../components/SectionHeader';
import { FloatingPanel } from '../components/FloatingPanel';
import { ScrollReveal } from '../components/ScrollReveal';
import { useSystem } from '../components/SystemContext';

export function EducationSection() {
  const { sfx } = useSystem();
  const [expandedId, setExpandedId] = useState<string | null>('aws-basic');

  const toggle = (id: string) => {
    sfx('tap');
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="education" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          systemTag="SYSTEM ARCHIVE"
          title="EDUCATION & CERTIFICATIONS"
          subtitle="Academic degrees and expandable credential archive. New certificates and verification URLs can be appended directly in the portfolio data file."
        />

        {/* Education Timeline Cards */}
        <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {EDUCATION.map((edu, idx) => (
            <ScrollReveal key={edu.id} direction={idx === 0 ? 'left' : 'right'} delay={idx * 0.08}>
              <FloatingPanel depth={0.9} accent={idx === 0 ? 'cyan' : 'violet'} className="h-full rounded-xl">
                <div className="system-panel system-corners h-full p-6 sm:p-8">
                  <span className="corner-tr" />
                  <span className="corner-bl" />

                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#00c8ff]/40 bg-[#00c8ff]/12 text-[#00c8ff]">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="rounded-md border border-[#00c8ff]/35 bg-[#00c8ff]/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#00c8ff]">
                      {edu.period}
                    </span>
                  </div>

                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.04em] text-[#f4f6ff] sm:text-xl">
                    {edu.degree}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-[#a855f7]">{edu.institution}</p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">{edu.summary}</p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {edu.focusAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-md border border-slate-700/80 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] text-slate-300"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </FloatingPanel>
            </ScrollReveal>
          ))}
        </div>

        {/* Certifications Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-violet-300 uppercase">
              [ CREDENTIAL VAULT ]
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold tracking-[0.06em] text-white">
              CERTIFICATIONS &amp; SIMULATIONS
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-950/70 px-3 py-1.5 font-mono text-[10px] text-slate-300">
            <PlusCircle className="h-3.5 w-3.5 text-cyan-400" />
            Click any card to expand details
          </span>
        </div>

        {/* Expandable Achievement Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATIONS.map((cert) => {
            const isOpen = expandedId === cert.id;
            const pending = cert.status === 'details-pending';
            return (
              <motion.div
                key={cert.id}
                layout
                className={`system-panel overflow-hidden rounded-xl transition ${
                  cert.highlight ? 'system-panel-violet border-violet-400/40' : ''
                } ${isOpen ? 'border-cyan-400/55' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => toggle(cert.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start justify-between gap-3 p-5 text-left"
                >
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2">
                      {pending ? (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/12 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.14em] text-amber-200">
                          <Clock className="h-3 w-3" />
                          PENDING DETAILS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded border border-cyan-400/35 bg-cyan-500/12 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.14em] text-cyan-200">
                          <BadgeCheck className="h-3 w-3" />
                          {cert.date.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold leading-snug text-white">{cert.title}</h4>
                    <p className="mt-1 font-mono text-[10px] text-slate-400">
                      {cert.issuer} · {cert.platform}
                    </p>
                  </div>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-cyan-300' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden border-t border-slate-800/80"
                    >
                      <div className="space-y-3 bg-slate-950/55 px-5 py-4 text-xs leading-relaxed text-slate-300">
                        <p>{cert.summary}</p>
                        {cert.verifyUrl ? (
                          <a
                            href={cert.verifyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 hover:underline"
                          >
                            Verify Credential <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <p className="font-mono text-[10px] text-slate-500">
                            Verification URL not attached yet.
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
