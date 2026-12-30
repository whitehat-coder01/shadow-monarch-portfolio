import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  Download,
  Github,
  Linkedin,
  Maximize2,
  Orbit,
  RotateCcw,
  Shield,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EDUCATION, HUNTER_STATUS_FIELDS, SITE_CONFIG } from '../data/portfolio';
import { useSystem } from './SystemContext';

interface InteractiveHunterCard3DProps {
  compact?: boolean;
  className?: string;
}

function HologramBackplate({
  onFlip,
  compact,
}: {
  onFlip: () => void;
  compact?: boolean;
}) {
  const { notify, sfx } = useSystem();
  return (
    <div
      className={`system-panel system-corners flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border-violet-400/50 bg-[radial-gradient(circle_at_30%_20%,rgba(37,99,235,0.22),rgba(5,8,22,0.96)_58%),linear-gradient(155deg,#08102a_0%,#050816_65%,#120a2c_100%)] ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <span className="corner-tr" />
      <span className="corner-bl" />

      <div>
        <div className="flex items-center justify-between border-b border-cyan-400/20 pb-2.5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-cyan-300" />
            <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-cyan-300">
              SYSTEM ID CARD · REVERSE
            </span>
          </div>
          <span className="rounded border border-violet-400/50 bg-violet-600/20 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.16em] text-violet-200">
            VERIFIED
          </span>
        </div>

        <h3
          className={`mt-3 font-[family-name:var(--font-display)] font-bold tracking-[0.06em] text-white ${
            compact ? 'text-base' : 'text-lg sm:text-xl'
          }`}
        >
          {SITE_CONFIG.fullName.toUpperCase()}
        </h3>
        <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-cyan-300">
          {SITE_CONFIG.title}
        </p>

        <dl className="mt-3.5 space-y-1.5">
          {HUNTER_STATUS_FIELDS.slice(0, 4).map((f) => (
            <div
              key={f.label}
              className="flex items-center justify-between gap-2 rounded-md border border-slate-800/90 bg-slate-950/65 px-2.5 py-1.5"
            >
              <dt className="font-mono text-[9px] tracking-[0.16em] text-cyan-400">{f.label}</dt>
              <dd className="truncate font-[family-name:var(--font-system)] text-[11px] font-bold text-slate-100">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        {!compact && (
          <div className="mt-3.5 rounded-lg border border-blue-500/25 bg-blue-600/8 p-3">
            <p className="font-mono text-[9px] tracking-[0.18em] text-violet-300 uppercase">
              Academic Track
            </p>
            <div className="mt-1.5 space-y-1 text-[11px] text-slate-200">
              {EDUCATION.map((e) => (
                <p key={e.id} className="truncate">
                  • {e.id === 'cdac-pgcp-dbda' ? 'PGCP-DBDA — C-DAC' : 'B.E. Computer Engg — Mumbai Univ.'}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/90 pt-3">
        <div className="flex items-center gap-2">
          <a
            href={SITE_CONFIG.github}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label="GitHub profile"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 bg-slate-900/80 text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-200"
          >
            <Github className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_CONFIG.linkedin}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label="LinkedIn profile"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 bg-slate-900/80 text-slate-200 transition hover:border-violet-400/60 hover:text-violet-200"
          >
            <Linkedin className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_CONFIG.resumeUrl}
            download
            onClick={(e) => {
              e.stopPropagation();
              sfx('open');
              notify('ACCESS GRANTED', 'Downloading Resume PDF.');
            }}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-cyan-400/45 bg-blue-600/15 px-2.5 font-mono text-[10px] text-cyan-100 transition hover:border-cyan-300"
          >
            <Download className="h-3 w-3" />
            CV
          </a>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFlip();
          }}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-violet-400/45 bg-violet-600/15 px-2.5 font-mono text-[10px] text-violet-100 transition hover:border-violet-300"
        >
          <RotateCcw className="h-3 w-3" />
          FRONT
        </button>
      </div>
    </div>
  );
}

export function InteractiveHunterCard3D({
  compact = false,
  className = '',
}: InteractiveHunterCard3DProps) {
  const { sfx, unlockBadge, setHunterStatusOpen } = useSystem();
  const [flipped, setFlipped] = useState(false);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [hovering, setHovering] = useState(false);

  // Fullscreen 3D Inspector state
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [modalFlipped, setModalFlipped] = useState(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number; baseRx: number; baseRy: number }>({
    active: false,
    x: 0,
    y: 0,
    baseRx: 0,
    baseRy: 0,
  });

  // Inline card tilt springs
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rx = useSpring(rawRx, { stiffness: 180, damping: 20, mass: 0.45 });
  const ry = useSpring(rawRy, { stiffness: 180, damping: 20, mass: 0.45 });
  const foilBg = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, rgba(34,211,238,0.28) 0%, rgba(147,51,234,0.16) 36%, transparent 72%)`;

  // Inspector modal drag/orbit springs
  const mRawRx = useMotionValue(4);
  const mRawRy = useMotionValue(-6);
  const mGlareX = useMotionValue(45);
  const mGlareY = useMotionValue(38);
  const mRx = useSpring(mRawRx, { stiffness: 140, damping: 18, mass: 0.5 });
  const mRy = useSpring(mRawRy, { stiffness: 140, damping: 18, mass: 0.5 });
  const mFoilBg = useMotionTemplate`radial-gradient(460px circle at ${mGlareX}% ${mGlareY}%, rgba(34,211,238,0.34) 0%, rgba(147,51,234,0.20) 38%, transparent 72%)`;

  // Subtle auto-orbit loop in full 3D inspect mode
  useEffect(() => {
    if (!inspectOpen || !autoOrbit) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!dragRef.current.active) {
        const t = (now - start) / 1000;
        const nextRy = Math.sin(t * 0.7) * 14;
        const nextRx = Math.cos(t * 0.5) * 6;
        mRawRy.set(nextRy);
        mRawRx.set(nextRx);
        mGlareX.set(50 + nextRy * 2.2);
        mGlareY.set(50 - nextRx * 3.0);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inspectOpen, autoOrbit, mRawRx, mRawRy, mGlareX, mGlareY]);

  useEffect(() => {
    if (!inspectOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [inspectOpen]);

  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    rawRy.set((nx - 0.5) * 22);
    rawRx.set(-(ny - 0.5) * 18);
    glareX.set(nx * 100);
    glareY.set(ny * 100);
  };

  const resetCard = () => {
    setHovering(false);
    rawRx.set(0);
    rawRy.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  const openInspector = () => {
    sfx('open');
    setModalFlipped(false);
    setZoom(1);
    setAutoOrbit(true);
    setInspectOpen(true);
    unlockBadge('hunter-card', 'violet');
  };

  const toggleFlip = () => {
    sfx('tap');
    setFlipped((v) => !v);
    unlockBadge('hunter-card', 'cyan');
  };

  const onModalPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setAutoOrbit(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      baseRx: mRawRx.get(),
      baseRy: mRawRy.get(),
    };
  };

  const onModalPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mGlareX.set(nx * 100);
    mGlareY.set(ny * 100);

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    mRawRy.set(Math.max(-34, Math.min(34, dragRef.current.baseRy + dx * 0.2)));
    mRawRx.set(Math.max(-24, Math.min(24, dragRef.current.baseRx - dy * 0.16)));
  };

  const onModalPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {/* 3D Perspective Stage */}
      <div
        className="relative w-full"
        style={{ perspective: '1200px' }}
        onPointerEnter={() => setHovering(true)}
        onPointerMove={handleCardMove}
        onPointerLeave={resetCard}
      >
        <motion.div
          style={{
            rotateX: rx,
            rotateY: ry,
            transformStyle: 'preserve-3d',
          }}
          className="relative aspect-[1200/1132] w-full will-change-transform"
        >
          {/* Ambient neon backglow reacting to hover */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-[-3%] rounded-3xl bg-[radial-gradient(circle_at_30%_30%,rgba(37,99,235,0.45),transparent_55%),radial-gradient(circle_at_75%_70%,rgba(147,51,234,0.42),transparent_58%)] blur-2xl transition-opacity duration-300 ${
              hovering ? 'opacity-90' : 'opacity-45'
            }`}
            style={{ transform: 'translateZ(-24px)' }}
          />

          {/* Flippable Inner Container */}
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-full w-full"
          >
            {/* FRONT FACE — Interactive 3D Neon Hunter Avatar */}
            <div
              onClick={openInspector}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openInspector();
                }
              }}
              aria-label="Inspect 3D Neon Hunter Profile Avatar"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
              className="group relative h-full w-full overflow-hidden rounded-2xl border border-cyan-400/45 bg-[#050816] shadow-[0_24px_60px_rgba(0,0,0,0.7),0_0_32px_rgba(37,99,235,0.22)] transition-colors hover:border-cyan-300/80"
            >
              <img
                src={SITE_CONFIG.hunterAvatar}
                alt="Harsh Jadhav — Interactive 3D Neon Hunter Profile Avatar"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                draggable={false}
              />

              {/* Dynamic Holographic Foil Glare */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-200"
                style={{
                  background: foilBg,
                  opacity: hovering ? 0.92 : 0.25,
                }}
              />

              {/* Subtle Holographic Scanline Sweep */}
              <div
                aria-hidden="true"
                className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-cyan-300/16 to-transparent"
              />

              {/* Glowing Edge Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-cyan-300/30"
              />

              {/* Corner Reticle Hotspots (keep Harsh's face completely unobstructed) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sfx('open');
                  setHunterStatusOpen(true);
                  unlockBadge('hunter-card', 'violet');
                }}
                title="Open Interactive Hunter Status"
                className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-violet-300/70 bg-[#050816]/75 opacity-0 shadow-[0_0_16px_rgba(147,51,234,0.65)] backdrop-blur-sm transition group-hover:opacity-100 focus:opacity-100"
                aria-label="Open Hunter Status from S-Rank badge"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-violet-400 shadow-[0_0_10px_#9333ea]" />
              </button>

              {/* Floating subtle prompt pill at bottom right */}
              <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
                <span className="rounded-md border border-cyan-400/40 bg-[#050816]/75 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.18em] text-cyan-200 backdrop-blur-md">
                  3D HOLO · TILT
                </span>
                <span className="rounded-md border border-violet-400/45 bg-[#050816]/75 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.16em] text-violet-200 opacity-85 backdrop-blur-md transition group-hover:opacity-100">
                  CLICK TO INSPECT
                </span>
              </div>
            </div>

            {/* BACK FACE — Verified System ID Card */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className="absolute inset-0 h-full w-full"
            >
              <HologramBackplate onFlip={toggleFlip} compact={compact} />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Compact Control Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={toggleFlip}
          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-600/12 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-violet-200 transition hover:border-violet-300 hover:bg-violet-600/22"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {flipped ? 'SHOW AVATAR' : 'FLIP CARD'}
        </button>
        <button
          type="button"
          onClick={openInspector}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-blue-600/15 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-cyan-200 transition hover:border-cyan-300 hover:bg-blue-600/25"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          3D INSPECT
        </button>
      </div>

      {/* Fullscreen Interactive 3D Hologram Viewer Modal */}
      <AnimatePresence>
        {inspectOpen && (
          <motion.div
            key="hologram-viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectOpen(false)}
            className="fixed inset-0 z-[94] flex flex-col items-center justify-center bg-[#030510]/92 p-4 backdrop-blur-lg"
            role="dialog"
            aria-modal="true"
            aria-label="Interactive 3D Hunter Card Viewer"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="mb-4 flex w-full max-w-2xl items-center justify-between"
            >
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] text-cyan-300 uppercase">
                  [ 3D HOLOGRAM INSPECTOR ]
                </p>
                <p className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.08em] text-white sm:text-base">
                  DRAG TO ROTATE IN 3D · {modalFlipped ? 'REVERSE ID' : 'HUNTER AVATAR'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectOpen(false)}
                aria-label="Close 3D Inspector"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/40 bg-[#070d22] text-slate-100 transition hover:border-violet-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3D Draggable Stage */}
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={onModalPointerDown}
              onPointerMove={onModalPointerMove}
              onPointerUp={onModalPointerUp}
              onPointerCancel={onModalPointerUp}
              style={{ perspective: '1400px' }}
              className="relative flex w-full max-w-[420px] touch-none select-none items-center justify-center py-6 sm:max-w-[460px]"
            >
              <motion.div
                style={{
                  rotateX: mRx,
                  rotateY: mRy,
                  scale: zoom,
                  transformStyle: 'preserve-3d',
                }}
                className="relative aspect-[1200/1132] w-full cursor-grab active:cursor-grabbing"
              >
                {/* Volumetric Halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-5%] rounded-3xl bg-[radial-gradient(circle_at_30%_25%,rgba(34,211,238,0.42),transparent_52%),radial-gradient(circle_at_75%_75%,rgba(147,51,234,0.46),transparent_55%)] blur-3xl"
                  style={{ transform: 'translateZ(-40px)' }}
                />

                <motion.div
                  animate={{ rotateY: modalFlipped ? 180 : 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-full w-full"
                >
                  {/* Front Face */}
                  <div
                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                    className="relative h-full w-full overflow-hidden rounded-2xl border border-cyan-300/60 bg-[#050816] shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_48px_rgba(37,99,235,0.34)]"
                  >
                    <img
                      src={SITE_CONFIG.hunterAvatar}
                      alt="Harsh Jadhav — Interactive 3D Neon Hunter Profile Avatar"
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 mix-blend-screen"
                      style={{ background: mFoilBg, opacity: 0.85 }}
                    />
                    <div
                      aria-hidden="true"
                      className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-cyan-300/18 to-transparent"
                    />
                  </div>

                  {/* Back Face */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 h-full w-full"
                  >
                    <HologramBackplate onFlip={() => setModalFlipped((v) => !v)} />
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Bottom Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-2.5"
            >
              <button
                type="button"
                onClick={() => {
                  sfx('tap');
                  setModalFlipped((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/55 bg-violet-600/20 px-4 py-2 font-mono text-[11px] font-semibold text-violet-100 transition hover:border-violet-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                FLIP 180°
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx('tap');
                  setAutoOrbit((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 font-mono text-[11px] font-semibold transition ${
                  autoOrbit
                    ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400/45'
                }`}
              >
                <Orbit className="h-3.5 w-3.5" />
                {autoOrbit ? 'AUTO-ORBIT ON' : 'AUTO-ORBIT OFF'}
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => (z > 1 ? 1 : 1.09))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/50 bg-blue-600/18 px-4 py-2 font-mono text-[11px] font-semibold text-blue-100 transition hover:border-cyan-300"
              >
                {zoom > 1 ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                {zoom > 1 ? 'RESET ZOOM' : 'ZOOM IN'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
