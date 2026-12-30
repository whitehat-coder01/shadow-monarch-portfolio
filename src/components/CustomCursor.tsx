import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { damping: 24, stiffness: 320, mass: 0.4 });
  const ringY = useSpring(mouseY, { damping: 24, stiffness: 320, mass: 0.4 });
  const spotX = useSpring(mouseX, { damping: 32, stiffness: 120, mass: 0.8 });
  const spotY = useSpring(mouseY, { damping: 32, stiffness: 120, mass: 0.8 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, textarea, select, [role="button"], [data-cursor="interactive"]')
      );
      setHovered(isInteractive);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <>
      {/* Ambient mouse-following light spotlight */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[1] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 mix-blend-screen"
        style={{
          x: spotX,
          y: spotY,
          background:
            'radial-gradient(circle, rgba(34,211,238,0.11) 0%, rgba(147,51,234,0.06) 36%, transparent 70%)',
        }}
      />

      {/* Outer system targeting reticle */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[95] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-200"
        style={{
          x: ringX,
          y: ringY,
          borderColor: hovered ? 'rgba(147, 51, 234, 0.9)' : 'rgba(34, 211, 238, 0.65)',
          boxShadow: hovered
            ? '0 0 18px rgba(147, 51, 234, 0.45)'
            : '0 0 12px rgba(34, 211, 238, 0.25)',
        }}
        animate={{
          width: hovered ? 44 : 28,
          height: hovered ? 44 : 28,
          scale: pressed ? 0.82 : 1,
        }}
        transition={{ duration: 0.16 }}
      />

      {/* Precision center dot */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[96] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.95)]"
        style={{ x: mouseX, y: mouseY }}
        animate={{ scale: hovered ? 0.4 : pressed ? 1.5 : 1 }}
        transition={{ duration: 0.12 }}
      />
    </>
  );
}
