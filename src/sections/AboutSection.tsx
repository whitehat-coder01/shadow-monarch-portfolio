import { motion } from 'framer-motion';
import { Compass, GraduationCap, Layers, Shield, Target } from 'lucide-react';
import { ABOUT_CONTENT, EDUCATION, HUNTER_STATUS_FIELDS, SITE_CONFIG } from '../data/portfolio';
import { SectionHeader } from '../components/SectionHeader';
import { ParallaxDepthLayer } from '../components/ScrollReveal';
import { EnergyOrb } from '../components/EnergyOrb';

export function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden py-24 sm:py-28">
      <ParallaxDepthLayer
        speed={44}
        className="pointer-events-none absolute top-20 -right-24 z-0 opacity-35"
      >
        <EnergyOrb size="lg" tint="violet" />
      </ParallaxDepthLayer>
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          systemTag="PLAYER PROFILE"
          title="HUNTER STATUS"
          subtitle="A grounded overview of my background, academic foundation, technical focus areas, and engineering direction."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT — RPG Player Status Card with Static HQ Avatar */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="system-panel system-corners system-scanlines overflow-visible p-5 sm:p-6 lg:col-span-5"
          >
            <span className="corner-tr" />
            <span className="corner-bl" />

            <div className="mb-4 flex items-center justify-between border-b border-[#00c8ff]/20 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#00c8ff]" />
                <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#00c8ff]">
                  STATUS WINDOW
                </span>
              </div>
              <span className="rounded border border-[#a855f7]/50 bg-[#792eff]/20 px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-bold tracking-[0.16em] text-[#f4f6ff]">
                S-RANK
              </span>
            </div>

            <div className="relative mx-auto mb-6 aspect-[1291/1218] w-full max-w-[330px] overflow-hidden rounded-2xl border border-[#00c8ff]/35 bg-[#03040b] shadow-[0_0_32px_rgba(36,107,255,0.28)]">
              <img
                src={SITE_CONFIG.hunterAvatarHQ}
                alt="Harsh Rakesh Jadhav — S-Rank Shadow Monarch Hunter Profile"
                className="relative z-10 h-full w-full object-cover"
                loading="lazy"
                draggable={false}
              />
            </div>

            {/* Status Readout Table */}
            <dl className="space-y-2.5">
              {HUNTER_STATUS_FIELDS.map((field) => (
                <div
                  key={field.label}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-950/60 px-3.5 py-2.5"
                >
                  <dt className="font-mono text-[10px] font-semibold tracking-[0.2em] text-cyan-400/90">
                    {field.label}
                  </dt>
                  <dd className="font-[family-name:var(--font-system)] text-xs font-bold tracking-[0.1em] text-slate-100 sm:text-sm">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* RIGHT — Narrative, Career Direction, Interests */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="system-panel p-6 sm:p-8"
            >
              <p className="mb-4 font-mono text-[11px] tracking-[0.24em] text-violet-300 uppercase">
                // PROFILE DOSSIER
              </p>
              <div className="space-y-4 text-sm leading-relaxed text-slate-200/95 sm:text-base">
                {ABOUT_CONTENT.intro.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>

            {/* Direction + Objective Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.14 }}
                className="system-panel p-5 sm:p-6"
              >
                <div className="mb-3 flex items-center gap-2.5 text-cyan-300">
                  <Compass className="h-5 w-5" />
                  <h3 className="font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.15em] text-white uppercase">
                    Career Direction
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{ABOUT_CONTENT.careerDirection}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="system-panel system-panel-violet p-5 sm:p-6"
              >
                <div className="mb-3 flex items-center gap-2.5 text-violet-300">
                  <Target className="h-5 w-5" />
                  <h3 className="font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.15em] text-white uppercase">
                    Career Objective
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{ABOUT_CONTENT.objective}</p>
              </motion.div>
            </div>

            {/* Education Summary Strip */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="system-panel p-5 sm:p-6"
            >
              <div className="mb-4 flex items-center gap-2.5 text-cyan-300">
                <GraduationCap className="h-5 w-5" />
                <h3 className="font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.15em] text-white uppercase">
                  Academic Foundation
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {EDUCATION.map((edu) => (
                  <div
                    key={edu.id}
                    className="rounded-lg border border-cyan-400/20 bg-slate-950/60 p-4"
                  >
                    <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-400">
                      {edu.period}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {edu.id === 'cdac-pgcp-dbda' ? 'PGCP-DBDA' : 'B.E. Computer Engineering'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{edu.institution}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Technical Interests */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="system-panel p-5 sm:p-6"
            >
              <div className="mb-3.5 flex items-center gap-2.5 text-violet-300">
                <Layers className="h-5 w-5" />
                <h3 className="font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.15em] text-white uppercase">
                  Core Technical Interests
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {ABOUT_CONTENT.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-md border border-cyan-400/25 bg-cyan-500/8 px-3 py-1.5 text-xs font-medium text-cyan-100 transition hover:border-violet-400/50 hover:bg-violet-500/15"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
