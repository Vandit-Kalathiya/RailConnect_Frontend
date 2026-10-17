import { cn } from '../../utils/cn.js';
import { badgeVariants } from './badgeVariants.js';

export const Badge = ({
  className,
  variant = 'neutral',
  size = 'md',
  icon,
  children,
  ...props
}) => {
  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
};

export const StatusBadge = ({ status, className = '' }) => {
  const s = String(status || '').toUpperCase().trim();

  if (s === 'AVAILABLE' || s === 'CONFIRMED' || s === 'CNF' || s === 'SETTLED' || s === 'SUCCESS' || s === 'ON_TRACK') {
    return (
      <Badge variant="success" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
        {status === 'AVAILABLE' ? 'Available' : status === 'CNF' || status === 'CONFIRMED' ? 'Confirmed' : status}
      </Badge>
    );
  }

  if (s === 'RAC' || s === 'PROCESSING' || s === 'INITIATED' || s === 'PENDING') {
    return (
      <Badge variant="warning" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />
        {status === 'RAC' ? 'RAC Available' : status}
      </Badge>
    );
  }

  if (s === 'WL' || s === 'WAITLISTED') {
    return (
      <Badge variant="info" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-sky-500" aria-hidden="true" />
        Waitlist
      </Badge>
    );
  }

  if (s === 'CANCELLED' || s === 'FAILED' || s === 'BREACH_RISK' || s === 'NOT_AVAILABLE') {
    return (
      <Badge variant="destructive" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" aria-hidden="true" />
        {status === 'CANCELLED' ? 'Cancelled' : status === 'FAILED' ? 'Failed' : status}
      </Badge>
    );
  }

  return (
    <Badge variant="neutral" className={className}>
      {status || 'Unknown'}
    </Badge>
  );
};

export default Badge;
