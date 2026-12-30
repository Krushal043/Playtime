'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface LazyVideoProps
  extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  rootMargin?: string;
}

/**
 * Defers loading video `src` until the element approaches the viewport,
 * preventing heavy video downloads on initial page load.
 */
export const LazyVideo = React.forwardRef<HTMLVideoElement, LazyVideoProps>(
  ({ src, rootMargin = '200px', autoPlay, preload, ...props }, forwardedRef) => {
    const internalRef = useRef<HTMLVideoElement | null>(null);
    const [shouldLoad, setShouldLoad] = useState(false);

    const setRefs = (el: HTMLVideoElement | null) => {
      internalRef.current = el;
      if (typeof forwardedRef === 'function') {
        forwardedRef(el);
      } else if (forwardedRef) {
        forwardedRef.current = el;
      }
    };

    useEffect(() => {
      const el = internalRef.current;
      if (!el || shouldLoad) return;

      if (typeof IntersectionObserver === 'undefined') {
        setShouldLoad(true);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldLoad(true);
            observer.disconnect();
          }
        },
        { rootMargin }
      );

      observer.observe(el);
      return () => observer.disconnect();
    }, [rootMargin, shouldLoad]);

    useEffect(() => {
      const el = internalRef.current;
      if (!el || !shouldLoad || !autoPlay) return;
      el.play().catch(() => {
        // Ignore autoplay restrictions when unmuted
      });
    }, [shouldLoad, autoPlay]);

    return (
      <video
        ref={setRefs}
        src={shouldLoad ? src : undefined}
        preload={shouldLoad ? preload ?? 'metadata' : 'none'}
        autoPlay={shouldLoad ? autoPlay : false}
        {...props}
      />
    );
  }
);

LazyVideo.displayName = 'LazyVideo';

export default LazyVideo;
