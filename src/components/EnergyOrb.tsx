interface EnergyOrbProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  tint?: 'cyan' | 'violet' | 'mixed';
}

const SIZE_MAP = {
  sm: 'h-28 w-28',
  md: 'h-48 w-48',
  lg: 'h-72 w-72',
};

/**
 * Lightweight zero-WebGL holographic arcane depth orb (used sparingly for atmospheric depth layers).
 */
export function EnergyOrb({ className = '', size = 'md', tint = 'mixed' }: EnergyOrbProps) {
  const bg =
    tint === 'cyan'
      ? 'bg-[radial-gradient(circle,rgba(0,200,255,0.22)_0%,rgba(36,107,255,0.12)_45%,transparent_72%)]'
      : tint === 'violet'
      ? 'bg-[radial-gradient(circle,rgba(168,85,247,0.24)_0%,rgba(121,46,255,0.12)_46%,transparent_72%)]'
      : 'bg-[radial-gradient(circle,rgba(0,200,255,0.20)_0%,rgba(121,46,255,0.18)_44%,transparent_72%)]';

  return (
    <div aria-hidden="true" className={`pointer-events-none relative ${SIZE_MAP[size]} ${className}`}>
      <div className={`animate-mana-pulse absolute inset-0 rounded-full blur-2xl ${bg}`} />
      <div className="animate-slow-spin absolute inset-[12%] rounded-full border border-[#00c8ff]/22 border-dashed" />
      <div className="animate-slow-spin-reverse absolute inset-[24%] rounded-full border border-[#a855f7]/25" />
    </div>
  );
}
