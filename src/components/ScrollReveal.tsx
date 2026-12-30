import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  direction?: 'up' | 'left' | 'right' | 'depth';
  delay?: number;
  className?: string;
}

/**
 * GSAP ScrollTrigger cinematic 3D perspective reveal wrapper.
 * Automatically respects prefers-reduced-motion and cleans up cleanly on unmount.
 */
export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  className = '',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const fromVars: gsap.TweenVars = { opacity: 0 };
    if (direction === 'up') {
      fromVars.y = 34;
      fromVars.rotateX = 6;
    } else if (direction === 'left') {
      fromVars.x = -38;
      fromVars.rotateY = 8;
    } else if (direction === 'right') {
      fromVars.x = 38;
      fromVars.rotateY = -8;
    } else {
      fromVars.scale = 0.94;
      fromVars.y = 24;
      fromVars.rotateX = 9;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(el, fromVars, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
        duration: 0.72,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [direction, delay]);

  return (
    <div ref={ref} style={{ perspective: '1000px' }} className={className}>
      {children}
    </div>
  );
}

/**
 * Scrubbed depth-parallax layer for ambient backgrounds & HUD ornaments.
 */
export function ParallaxDepthLayer({
  children,
  speed = 48,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -speed },
        {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
