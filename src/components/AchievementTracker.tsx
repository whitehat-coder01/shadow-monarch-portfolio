import { useEffect } from 'react';
import { useSystem } from './SystemContext';

const SECTION_BADGES: Array<{ sectionId: string; badgeId: string; accent: 'cyan' | 'violet' }> = [
  { sectionId: 'about', badgeId: 'profile', accent: 'cyan' },
  { sectionId: 'skills', badgeId: 'skills', accent: 'violet' },
  { sectionId: 'projects', badgeId: 'projects', accent: 'cyan' },
  { sectionId: 'achievements', badgeId: 'achievements', accent: 'violet' },
  { sectionId: 'education', badgeId: 'education', accent: 'cyan' },
  { sectionId: 'contact', badgeId: 'contact', accent: 'violet' },
];

export function AchievementTracker({ enabled }: { enabled: boolean }) {
  const { unlockBadge } = useSystem();

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = SECTION_BADGES.find((s) => s.sectionId === entry.target.id);
            if (match) {
              unlockBadge(match.badgeId, match.accent);
              observer.unobserve(entry.target);
            }
          }
        }
      },
      { threshold: 0.28 }
    );

    for (const item of SECTION_BADGES) {
      const el = document.getElementById(item.sectionId);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [enabled, unlockBadge]);

  return null;
}
