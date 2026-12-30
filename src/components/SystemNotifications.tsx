import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useSystem } from './SystemContext';

export function SystemNotifications() {
  const { notices, dismissNotice, assistantOpen } = useSystem();

  return (
    <div
      className={`pointer-events-none fixed bottom-20 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-22 ${
        assistantOpen ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
      }`}
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {notices.map((notice) => {
          const isViolet = notice.accent === 'violet';
          return (
            <motion.div
              key={notice.id}
              layout
              initial={{ opacity: 0, x: 48, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto system-panel flex items-start gap-3 px-4 py-3 ${
                isViolet ? 'system-panel-violet border-violet-400/40' : 'border-cyan-400/40'
              }`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${
                  isViolet
                    ? 'border-violet-400/40 bg-violet-500/15 text-violet-300'
                    : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300'
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`font-mono text-[10px] font-semibold tracking-[0.22em] uppercase ${
                    isViolet ? 'text-violet-300' : 'text-cyan-300'
                  }`}
                >
                  {notice.tag}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-100">{notice.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissNotice(notice.id)}
                aria-label="Dismiss notification"
                className="text-slate-400 transition hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
