import { motion } from 'framer-motion';

interface SectionHeaderProps {
  systemTag: string;
  title: string;
  subtitle?: string;
  accent?: 'cyan' | 'violet';
  align?: 'left' | 'center';
}

export function SectionHeader({
  systemTag,
  title,
  subtitle,
  accent = 'cyan',
  align = 'left',
}: SectionHeaderProps) {
  const isViolet = accent === 'violet';
  const centered = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`mb-12 sm:mb-14 ${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}`}
    >
      <div className={`mb-3 inline-flex items-center gap-2.5 ${centered ? 'justify-center' : ''}`}>
        <span
          className={`h-px w-8 ${
            isViolet
              ? 'bg-gradient-to-r from-violet-400 to-transparent'
              : 'bg-gradient-to-r from-cyan-400 to-transparent'
          }`}
        />
        <span
          className={`font-mono text-[11px] font-semibold tracking-[0.26em] uppercase ${
            isViolet ? 'text-violet-300' : 'text-cyan-300'
          }`}
        >
          [ {systemTag} ]
        </span>
      </div>

      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[0.06em] text-slate-50 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-4 text-sm leading-relaxed text-slate-300/90 sm:text-base">{subtitle}</p>
      )}

      <div
        className={`mt-5 h-[2px] w-28 rounded-full ${
          centered ? 'mx-auto' : ''
        } ${
          isViolet
            ? 'bg-gradient-to-r from-violet-500 via-indigo-400 to-transparent'
            : 'bg-gradient-to-r from-cyan-400 via-blue-500 to-transparent'
        }`}
      />
    </motion.div>
  );
}
