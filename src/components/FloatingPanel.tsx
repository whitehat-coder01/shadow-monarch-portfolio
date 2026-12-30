import { useEffect, useRef, type ReactNode } from 'react';

interface FloatingPanelProps {
  children: ReactNode;
  className?: string;
  /** Tilt & lift intensity multiplier (0.5 subtle, 1 normal, 1.4 pronounced) */
  depth?: number;
  /** Optional subtle glow tint on hover */
  accent?: 'cyan' | 'violet' | 'blue';
  /** Disable 3D tilt when nested inside another interactive control */
  disabled?: boolean;
}

const ACCENT_GLOW = {
  cyan: 'rgba(0, 200, 255, 0.22)',
  violet: 'rgba(168, 85, 247, 0.24)',
  blue: 'rgba(36, 107, 255, 0.24)',
};

/**
 * Floating 3D Perspective Glass Panel.
 * Updates transforms directly via rAF + refs (zero React re-renders during cursor movement).
 */
export function FloatingPanel({
  children,
  className = '',
  depth = 1,
  accent = 'cyan',
  disabled = false,
}: FloatingPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ rx: 0, ry: 0, tz: 0, tx: 0, ty: 0, targetRx: 0, targetRy: 0, targetTz: 0, targetTx: 0, targetTy: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (disabled) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const el = ref.current;
    if (!el) return;

    const tick = () => {
      const s = stateRef.current;
      const k = 0.12;
      s.rx += (s.targetRx - s.rx) * k;
      s.ry += (s.targetRy - s.ry) * k;
      s.tz += (s.targetTz - s.tz) * k;
      s.tx += (s.targetTx - s.tx) * k;
      s.ty += (s.targetTy - s.ty) * k;

      el.style.transform = `perspective(1100px) translate3d(${s.tx.toFixed(2)}px, ${s.ty.toFixed(2)}px, ${s.tz.toFixed(2)}px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;

      const moving =
        Math.abs(s.targetRx - s.rx) > 0.01 ||
        Math.abs(s.targetRy - s.ry) > 0.01 ||
        Math.abs(s.targetTz - s.tz) > 0.05 ||
        Math.abs(s.targetTx - s.tx) > 0.05 ||
        Math.abs(s.targetTy - s.ty) > 0.05;

      if (moving) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const kick = () => {
      if (rafRef.current === null) rafRef.current = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const maxTilt = 5.5 * depth;
      stateRef.current.targetRx = -ny * maxTilt;
      stateRef.current.targetRy = nx * maxTilt;
      stateRef.current.targetTz = 14 * depth;
      stateRef.current.targetTx = nx * 4 * depth;
      stateRef.current.targetTy = ny * 4 * depth;

      if (spotRef.current) {
        spotRef.current.style.opacity = '1';
        spotRef.current.style.background = `radial-gradient(360px circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, ${ACCENT_GLOW[accent]}, transparent 65%)`;
      }
      kick();
    };

    const onLeave = () => {
      stateRef.current.targetRx = 0;
      stateRef.current.targetRy = 0;
      stateRef.current.targetTz = 0;
      stateRef.current.targetTx = 0;
      stateRef.current.targetTy = 0;
      if (spotRef.current) spotRef.current.style.opacity = '0';
      kick();
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [depth, accent, disabled]);

  return (
    <div
      ref={ref}
      style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
      className={`relative transition-[border-color,box-shadow] duration-200 ${className}`}
    >
      {/* Cursor-reactive internal light sheen */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
