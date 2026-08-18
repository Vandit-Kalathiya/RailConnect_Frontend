import React from 'react';

export const Badge = ({
  children,
  variant = 'neutral',
  size = 'md',
  className = '',
  icon
}) => {
  const variants = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200 font-medium',
    primary: 'bg-blue-50 text-blue-700 border-blue-200 font-semibold',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold',
    warning: 'bg-amber-50 text-amber-800 border-amber-200 font-bold',
    error: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
    info: 'bg-sky-50 text-sky-700 border-sky-200 font-semibold',
    ai: 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-200 font-semibold shadow-xs'
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2'
  };

  return (
    <span
      className={`inline-flex items-center font-medium border rounded-full ${
        variants[variant] || variants.neutral
      } ${sizes[size] || sizes.md} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
};

export const StatusBadge = ({ status, className = '' }) => {
  const s = (status || '').toUpperCase();

  if (s === 'AVAILABLE' || s === 'CONFIRMED' || s === 'CNF' || s === 'SETTLED' || s === 'SUCCESS' || s === 'ON_TRACK') {
    return (
      <Badge variant="success" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        {status === 'AVAILABLE' ? 'Available' : status === 'CNF' || status === 'CONFIRMED' ? '✓ Confirmed' : status}
      </Badge>
    );
  }

  if (s === 'RAC' || s === 'PROCESSING' || s === 'INITIATED' || s === 'PENDING') {
    return (
      <Badge variant="warning" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
        {status === 'RAC' ? 'RAC Available' : status}
      </Badge>
    );
  }

  if (s === 'WL' || s === 'WAITLISTED') {
    return (
      <Badge variant="info" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
        Waitlist
      </Badge>
    );
  }

  if (s === 'CANCELLED' || s === 'FAILED' || s === 'BREACH_RISK' || s === 'NOT_AVAILABLE') {
    return (
      <Badge variant="error" className={className}>
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
        {status === 'CANCELLED' ? 'Cancelled' : status === 'FAILED' ? 'Failed' : status}
      </Badge>
    );
  }

  return <Badge variant="neutral" className={className}>{status}</Badge>;
};
