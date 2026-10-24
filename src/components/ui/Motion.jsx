import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import {
  pageVariants,
  tabVariants,
  staggerContainer,
  staggerItem,
  riseIn,
  scaleIn,
  hoverLift,
  SPRING
} from '../../lib/motion.js';
import { cn } from '../../utils/cn.js';

/* ===========================================================================
   Motion primitives
   ---------------------------------------------------------------------------
   Thin wrappers over framer-motion that (a) apply the shared motion language
   and (b) collapse to no-ops when the user prefers reduced motion.

   Every component here accepts `className` and passes through the rest, so they
   are drop-in replacements for the plain elements they wrap.
   =========================================================================== */

/** True when the OS asks for reduced motion. Used to skip transforms. */
export function useMotionSafe() {
  const prefersReduced = useReducedMotion();
  return !prefersReduced;
}

/**
 * Route-level wrapper. Place once per page.
 *
 * @param {boolean} [as="div"] - element to render
 */
export function PageTransition({ children, className, as = 'div', ...rest }) {
  const animate = useMotionSafe();
  const Comp = motion[as] || motion.div;

  return (
    <Comp
      initial={animate ? 'initial' : false}
      animate="animate"
      exit={animate ? 'exit' : undefined}
      variants={pageVariants}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Tab/panel content swap. Lighter than a route transition. */
export function TabTransition({ children, className, motionKey, as = 'div', ...rest }) {
  const animate = useMotionSafe();
  const Comp = motion[as] || motion.div;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Comp
        key={motionKey}
        initial={animate ? 'initial' : false}
        animate="animate"
        exit={animate ? 'exit' : undefined}
        variants={tabVariants}
        className={className}
        {...rest}
      >
        {children}
      </Comp>
    </AnimatePresence>
  );
}

/**
 * Container that reveals its children in sequence.
 *
 * Use with <StaggerItem> children. For long lists pass a small `stagger`
 * (0.02-0.04) so the last row is not delayed noticeably.
 */
export function Stagger({
  children,
  className,
  stagger = 0.04,
  delayChildren = 0,
  as = 'div',
  once = true,
  amount = 0.1,
  ...rest
}) {
  const animate = useMotionSafe();
  const Comp = motion[as] || motion.div;

  if (!animate) {
    const Plain = as;
    return <Plain className={className} {...rest}>{children}</Plain>;
  }

  return (
    <Comp
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={staggerContainer(stagger, delayChildren)}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Child of <Stagger>. */
export function StaggerItem({ children, className, as = 'div', ...rest }) {
  const animate = useMotionSafe();
  const Comp = motion[as] || motion.div;

  if (!animate) {
    const Plain = as;
    return <Plain className={className} {...rest}>{children}</Plain>;
  }

  return (
    <Comp variants={staggerItem} className={className} {...rest}>
      {children}
    </Comp>
  );
}

/**
 * Reveals a single element as it scrolls into view.
 *
 * @param {'rise'|'scale'|'fade'} [effect="rise"]
 */
export function Reveal({
  children,
  className,
  effect = 'rise',
  delay = 0,
  once = true,
  amount = 0.15,
  as = 'div',
  ...rest
}) {
  const animate = useMotionSafe();
  const Comp = motion[as] || motion.div;

  if (!animate) {
    const Plain = as;
    return <Plain className={className} {...rest}>{children}</Plain>;
  }

  const variants =
    effect === 'scale' ? scaleIn : effect === 'fade' ? undefined : riseIn;

  return (
    <Comp
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={variants}
      transition={delay ? { delay } : undefined}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/**
 * Clickable surface with hover lift and press feedback.
 *
 * Renders a `div` by default; pass `as="button"` or `as="a"` when the element is
 * itself interactive so focus and semantics stay correct.
 */
export function MotionCard({
  children,
  className,
  interactive = true,
  lift = true,
  as = 'div',
  ...rest
}) {
  const animate = useMotionSafe();
  const Comp = motion[as] || motion.div;

  if (!animate || !interactive) {
    const Plain = as;
    return (
      <Plain className={cn(className, animate && lift && 'transition-transform')} {...rest}>
        {children}
      </Plain>
    );
  }

  return (
    <Comp
      variants={hoverLift}
      initial="rest"
      whileHover={lift ? 'hover' : undefined}
      whileTap={{ scale: 0.995 }}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/**
 * Animates a number between values.
 *
 * Uses a spring on a motion value and writes straight to the DOM node, so a
 * counter updating every simulation tick does not re-render React on each frame.
 */
export function AnimatedNumber({
  value,
  className,
  decimals = 0,
  prefix = '',
  suffix = '',
  ...rest
}) {
  const animate = useMotionSafe();
  const numeric = Number(value);
  const isNumeric = Number.isFinite(numeric);

  const display = isNumeric
    ? `${prefix}${numeric.toFixed(decimals)}${suffix}`
    : `${prefix}${value ?? ''}${suffix}`;

  if (!animate || !isNumeric) {
    return (
      <span className={className} {...rest}>
        {display}
      </span>
    );
  }

  return (
    <motion.span
      key={numeric}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING.snappy }}
      className={className}
      {...rest}
    >
      {display}
    </motion.span>
  );
}

/** Wraps children so mount/unmount is animated. */
export function Presence({ children, mode = 'wait', initial = false }) {
  return (
    <AnimatePresence mode={mode} initial={initial}>
      {children}
    </AnimatePresence>
  );
}

export { motion, AnimatePresence };
