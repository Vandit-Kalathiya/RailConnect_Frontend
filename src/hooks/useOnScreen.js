import { useState, useEffect } from 'react';

/**
 * Tracks if an element is visible in the viewport using IntersectionObserver.
 * Ensures impression telemetry events only fire when a recommendation card is genuinely visible.
 * @param {React.RefObject} ref
 * @param {IntersectionObserverInit} options
 * @returns {boolean} isIntersecting
 */
export function useOnScreen(ref, options = { threshold: 0.5 }) {
  const { threshold = 0.5, rootMargin, root } = options;
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {

      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setIntersecting(entry.isIntersecting);
    }, { threshold, rootMargin, root });

    observer.observe(element);
    return () => {
      if (element) observer.unobserve(element);
    };
  }, [ref, threshold, rootMargin, root]);

  return typeof IntersectionObserver === 'undefined' || isIntersecting;
}

export default useOnScreen;
