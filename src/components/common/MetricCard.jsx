

export const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendPositive,
  accentColor = 'blue',
  onClick
}) => {
  const getBorderAccent = (color) => {
    switch (color) {
      case 'emerald':
        return 'border-emerald-500/30 hover:border-emerald-500/60 text-emerald-400';
      case 'amber':
        return 'border-amber-500/30 hover:border-amber-500/60 text-amber-400';
      case 'rose':
        return 'border-rose-500/30 hover:border-rose-500/60 text-rose-400';
      case 'purple':
        return 'border-purple-500/30 hover:border-purple-500/60 text-purple-400';
      default:
        return 'border-blue-500/30 hover:border-blue-500/60 text-blue-400';
    }
  };

  const Surface = onClick ? 'button' : 'div';
  return (
    <Surface type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-slate-900/90 border rounded-xl p-3.5 space-y-2 transition-all ${
        onClick ? 'cursor-pointer hover:bg-slate-800/80 active:scale-[0.99]' : ''
      } ${getBorderAccent(accentColor)}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
          {title}
        </span>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className="tabular-nums font-mono text-2xl font-extrabold text-white tracking-tight">
          {value}
        </div>
        {trend && (
          <span className={`text-[11px] font-mono font-bold ${
            trendPositive ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <div className="text-[11px] text-slate-400 flex items-center justify-between">
          <span>{subtitle}</span>
        </div>
      )}
    </Surface>
  );
};

export default MetricCard;
