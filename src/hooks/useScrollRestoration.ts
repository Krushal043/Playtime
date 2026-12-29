'use client';

import { useEffect, useRef } from 'react';

/**
 * Persists scrollY in sessionStorage per route key and restores it
 * once async content (`isReady`) has finished rendering, so Back navigation
 * lands right where the user left off.
 */
export function useScrollRestoration(key: string, isReady: boolean = true) {
  const restoredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const savePosition = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(`scroll_pos:${key}`, String(window.scrollY));
        } catch {
          // ignore storage quota errors
        }
        rafId = 0;
      });
    };

    window.addEventListener('scroll', savePosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', savePosition);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [key]);

  useEffect(() => {
    if (!isReady || restoredRef.current || typeof window === 'undefined') return;
    try {
      const saved = sessionStorage.getItem(`scroll_pos:${key}`);
      if (saved) {
        const y = Number(saved);
        if (Number.isFinite(y) && y > 0) {
          restoredRef.current = true;
          requestAnimationFrame(() => {
            window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
          });
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [key, isReady]);
}
