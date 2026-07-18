import { useState, useEffect } from 'react'
import { getInsights } from '../api/client'
import { AlertTriangle, MapPin, Clock, Activity } from 'lucide-react'
import LaneDivider from './LaneDivider'

function SummaryCard({ icon, label, value, sub, accent }) {
  return (
    <div className="bg-surface border border-border-lane rounded p-4 flex items-start gap-3">
      <div className={`shrink-0 w-9 h-9 rounded flex items-center justify-center ${accent || 'bg-surface-alt text-text-muted'}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-text-muted font-medium">{label}</p>
        <p className="font-mono text-lg font-semibold text-text-primary mt-0.5">{value}</p>
        {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function DashboardOverview() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getInsights()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    {
      icon: <AlertTriangle size={18} />,
      label: 'Active Incidents',
      value: loading ? '—' : data?.active_incidents ?? 0,
      sub: !loading && data?.active_incidents === 0 ? 'No incidents reported. Try the Incident Report tab to log one.' : null,
      accent: 'bg-signal-red/15 text-signal-red',
    },
    {
      icon: <MapPin size={18} />,
      label: 'Busiest Location',
      value: loading ? '—' : data?.busiest_locations?.[0]?.location || 'No data yet',
      sub: loading ? null : (data?.busiest_locations?.[0]?.location ? `${data.busiest_locations[0].count} reports` : null),
      accent: 'bg-signal-amber/15 text-signal-amber',
    },
    {
      icon: <Clock size={18} />,
      label: 'Last Traffic Check',
      value: loading ? '—' : data?.last_check ? new Date(data.last_check).toLocaleTimeString() : 'No checks yet',
      sub: loading ? null : (data?.last_check ? 'Submit a traffic analysis to update' : null),
      accent: 'bg-route-blue/15 text-route-blue',
    },
    {
      icon: <Activity size={18} />,
      label: 'Avg Severity',
      value: loading ? '—' : data?.avg_severity || 'N/A',
      sub: loading ? null : (data?.avg_severity ? 'Across all incidents' : 'Report incidents to calculate'),
      accent: 'bg-signal-green/15 text-signal-green',
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-semibold text-text-primary">Overview</h2>
        <p className="text-sm text-text-muted mt-0.5">Live summary of traffic conditions</p>
      </div>
      <LaneDivider />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map((card, i) => (
          <SummaryCard key={i} {...card} />
        ))}
      </div>
    </div>
  )
}
