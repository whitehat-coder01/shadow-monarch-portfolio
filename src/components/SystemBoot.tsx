import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface SystemBootProps {
  onComplete: () => void;
}

const STEPS = [
  'SYSTEM INITIALIZED',
  'SYNCING PLAYER PROFILE',
  'ACCESS GRANTED',
];

export function SystemBoot({ onComplete }: SystemBootProps) {
  const [visible, setVisible] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStepIdx(1), 380);
    const t2 = window.setTimeout(() => setStepIdx(2), 780);
    const t3 = window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 1250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete]);

  const skip = () => {
    setVisible(false);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="boot"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050816] px-6"
          role="dialog"
          aria-label="System Initialization"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.14),transparent_48%)]" />
          <div className="system-panel system-corners relative w-full max-w-md px-8 py-9 text-center">
            <span className="corner-tr" />
            <span className="corner-bl" />

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/10 shadow-[0_0_28px_rgba(34,211,238,0.3)]">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-400 border-t-violet-400" />
            </div>

            <p className="font-mono text-[11px] tracking-[0.28em] text-cyan-400/90 uppercase">
              [ SHADOW MONARCH OS ]
            </p>
            <h2
              key={stepIdx}
              className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.14em] text-slate-50 text-glow-mana sm:text-xl"
            >
              {STEPS[stepIdx]}
            </h2>

            <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 shadow-[0_0_16px_rgba(34,211,238,0.7)]"
              />
            </div>

            <button
              type="button"
              onClick={skip}
              className="mt-5 font-mono text-[11px] tracking-[0.18em] text-slate-400 transition hover:text-cyan-300"
            >
              SKIP INITIALIZATION →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
