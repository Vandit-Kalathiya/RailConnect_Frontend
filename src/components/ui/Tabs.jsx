import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { LayoutGroup } from 'framer-motion';
import { cn } from '../../utils/cn.js';

export const TabsRoot = (props) => <TabsPrimitive.Root {...props} />;

export const TabsList = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex h-12 items-center justify-start rounded-2xl bg-[var(--muted)] p-1 text-[var(--muted-foreground)] border border-[var(--border)] overflow-x-auto max-w-full',
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

/**
 * Tab trigger with a shared sliding indicator.
 *
 * The active pill is a single `layoutId` element, so framer-motion animates it
 * *between* triggers rather than cross-fading two backgrounds. That continuity
 * is what makes a tab bar feel physical instead of flickering.
 *
 * `LayoutGroup` in the consumer keeps each Tabs instance's indicator independent
 * — without it, two tab bars on one page would fight over the same layoutId.
 */
export const TabsTrigger = React.forwardRef(({ className, children, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'relative inline-flex items-center justify-center whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-[var(--foreground)] gap-2 select-none cursor-pointer group',
      className
    )}
    {...props}
  >
    {/* Sliding active pill — sits behind the label. */}
    <span className="absolute inset-0 rounded-xl group-data-[state=active]:bg-[var(--card)] group-data-[state=active]:shadow-[var(--shadow-sm)] transition-colors" />
    <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
  </TabsPrimitive.Trigger>
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'mt-3 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 animate-fade-in',
      className
    )}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

// Backwards-compatible Tabs component for existing consumers
export function Tabs({ tabs = [], activeTab, onChange, className = '', label = 'Sections' }) {
  return (
    <LayoutGroup id={`rc-tabs-${label}`}>
      <TabsRoot
        value={activeTab}
        onValueChange={onChange}
        aria-label={label}
        className={cn('w-full', className)}
      >
        <TabsList className="w-full justify-start overflow-x-auto">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="rounded-full bg-[var(--muted)] px-2 py-0.5 text-[10px] font-mono font-bold text-[var(--muted-foreground)] ml-1">
                  {tab.count}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </TabsRoot>
    </LayoutGroup>
  );
}

export default Tabs;
