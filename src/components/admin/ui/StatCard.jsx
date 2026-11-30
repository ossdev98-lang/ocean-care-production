export function StatCard({ title, value, icon, trend, subtitle, color = 'blue' }) {
  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', stroke: 'blue-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600', stroke: 'green-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', stroke: 'amber-600' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', stroke: 'indigo-600' },
    red: { bg: 'bg-red-50', text: 'text-red-600', stroke: 'red-600' },
    cyan: { bg: 'bg-cyan-50', text: 'text-cyan-600', stroke: 'cyan-600' },
  };
  const c = colorMap[color] || colorMap.blue;

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/60 bg-white p-6 shadow-sm" data-testid="stat-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <div className={`${c.bg} rounded-lg p-3`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-4 pt-4 border-t border-white/60">
          <div className="flex items-center gap-1">
            {trend.direction === 'up' ? (
              <span className="text-xs font-semibold text-green-600 flex items-center gap-1">
                ▲ {trend.value}%
              </span>
            ) : (
              <span className="text-xs font-semibold text-red-600 flex items-center gap-1">
                ▼ {trend.value}%
              </span>
            )}
            <span className="text-xs text-muted-foreground">{trend.label}</span>
          </div>
        </div>
      )}
    </div>
  );
}
