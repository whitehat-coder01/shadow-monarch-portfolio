import { useCallback, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { SystemProvider, useSystem } from './components/SystemContext';
import { HunterAwakeningIntro } from './components/HunterAwakeningIntro';
import { CustomCursor } from './components/CustomCursor';
import { SystemNotifications } from './components/SystemNotifications';
import { Navbar } from './components/Navbar';
import { AchievementTracker } from './components/AchievementTracker';
import { HunterStatusModal } from './components/HunterStatusModal';
import { DeveloperTerminal } from './components/DeveloperTerminal';
import { SystemAssistant } from './components/SystemAssistant';
import { HeroSection } from './sections/HeroSection';
import { AboutSection } from './sections/AboutSection';
import { SkillTreeSection } from './sections/SkillTreeSection';
import { AILabSection } from './sections/AILabSection';
import { SaarthiDashboard } from './components/saarthi/SaarthiDashboard';
import { ProjectsSection } from './sections/ProjectsSection';
import { AchievementsSection } from './sections/AchievementsSection';
import { EducationSection } from './sections/EducationSection';
import { ContactSection } from './sections/ContactSection';

function PortfolioShell() {
  const {
    notify,
    activeView,
    syncViewFromHash,
    introOpen,
    finishIntro,
    setHunterStatusOpen,
    setTerminalOpen,
    unlockBadge,
  } = useSystem();

  const handleIntroComplete = useCallback(() => {
    finishIntro();
    notify('SYSTEM INITIALIZED', 'PLAYER HAS ENTERED THE SYSTEM.', 'cyan');
  }, [finishIntro, notify]);

  // Sync browser Back/Forward with Portfolio <-> AI Lab views without pushing history
  useEffect(() => {
    const onPop = () => {
      syncViewFromHash();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [syncViewFromHash]);

  // Global keyboard shortcuts: H = Hunter Status, ` = Developer Terminal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (typing || e.metaKey || e.ctrlKey || e.altKey || introOpen) return;

      if (e.key === '`') {
        e.preventDefault();
        setTerminalOpen(true);
        unlockBadge('terminal', 'violet');
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setHunterStatusOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introOpen, setHunterStatusOpen, setTerminalOpen, unlockBadge]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#03040b] text-[#f4f6ff]">
      <HunterAwakeningIntro open={introOpen} onComplete={handleIntroComplete} />
      <AchievementTracker enabled={!introOpen && activeView === 'portfolio'} />
      <CustomCursor />
      <Navbar />

      <AnimatePresence mode="wait">
        {activeView === 'lab' ? (
          <motion.main
            key="view-lab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
          >
            <AILabSection />
          </motion.main>
        ) : activeView === 'academy' ? (
          <motion.main
            key="view-academy"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
          >
            <SaarthiDashboard />
          </motion.main>
        ) : (
          <motion.main
            key="view-portfolio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <HeroSection />
            <AboutSection />
            <SkillTreeSection />
            <ProjectsSection />
            <AchievementsSection />
            <EducationSection />
            <ContactSection />
          </motion.main>
        )}
      </AnimatePresence>

      <HunterStatusModal />
      <DeveloperTerminal />
      <SystemAssistant />
      <SystemNotifications />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SystemProvider>
        <PortfolioShell />
      </SystemProvider>
    </MotionConfig>
  );
}
