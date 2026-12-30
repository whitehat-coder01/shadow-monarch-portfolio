import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FlaskConical, GraduationCap, Menu, Play, Shield, Terminal, Volume2, VolumeX, X } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG } from '../data/portfolio';
import { useSystem } from './SystemContext';

export function Navbar() {
  const {
    soundEnabled,
    toggleSound,
    notify,
    sfx,
    activeView,
    openLab,
    openAcademy,
    openPortfolio,
    replayIntro,
    setHunterStatusOpen,
    setTerminalOpen,
    unlockBadge,
  } = useSystem();
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);

      if (activeView === 'portfolio') {
        let current = 'home';
        for (const item of NAV_ITEMS) {
          const el = document.getElementById(item.id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= 180) {
            current = item.id;
          }
        }
        setActive(current);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeView]);

  const handleNavClick = (id: string) => {
    sfx('tap');
    setMobileOpen(false);
    openPortfolio(id);
  };

  const handleLabClick = () => {
    sfx('open');
    setMobileOpen(false);
    openLab();
  };

  const handleAcademyClick = () => {
    sfx('open');
    setMobileOpen(false);
    openAcademy();
  };

  const openStatus = () => {
    sfx('open');
    setMobileOpen(false);
    setHunterStatusOpen(true);
  };

  const openTerminal = () => {
    sfx('open');
    setMobileOpen(false);
    setTerminalOpen(true);
    unlockBadge('terminal', 'violet');
  };

  const isLab = activeView === 'lab';
  const isAcademy = activeView === 'academy';
  const isSubView = isLab || isAcademy;

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled || isSubView
          ? 'border-b border-cyan-400/20 bg-[#050816]/90 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl'
          : 'bg-gradient-to-b from-[#050816]/88 via-[#050816]/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Sigil */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="Harsh Jadhav Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/45 bg-blue-600/15 font-[family-name:var(--font-display)] text-xs font-bold text-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.22)] transition group-hover:border-violet-400/70 group-hover:shadow-[0_0_24px_rgba(147,51,234,0.35)]">
            HJ
          </span>
          <div className="hidden shrink-0 flex-col whitespace-nowrap sm:flex">
            <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.14em] text-slate-100">
              SHADOW MONARCH
            </span>
            <span className="font-mono text-[9px] tracking-[0.2em] text-cyan-400/85">
              {isLab ? 'AI / ML LAB' : isAcademy ? 'HUNTER ACADEMY' : 'AI · DATA SYSTEM'}
            </span>
          </div>
        </a>

        {/* Desktop Portfolio Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-0.5 whitespace-nowrap xl:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = !isSubView && active === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative px-2 py-2 font-[family-name:var(--font-system)] text-xs font-semibold tracking-[0.13em] transition-colors ${
                  isActive ? 'text-cyan-300' : 'text-slate-300/85 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bar"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute right-2 bottom-0.5 left-2 h-[2px] rounded-full bg-gradient-to-r from-[#22d3ee] via-[#2563eb] to-[#9333ea] shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Separate Dedicated AI LAB & ACADEMY Tabs + Actions */}
        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
          <button
            id="nav-lab-tab-btn"
            type="button"
            onClick={handleLabClick}
            aria-pressed={isLab}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] font-bold tracking-[0.1em] whitespace-nowrap transition ${
              isLab
                ? 'border-cyan-300 bg-gradient-to-r from-blue-600/45 to-violet-600/45 text-white shadow-[0_0_20px_rgba(34,211,238,0.35)]'
                : 'border-violet-400/50 bg-violet-600/18 text-violet-100 hover:border-cyan-400/65 hover:bg-blue-600/25 hover:text-white'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span className="hidden sm:inline">AI LAB</span>
          </button>

          <button
            id="nav-academy-tab-btn"
            type="button"
            onClick={handleAcademyClick}
            aria-pressed={isAcademy}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] font-bold tracking-[0.1em] whitespace-nowrap transition ${
              isAcademy
                ? 'border-[#00c8ff] bg-gradient-to-r from-[#246bff]/45 to-[#792eff]/45 text-white shadow-[0_0_20px_rgba(0,200,255,0.35)]'
                : 'border-[#00c8ff]/45 bg-[#246bff]/15 text-cyan-100 hover:border-[#00c8ff] hover:text-white'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#00c8ff]" />
            <span className="hidden sm:inline">ACADEMY</span>
          </button>

          <button
            id="nav-status-btn"
            type="button"
            onClick={openStatus}
            aria-label="Open Interactive Hunter Status"
            title="Hunter Status Window (Shortcut: H)"
            className="hidden h-9 items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-blue-600/12 px-2.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-cyan-200 transition hover:border-cyan-300 hover:bg-blue-600/22 sm:inline-flex"
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="hidden md:inline">STATUS</span>
          </button>

          <button
            id="nav-replay-intro-btn"
            type="button"
            onClick={() => {
              sfx('open');
              setMobileOpen(false);
              replayIntro();
            }}
            aria-label="Replay 3D Hunter Awakening Intro"
            title="Replay 3D Hunter Awakening Intro"
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#792eff]/45 bg-[#792eff]/15 text-[#a855f7] transition hover:border-[#a855f7] hover:bg-[#792eff]/25 hover:text-white sm:flex"
          >
            <Play className="h-3.5 w-3.5" />
          </button>

          <button
            id="nav-terminal-btn"
            type="button"
            onClick={openTerminal}
            aria-label="Open Developer Terminal"
            title="Developer Terminal (Shortcut: `)"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-violet-400/35 bg-violet-600/12 text-violet-200 transition hover:border-violet-300 hover:bg-violet-600/25"
          >
            <Terminal className="h-4 w-4" />
          </button>

          <button
            id="nav-audio-btn"
            type="button"
            onClick={() => {
              const nextOn = !soundEnabled;
              toggleSound();
              notify(
                'SYSTEM AUDIO',
                nextOn ? 'Subtle UI synth cues enabled.' : 'System audio muted.',
                nextOn ? 'cyan' : 'violet'
              );
            }}
            aria-label={soundEnabled ? 'Mute system audio' : 'Enable system audio'}
            title={soundEnabled ? 'Mute System Audio' : 'Enable System Audio (Off by default)'}
            className={`hidden h-9 w-9 items-center justify-center rounded-lg border transition sm:flex ${
              soundEnabled
                ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.28)]'
                : 'border-slate-700/80 bg-slate-900/60 text-slate-400 hover:border-cyan-400/40 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <a
            id="nav-resume-btn"
            href={SITE_CONFIG.resumeUrl}
            download
            onClick={() => {
              sfx('open');
              notify('ACCESS GRANTED', 'Downloading Harsh Jadhav Resume PDF.');
            }}
            className="hidden items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-blue-600/15 px-3 py-2 font-[family-name:var(--font-system)] text-xs font-semibold tracking-[0.12em] text-cyan-100 transition hover:border-violet-400/70 hover:bg-violet-600/20 hover:shadow-[0_0_20px_rgba(147,51,234,0.28)] sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            RESUME
          </a>

          <button
            type="button"
            onClick={() => {
              sfx('tap');
              setMobileOpen((v) => !v);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/35 bg-slate-900/70 text-slate-100 xl:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <div className="h-[2px] w-full bg-slate-900/60">
        <div
          className="h-full bg-gradient-to-r from-[#22d3ee] via-[#2563eb] to-[#9333ea] transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            aria-label="Mobile Navigation"
            className="overflow-hidden border-b border-cyan-400/25 bg-[#050816]/96 backdrop-blur-xl xl:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {NAV_ITEMS.map((item) => {
                const isActive = !isSubView && active === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`rounded-lg px-4 py-2.5 font-[family-name:var(--font-system)] text-sm font-semibold tracking-[0.16em] transition ${
                      isActive
                        ? 'border border-cyan-400/40 bg-blue-600/15 text-cyan-300'
                        : 'text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <div className="mt-2 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleLabClick}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-violet-400/50 bg-violet-600/20 px-2 py-2.5 font-mono text-[11px] text-violet-100"
                >
                  <FlaskConical className="h-3.5 w-3.5 text-cyan-300" />
                  AI LAB
                </button>
                <button
                  type="button"
                  onClick={handleAcademyClick}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#00c8ff]/50 bg-[#246bff]/20 px-2 py-2.5 font-mono text-[11px] text-cyan-100"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-[#00c8ff]" />
                  ACADEMY
                </button>
                <button
                  type="button"
                  onClick={openStatus}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-cyan-400/40 bg-blue-600/15 px-2 py-2.5 font-mono text-[11px] text-cyan-200"
                >
                  <Shield className="h-3.5 w-3.5" />
                  STATUS
                </button>
              </div>

              <a
                href={SITE_CONFIG.resumeUrl}
                download
                onClick={() => {
                  setMobileOpen(false);
                  notify('ACCESS GRANTED', 'Downloading Resume PDF.');
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-400/45 bg-gradient-to-r from-blue-600/25 to-violet-600/25 px-4 py-2.5 font-[family-name:var(--font-system)] text-sm font-semibold tracking-[0.14em] text-white"
              >
                <Download className="h-4 w-4" />
                DOWNLOAD RESUME
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
