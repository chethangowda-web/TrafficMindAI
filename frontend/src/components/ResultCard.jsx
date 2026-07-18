import LaneDivider from './LaneDivider'
import StatusPill from './StatusPill'

export default function ResultCard({ icon, badge, badgeLevel, metric, metricLabel, children, className, style }) {
  return (
    <div className={`bg-surface border border-border-lane rounded p-4 space-y-3 ${className ?? ''}`} style={style}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="shrink-0 text-lg">{icon}</span>}
          {badge && (
            <StatusPill level={badgeLevel || badge} />
          )}
        </div>
        {metric != null && (
          <div className="text-right shrink-0">
            <span className="block font-mono text-xl font-semibold leading-tight text-text-primary">{metric}</span>
            {metricLabel && <span className="block text-xs text-text-muted">{metricLabel}</span>}
          </div>
        )}
      </div>
      {children && (
        <>
          <LaneDivider />
          <div className="text-sm text-text-muted space-y-2">{children}</div>
        </>
      )}
    </div>
  )
}
