const colorMap = {
  High: 'bg-signal-red/15 text-signal-red border-signal-red/30',
  Medium: 'bg-signal-amber/15 text-signal-amber border-signal-amber/30',
  Low: 'bg-signal-green/15 text-signal-green border-signal-green/30',
  Heavy: 'bg-signal-red/15 text-signal-red border-signal-red/30',
  Moderate: 'bg-signal-amber/15 text-signal-amber border-signal-amber/30',
  Light: 'bg-signal-green/15 text-signal-green border-signal-green/30',
}

export default function StatusPill({ level, className }) {
  const cls = colorMap[level] || 'bg-surface-alt text-text-muted border-border-lane'
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium border ${cls} ${className ?? ''}`}>
      {level}
    </span>
  )
}
