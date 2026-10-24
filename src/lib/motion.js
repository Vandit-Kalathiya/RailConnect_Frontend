/**
 * RailConnect motion language.
 *
 * One place for every timing, easing and variant, so the whole app moves with a
 * single rhythm. Components import from here rather than inventing durations,
 * which is what keeps 25 operations pages and 40 passenger screens feeling like
 * one product.
 *
 * Design rules encoded below:
 *  - Enter is slower than exit. Arriving content should feel deliberate;
 *    leaving content should get out of the way.
 *  - Motion is directional and small (8-16px). Large travel reads as sluggish
 *    on a data-dense UI.
 *  - Nothing animates opacity alone for meaning-bearing content — position
 *    carries the hierarchy.
 *  - Every variant is a plain object, so `useReducedMotion()` can swap the whole
 *    set for a no-op at the provider level rather than at each call site.
 */

// ─── Easing ──────────────────────────────────────────────────────────────────

/** Matches --ease-out-quint in index.css. Fast start, long settle. */
export const EASE_OUT = [0.16, 1, 0.3, 1];

/** Gentle overshoot for playful confirmations (success ticks, badges). */
export const EASE_SPRING = [0.34, 1.56, 0.64, 1];

/** Symmetric, for looping/pulsing motion. */
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

// ─── Durations (seconds — framer-motion uses seconds, not ms) ────────────────

export const DUR = {
  instant: 0.09,
  fast: 0.15,
  base: 0.24,
  slow: 0.38,
  slower: 0.55
};

// ─── Springs ─────────────────────────────────────────────────────────────────

export const SPRING = {
  /** Snappy UI response — buttons, toggles, chips. */
  snappy: { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 },
  /** Smooth layout moves — panels, list reordering. */
  smooth: { type: 'spring', stiffness: 260, damping: 30, mass: 0.9 },
  /** Soft — larger surfaces, drawers. */
  soft: { type: 'spring', stiffness: 200, damping: 28, mass: 1 }
};

// ─── Reusable transitions ────────────────────────────────────────────────────

export const transition = {
  fast: { duration: DUR.fast, ease: EASE_OUT },
  base: { duration: DUR.base, ease: EASE_OUT },
  slow: { duration: DUR.slow, ease: EASE_OUT }
};

// ─── Core variants ───────────────────────────────────────────────────────────

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition.base }
};

export const fadeOut = {
  visible: { opacity: 1 },
  hidden: { opacity: 0, transition: { duration: DUR.fast, ease: EASE_OUT } }
};

/** Default entrance: rise slightly and fade. The workhorse. */
export const riseIn = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: transition.slow }
};

/** For content that should feel like it settles into place. */
export const scaleIn = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: { opacity: 1, scale: 1, transition: { ...SPRING.smooth } }
};

/** Horizontal reveal — used by side panels and drawers. */
export const slideInRight = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: transition.slow }
};

export const slideInLeft = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: transition.slow }
};

// ─── Containers ──────────────────────────────────────────────────────────────

/**
 * Parent that reveals children one after another.
 *
 * `staggerChildren` is intentionally small: on a 40-row ops table a generous
 * stagger turns into a visible cascade that delays the last row by seconds.
 */
export const staggerContainer = (stagger = 0.04, delayChildren = 0) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: stagger,
      delayChildren
    }
  }
});

/** Child of `staggerContainer`. */
export const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: transition.base }
};

// ─── Page transitions ────────────────────────────────────────────────────────

/**
 * Route-level transition. Deliberately restrained — a route change already
 * costs a paint, and a heavy transition makes navigation feel slower than it is.
 */
export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE_OUT } },
  exit: { opacity: 0, y: -4, transition: { duration: DUR.fast, ease: EASE_OUT } }
};

/** Tab content inside a page — smaller travel than a route change. */
export const tabVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE_OUT } },
  exit: { opacity: 0, y: -4, transition: { duration: DUR.instant, ease: EASE_OUT } }
};

// ─── Interaction ─────────────────────────────────────────────────────────────

/** Hover lift for clickable cards. Pair with a real focus-visible ring. */
export const hoverLift = {
  rest: { y: 0, transition: SPRING.snappy },
  hover: { y: -3, transition: SPRING.snappy }
};

/** Press feedback. Applied to buttons and cards alike. */
export const pressable = {
  rest: { scale: 1 },
  hover: { scale: 1.02 },
  press: { scale: 0.97 }
};

// ─── Overlays ────────────────────────────────────────────────────────────────

export const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DUR.fast, ease: EASE_OUT } }
};

export const modalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { ...SPRING.smooth } },
  exit: { opacity: 0, scale: 0.98, y: 4, transition: { duration: DUR.fast, ease: EASE_OUT } }
};

export const drawerVariants = (side = 'right') => ({
  hidden: { x: side === 'right' ? '100%' : '-100%' },
  visible: { x: 0, transition: { ...SPRING.soft } },
  exit: { x: side === 'right' ? '100%' : '-100%', transition: { duration: DUR.base, ease: EASE_OUT } }
});

// ─── Feedback ────────────────────────────────────────────────────────────────

/** Attention pulse for a live/critical value. */
export const pulse = {
  initial: { opacity: 1 },
  animate: {
    opacity: [1, 0.55, 1],
    transition: { duration: 2, ease: EASE_IN_OUT, repeat: Infinity }
  }
};

/** Success confirmation tick. */
export const successPop = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { ...SPRING.snappy, delay: 0.05 } }
};
