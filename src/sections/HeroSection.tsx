import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowDownRight,
  Download,
  Github,
  Linkedin,
  Mail,
  Play,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { EDUCATION, PROJECTS, SITE_CONFIG, SKILL_BRANCHES } from '../data/portfolio';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useSystem } from '../components/SystemContext';
import type { ParticleFormation } from '../components/ParticleCluster';

// Lazy-load Three.js particle background so Hero typography paints instantly
const MonarchScene3D = lazy(() =>
  import('../components/MonarchScene3D').then((m) => ({ default: m.MonarchScene3D }))
);

const FORMATIONS: Array<{ id: ParticleFormation; label: string }> = [
  { id: 'scattered', label: 'SCATTER' },
  { id: 'attract', label: 'ATTRACT' },
  { id: 'cluster', label: 'CLUSTER' },
  { id: 'orbit', label: 'ORBIT' },
  { id: 'explode', label: 'EXPLODE' },
  { id: 'reassemble', label: 'REASSEMBLE' },
];

const SceneFallback = (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_44%,rgba(36,107,255,0.18),transparent_56%),radial-gradient(ellipse_at_24%_28%,rgba(121,46,255,0.16),transparent_58%)]"
  />
);

const StaticNeonAvatar = (
  <div className="relative aspect-[1291/1218] w-full overflow-hidden rounded-2xl border border-[#00c8ff]/35 bg-[#03040b] shadow-[0_0_46px_rgba(36,107,255,0.32),0_0_70px_rgba(121,46,255,0.20)]">
    <img
      src={SITE_CONFIG.hunterAvatarHQ}
      alt="Harsh Rakesh Jadhav — S-Rank Shadow Monarch Hunter Profile"
      className="h-full w-full object-cover"
      draggable={false}
    />
  </div>
);

const StaticStudioPortrait = (
  <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#00c8ff]/30 bg-[radial-gradient(circle_at_50%_40%,rgba(36,107,255,0.20),rgba(121,46,255,0.16)_48%,#03040b_86%)] shadow-[0_0_40px_rgba(36,107,255,0.26)]">
    <img
      src={SITE_CONFIG.portrait}
      alt="Harsh Rakesh Jadhav — AI/ML & Data Engineer"
      className="h-full w-full object-contain object-bottom drop-shadow-[0_0_24px_rgba(0,200,255,0.38)]"
      draggable={false}
    />
  </div>
);

const COMMAND_STATS = [
  { label: 'VERIFIED QUESTS', value: String(PROJECTS.length), accent: 'text-[#00c8ff]' },
  { label: 'SKILL BRANCHES', value: String(SKILL_BRANCHES.length), accent: 'text-[#a855f7]' },
  { label: 'AI LAB MODULES', value: '5', accent: 'text-[#00c8ff]' },
  { label: 'DEGREES / TRACKS', value: String(EDUCATION.length), accent: 'text-[#a855f7]' },
];

export function HeroSection() {
  const { notify, sfx, introOpen, replayIntro, setHunterStatusOpen } = useSystem();
  const [visualMode, setVisualMode] = useState<'neon' | 'portrait'>('neon');
  const [formation, setFormation] = useState<ParticleFormation>('orbit');
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const badgeARef = useRef<HTMLDivElement>(null);
  const badgeBRef = useRef<HTMLDivElement>(null);

  // Subtle independent cursor-reactive depth parallax for floating holographic HUD chips
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      if (badgeARef.current) {
        badgeARef.current.style.transform = `translate3d(${(-nx * 24).toFixed(1)}px, ${(-ny * 18).toFixed(1)}px, 40px)`;
      }
      if (badgeBRef.current) {
        badgeBRef.current.style.transform = `translate3d(${(nx * 30).toFixed(1)}px, ${(ny * 22).toFixed(1)}px, 60px)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    if (introOpen) return;
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current.querySelectorAll('.hero-reveal'),
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.075,
            ease: 'power3.out',
            delay: 0.08,
          }
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [introOpen]);

  const scrollTo = (id: string) => {
    sfx('tap');
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 lg:pt-22 lg:pb-12"
    >
      {/* Lazy-Loaded Custom GLSL Shadow Monarch Particle Field */}
      <ErrorBoundary fallback={SceneFallback}>
        <Suspense fallback={SceneFallback}>
          <MonarchScene3D />
        </Suspense>
      </ErrorBoundary>

      {/* Atmospheric Depth Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_72%_46%,rgba(0,200,255,0.14),transparent_62%),radial-gradient(ellipse_48%_55%_at_80%_30%,rgba(121,46,255,0.18),transparent_60%),radial-gradient(ellipse_55%_45%_at_18%_75%,rgba(36,107,255,0.14),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="dungeon-floor-perspective pointer-events-none absolute right-0 bottom-[-140px] left-0 h-[360px] opacity-30"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* LEFT COLUMN — S-RANK COMMAND CENTER */}
        <div ref={titleRef} className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
          <div className="hero-reveal mb-5 flex flex-wrap items-center gap-2.5">
            <div className="system-panel system-corners inline-flex items-center gap-2 px-3.5 py-1.5">
              <span className="flex h-2 w-2 rounded-full bg-[#00c8ff] shadow-[0_0_10px_#00c8ff]" />
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00c8ff] uppercase">
                PLAYER HAS ENTERED THE SYSTEM.
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#a855f7]/60 bg-[#792eff]/20 px-3 py-1.5 font-[family-name:var(--font-display)] text-[10px] font-bold tracking-[0.18em] text-[#f4f6ff] shadow-[0_0_18px_rgba(121,46,255,0.3)]">
              <Sparkles className="h-3 w-3 text-[#a855f7]" />
              S-RANK HUNTER
            </span>
          </div>

          <p className="hero-reveal mb-2 font-mono text-[11px] tracking-[0.28em] text-[#a855f7] uppercase">
            // COMMAND CENTER · ACCESS GRANTED
          </p>

          <h1 className="hero-reveal font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-[0.06em] text-[#f4f6ff] text-glow-mana sm:text-5xl xl:text-6xl xl:leading-[1.05]">
            {SITE_CONFIG.displayName}
          </h1>

          <p className="hero-reveal mt-3 font-[family-name:var(--font-system)] text-lg font-bold tracking-[0.18em] text-[#00c8ff] sm:text-xl">
            {SITE_CONFIG.title}
          </p>

          <p className="hero-reveal mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            &ldquo;{SITE_CONFIG.tagline}&rdquo;
          </p>
          <p className="hero-reveal mt-1 font-mono text-xs tracking-[0.1em] text-[#a855f7]/90">
            {SITE_CONFIG.secondaryTagline}
          </p>

          {/* Verified Credential Strip */}
          <div className="hero-reveal mt-5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-200">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#00c8ff]/30 bg-[#080d25]/85 px-2.5 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00c8ff]" />
              CDAC PGCP-DBDA
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#a855f7]/35 bg-[#080d25]/85 px-2.5 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#a855f7]" />
              B.E. Computer Engg · Mumbai Univ.
            </span>
            <span className="rounded-md border border-slate-700/80 bg-[#080d25]/75 px-2.5 py-1.5 text-slate-300">
              {SITE_CONFIG.location}
            </span>
          </div>

          {/* Animated Honest Command Stats */}
          <div className="hero-reveal mt-6 grid w-full max-w-lg grid-cols-2 gap-2.5 sm:grid-cols-4">
            {COMMAND_STATS.map((s) => (
              <div
                key={s.label}
                className="rounded-lg border border-[#00c8ff]/20 bg-[#080d25]/75 px-3 py-2.5 backdrop-blur-md"
              >
                <p className={`font-[family-name:var(--font-display)] text-xl font-extrabold ${s.accent}`}>
                  {s.value}
                </p>
                <p className="mt-0.5 font-mono text-[8px] tracking-[0.14em] text-slate-400">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="hero-reveal mt-7 flex flex-wrap items-center gap-3">
            <button
              id="hero-explore-btn"
              type="button"
              onClick={() => {
                notify('SHADOW MONARCH', 'Navigating to Quest Log.');
                scrollTo('projects');
              }}
              className="group inline-flex items-center gap-2 rounded-lg border border-[#00c8ff]/75 bg-gradient-to-r from-[#246bff]/50 via-[#246bff]/38 to-[#792eff]/50 px-5 py-3 font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.16em] text-[#f4f6ff] shadow-[0_0_28px_rgba(36,107,255,0.38)] transition duration-200 hover:-translate-y-0.5 hover:border-[#00c8ff] hover:shadow-[0_0_38px_rgba(0,200,255,0.48)]"
            >
              <span>VIEW PROJECTS</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <button
              id="hero-contact-btn"
              type="button"
              onClick={() => scrollTo('contact')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#a855f7]/55 bg-[#080d25]/85 px-5 py-3 font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.16em] text-violet-100 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-[#a855f7] hover:bg-[#792eff]/25 hover:shadow-[0_0_26px_rgba(121,46,255,0.36)]"
            >
              <Mail className="h-4 w-4" />
              <span>CONTACT ME</span>
            </button>

            <a
              id="hero-resume-btn"
              href={SITE_CONFIG.resumeUrl}
              download
              onClick={() => {
                sfx('open');
                notify('ACCESS GRANTED', 'Downloading Resume PDF.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#00c8ff]/35 bg-[#080d25]/75 px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#00c8ff] transition hover:border-[#00c8ff] hover:bg-[#246bff]/20"
            >
              <Download className="h-3.5 w-3.5" />
              RESUME
            </a>
          </div>

          {/* Direct Links + Replay Awakening */}
          <div className="hero-reveal mt-6 flex flex-wrap items-center gap-2.5">
            <a
              href={SITE_CONFIG.github}
              target="_blank"
              rel="noreferrer"
              onClick={() => sfx('tap')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#080d25]/75 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-[#00c8ff]/50 hover:text-[#00c8ff]"
            >
              <Github className="h-3.5 w-3.5" />
              whitehat-coder01
            </a>
            <a
              href={SITE_CONFIG.linkedin}
              target="_blank"
              rel="noreferrer"
              onClick={() => sfx('tap')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#080d25]/75 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-[#a855f7]/55 hover:text-[#a855f7]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              LinkedIn
            </a>
            <button
              id="hero-status-btn"
              type="button"
              onClick={() => {
                sfx('open');
                setHunterStatusOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#080d25]/75 px-3 py-1.5 font-mono text-[10px] text-cyan-200 transition hover:border-[#00c8ff]/55"
            >
              <Shield className="h-3.5 w-3.5" />
              STATUS
            </button>
            <button
              id="hero-replay-intro-btn"
              type="button"
              onClick={() => {
                sfx('open');
                replayIntro();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#792eff]/45 bg-[#792eff]/14 px-3 py-1.5 font-mono text-[10px] text-[#a855f7] transition hover:border-[#a855f7] hover:text-white"
            >
              <Play className="h-3 w-3" />
              REPLAY INTRO
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN — STATIC HIGH-RES NEON HUNTER AVATAR + STUDIO PORTRAIT TOGGLE */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55 }}
          className="order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-6 lg:items-end"
        >
          <div className="relative w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[500px]">
            {/* Clean Static Holographic HUD Badges (no image movement) */}
            <div
              ref={badgeARef}
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 -left-7 z-30 hidden rounded-lg border border-[#00c8ff]/45 bg-[#080d25]/88 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-[#00c8ff] shadow-[0_0_20px_rgba(0,200,255,0.28)] backdrop-blur-md transition-transform duration-150 lg:flex lg:items-center lg:gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#00c8ff]" />
              S-RANK · VERIFIED
            </div>
            <div
              ref={badgeBRef}
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 bottom-24 z-30 hidden rounded-lg border border-[#a855f7]/50 bg-[#080d25]/88 px-3 py-1.5 font-mono text-[9px] font-semibold tracking-[0.18em] text-[#a855f7] shadow-[0_0_20px_rgba(121,46,255,0.3)] backdrop-blur-md transition-transform duration-150 lg:flex lg:items-center lg:gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#a855f7] shadow-[0_0_8px_#a855f7]" />
              PARTICLES · {formation.toUpperCase()}
            </div>

            {visualMode === 'neon' ? StaticNeonAvatar : StaticStudioPortrait}

            {/* Subtle View Toggle below portrait */}
            <div className="mt-4 flex flex-col items-center gap-2.5">
              <div className="inline-flex rounded-lg border border-[#00c8ff]/30 bg-[#080d25]/85 p-1 backdrop-blur-md">
                <button
                  id="hero-mode-neon"
                  type="button"
                  onClick={() => {
                    sfx('tap');
                    setVisualMode('neon');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] transition ${
                    visualMode === 'neon'
                      ? 'bg-gradient-to-r from-[#246bff]/55 to-[#792eff]/55 text-[#f4f6ff] shadow-[0_0_12px_rgba(0,200,255,0.28)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  NEON HUNTER
                </button>
                <button
                  id="hero-mode-portrait"
                  type="button"
                  onClick={() => {
                    sfx('tap');
                    setVisualMode('portrait');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] transition ${
                    visualMode === 'portrait'
                      ? 'bg-gradient-to-r from-[#246bff]/55 to-[#792eff]/55 text-[#f4f6ff] shadow-[0_0_12px_rgba(121,46,255,0.3)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserCheck className="h-3 w-3" />
                  STUDIO PORTRAIT
                </button>
              </div>

              {/* Interactive 6-State Geometric Particle Cluster Controls */}
              <div
                aria-label="3D Particle Formation Controls"
                className="flex flex-wrap items-center justify-center gap-1 rounded-lg border border-[#792eff]/25 bg-[#080d25]/75 px-2 py-1.5 backdrop-blur-md"
              >
                {FORMATIONS.map((f) => {
                  const active = formation === f.id;
                  return (
                    <button
                      key={f.id}
                      id={`hero-formation-${f.id}`}
                      type="button"
                      onClick={() => {
                        sfx('tap');
                        setFormation(f.id);
                      }}
                      className={`rounded px-2 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.12em] transition sm:text-[9px] ${
                        active
                          ? 'border border-[#00c8ff]/60 bg-[#246bff]/35 text-[#00c8ff] shadow-[0_0_10px_rgba(0,200,255,0.28)]'
                          : 'border border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <button
        id="hero-scroll-btn"
        type="button"
        onClick={() => scrollTo('about')}
        aria-label="Scroll to Player Profile"
        className="group absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 text-slate-400 transition hover:text-[#00c8ff] md:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.28em]">SCROLL</span>
        <span className="h-8 w-[1.5px] bg-gradient-to-b from-[#00c8ff] to-transparent transition-all group-hover:h-10" />
      </button>
    </section>
  );
}
