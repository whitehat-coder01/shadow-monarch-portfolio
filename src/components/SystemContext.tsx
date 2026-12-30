import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { playSystemChime } from '../utils/sound';

export interface SystemNotice {
  id: number;
  tag: string;
  message: string;
  accent?: 'cyan' | 'violet';
}

export interface ExplorationBadge {
  id: string;
  tag: string;
  title: string;
  description: string;
}

export const EXPLORATION_BADGES: ExplorationBadge[] = [
  {
    id: 'profile',
    tag: 'PROFILE ACCESSED',
    title: 'Hunter Profile Discovered',
    description: 'Inspected Harsh’s background, status window, and academic foundation.',
  },
  {
    id: 'skills',
    tag: 'NEW SKILL DISCOVERED',
    title: 'Ability Matrix Unlocked',
    description: 'Explored the interactive AI/ML, Data Engineering, and Cloud skill tree.',
  },
  {
    id: 'ai-lab',
    tag: 'LAB INITIALIZED',
    title: 'AI/ML Intelligence Lab Unlocked',
    description: 'Entered the interactive Stats, ML, Deep Learning, Attention, and RAG labs.',
  },
  {
    id: 'projects',
    tag: 'QUEST COMPLETED',
    title: 'Quest Archive Accessed',
    description: 'Reviewed verified engineering builds sourced from GitHub.',
  },
  {
    id: 'quest-detail',
    tag: 'BOSS BRIEFING',
    title: 'Architecture Dossier Read',
    description: 'Opened a full Quest Detail modal to inspect pipeline architecture.',
  },
  {
    id: 'achievements',
    tag: 'SHADOW ARMY',
    title: 'Command History Revealed',
    description: 'Visited CDAC leadership, hackathon, Treasurer, and NSS milestones.',
  },
  {
    id: 'education',
    tag: 'SYSTEM ARCHIVE',
    title: 'Credentials Verified',
    description: 'Browsed degrees and expandable certifications vault.',
  },
  {
    id: 'contact',
    tag: 'FINAL QUEST',
    title: 'Mission Terminal Reached',
    description: 'Arrived at the final contact & collaboration checkpoint.',
  },
  {
    id: 'assistant',
    tag: 'AI SYNCED',
    title: 'SYSTEM Assistant Activated',
    description: 'Opened the portfolio AI assistant grounded in verified data.',
  },
  {
    id: 'terminal',
    tag: 'ROOT CONSOLE',
    title: 'Developer Terminal Opened',
    description: 'Entered the interactive Shadow Monarch command line.',
  },
  {
    id: 'hunter-card',
    tag: 'S-RANK ARTIFACT',
    title: '3D Hunter Card Inspected',
    description: 'Explored Harsh’s interactive 3D holographic profile avatar.',
  },
];

export type LabTabId = 'stats' | 'ml' | 'dl' | 'ai' | 'rag';

interface SystemContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  notify: (tag: string, message: string, accent?: 'cyan' | 'violet') => void;
  sfx: (kind?: 'tap' | 'notify' | 'open') => void;
  notices: SystemNotice[];
  dismissNotice: (id: number) => void;
  // Separate Tab Routing: Portfolio vs Dedicated AI/ML Lab vs Hunter Academy
  activeView: 'portfolio' | 'lab' | 'academy';
  labTab: LabTabId;
  setLabTab: (tab: LabTabId) => void;
  openLab: (tab?: LabTabId) => void;
  openAcademy: () => void;
  openPortfolio: (sectionId?: string) => void;
  syncViewFromHash: () => void;
  // Session-gated 3D Hunter Awakening Intro
  introOpen: boolean;
  finishIntro: () => void;
  replayIntro: () => void;
  // Exploration Achievement Unlock System
  unlockedIds: string[];
  unlockBadge: (id: string, accent?: 'cyan' | 'violet') => void;
  // Interactive Overlays
  hunterStatusOpen: boolean;
  setHunterStatusOpen: (open: boolean) => void;
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  assistantSeedQuery: string | null;
  askAssistant: (query: string) => void;
  clearAssistantSeed: () => void;
}

const SystemContext = createContext<SystemContextValue | null>(null);

export function SystemProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [notices, setNotices] = useState<SystemNotice[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<'portfolio' | 'lab' | 'academy'>(() => {
    if (typeof window === 'undefined') return 'portfolio';
    if (window.location.hash.startsWith('#lab')) return 'lab';
    if (window.location.hash.startsWith('#academy')) return 'academy';
    return 'portfolio';
  });
  const [labTab, setLabTab] = useState<LabTabId>('ml');
  const [introOpen, setIntroOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem('sm_awakening_seen') !== '1';
    } catch {
      return false;
    }
  });
  const [hunterStatusOpen, setHunterStatusOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantSeedQuery, setAssistantSeedQuery] = useState<string | null>(null);

  const nextId = useRef(1);
  const unlockedRef = useRef<Set<string>>(new Set());

  const dismissNotice = useCallback((id: number) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback(
    (tag: string, message: string, accent: 'cyan' | 'violet' = 'cyan') => {
      const id = nextId.current++;
      setNotices((prev) => [...prev.slice(-2), { id, tag, message, accent }]);
      if (soundEnabled) playSystemChime('notify');
      window.setTimeout(() => {
        setNotices((prev) => prev.filter((n) => n.id !== id));
      }, 4200);
    },
    [soundEnabled]
  );

  const unlockBadge = useCallback(
    (id: string, accent: 'cyan' | 'violet' = 'cyan') => {
      if (unlockedRef.current.has(id)) return;
      const badge = EXPLORATION_BADGES.find((b) => b.id === id);
      if (!badge) return;
      unlockedRef.current.add(id);
      setUnlockedIds(Array.from(unlockedRef.current));
      notify(badge.tag, badge.title, accent);
    },
    [notify]
  );

  const openLab = useCallback(
    (tab?: LabTabId) => {
      if (tab) setLabTab(tab);
      setActiveView('lab');
      unlockBadge('ai-lab', 'cyan');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '#lab');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [unlockBadge]
  );

  const openPortfolio = useCallback((sectionId?: string) => {
    setActiveView('portfolio');
    if (typeof window !== 'undefined') {
      const targetHash = sectionId ? `#${sectionId}` : '#home';
      window.history.pushState(null, '', targetHash);
      if (!sectionId || sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, []);

  const openAcademy = useCallback(() => {
    setActiveView('academy');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#academy');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const syncViewFromHash = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash.startsWith('#lab')) {
      setActiveView('lab');
      unlockBadge('ai-lab', 'cyan');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (window.location.hash.startsWith('#academy')) {
      setActiveView('academy');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const id = window.location.hash.replace('#', '') || 'home';
      setActiveView('portfolio');
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, [unlockBadge]);

  const finishIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      window.sessionStorage.setItem('sm_awakening_seen', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const replayIntro = useCallback(() => {
    setIntroOpen(true);
  }, []);

  const askAssistant = useCallback(
    (query: string) => {
      setAssistantSeedQuery(query);
      setAssistantOpen(true);
      unlockBadge('assistant', 'violet');
    },
    [unlockBadge]
  );

  const clearAssistantSeed = useCallback(() => setAssistantSeedQuery(null), []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playSystemChime('notify');
      }
      return next;
    });
  }, []);

  const sfx = useCallback(
    (kind: 'tap' | 'notify' | 'open' = 'tap') => {
      if (soundEnabled) playSystemChime(kind);
    },
    [soundEnabled]
  );

  const value = useMemo(
    () => ({
      soundEnabled,
      toggleSound,
      notify,
      sfx,
      notices,
      dismissNotice,
      activeView,
      labTab,
      setLabTab,
      openLab,
      openAcademy,
      openPortfolio,
      syncViewFromHash,
      introOpen,
      finishIntro,
      replayIntro,
      unlockedIds,
      unlockBadge,
      hunterStatusOpen,
      setHunterStatusOpen,
      terminalOpen,
      setTerminalOpen,
      assistantOpen,
      setAssistantOpen,
      assistantSeedQuery,
      askAssistant,
      clearAssistantSeed,
    }),
    [
      soundEnabled,
      toggleSound,
      notify,
      sfx,
      notices,
      dismissNotice,
      activeView,
      labTab,
      openLab,
      openAcademy,
      openPortfolio,
      syncViewFromHash,
      introOpen,
      finishIntro,
      replayIntro,
      unlockedIds,
      unlockBadge,
      hunterStatusOpen,
      terminalOpen,
      assistantOpen,
      assistantSeedQuery,
      askAssistant,
      clearAssistantSeed,
    ]
  );

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}

export function useSystem() {
  const ctx = useContext(SystemContext);
  if (!ctx) throw new Error('useSystem must be used inside SystemProvider');
  return ctx;
}
