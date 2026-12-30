import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, CheckCircle2, Flame, Shield, Trophy, Users } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/portfolio';
import { SectionHeader } from '../components/SectionHeader';
import { FloatingPanel } from '../components/FloatingPanel';
import { ScrollReveal } from '../components/ScrollReveal';

gsap.registerPlugin(ScrollTrigger);

const ICONS = [Flame, Users, Trophy, Shield, Award, CheckCircle2];

export function AchievementsSection() {
  const railRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const wrap = wrapRef.current;
    if (!rail || !wrap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rail,
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 78%',
            end: 'bottom 68%',
            scrub: 0.4,
          },
        }
      );
    }, wrap);
    return () => ctx.revert();
  }, []);

  return (
    <section id="achievements" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          systemTag="SHADOW ARMY"
          title="EXPERIENCE & ACHIEVEMENTS"
          subtitle="Verified leadership roles, intensive technical training, hackathon collaboration, and community service milestones — with zero fabricated employment history."
          accent="violet"
        />

        {/* Vertical Shadow Energy Timeline */}
        <div ref={wrapRef} className="relative pl-7 sm:pl-12">
          {/* Glowing vertical rail scrubbed by GSAP ScrollTrigger */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-[2px] bg-slate-800/70 sm:left-4"
          />
          <div
            ref={railRef}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-[2px] bg-gradient-to-b from-[#00c8ff] via-[#792eff] to-[#a855f7] shadow-[0_0_16px_rgba(0,200,255,0.65)] sm:left-4"
          />

          <div className="space-y-8">
            {ACHIEVEMENTS.map((item, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              const isViolet = item.accent === 'violet';
              return (
                <ScrollReveal key={item.id} direction={idx % 2 === 0 ? 'left' : 'right'} delay={0.04}>
                  <div className="relative">
                    {/* Timeline node */}
                    <div
                      className={`absolute top-6 -left-[25px] flex h-5 w-5 items-center justify-center rounded-full border-2 bg-[#03040b] sm:-left-[40px] sm:h-6 sm:w-6 ${
                        isViolet
                          ? 'border-[#a855f7] shadow-[0_0_16px_rgba(121,46,255,0.75)]'
                          : 'border-[#00c8ff] shadow-[0_0_16px_rgba(0,200,255,0.75)]'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${isViolet ? 'bg-[#a855f7]' : 'bg-[#00c8ff]'}`}
                      />
                    </div>

                    {/* Floating 3D Card */}
                    <FloatingPanel depth={0.75} accent={isViolet ? 'violet' : 'cyan'} className="rounded-xl">
                      <div
                        className={`system-panel system-corners p-5 sm:p-7 ${
                          isViolet ? 'system-panel-violet' : ''
                        }`}
                      >
                        <span className="corner-tr" />
                        <span className="corner-bl" />

                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                            isViolet
                              ? 'border-violet-400/40 bg-violet-500/12 text-violet-300'
                              : 'border-cyan-400/40 bg-cyan-500/12 text-cyan-300'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                              {item.phase}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.18em] ${
                                isViolet
                                  ? 'border-violet-400/45 bg-violet-500/18 text-violet-200'
                                  : 'border-cyan-400/45 bg-cyan-500/18 text-cyan-200'
                              }`}
                            >
                              {item.badge}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tracking-[0.04em] text-white sm:text-lg">
                            {item.title}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-cyan-300/90">
                            {item.organization}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-md border border-slate-700/80 bg-slate-950/70 px-3 py-1 font-mono text-[10px] text-slate-300">
                        {item.period}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300">{item.summary}</p>

                    <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-800/80 pt-4 sm:grid-cols-2">
                      {item.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300/95">
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                              isViolet ? 'bg-violet-400' : 'bg-cyan-400'
                            }`}
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                      </div>
                    </FloatingPanel>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
