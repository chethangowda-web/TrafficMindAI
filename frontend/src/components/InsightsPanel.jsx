import { useState, useEffect } from 'react'
import { getInsights } from '../api/client'
import { BarChart3, RefreshCw } from 'lucide-react'
import LaneDivider from './LaneDivider'
import BusiestLocationsChart from './charts/BusiestLocationsChart'
import PeakHoursChart from './charts/PeakHoursChart'
import IncidentTypesChart from './charts/IncidentTypesChart'

export default function InsightsPanel() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadInsights()
  }, [])

  const loadInsights = async () => {
    setLoading(true)
    setError(null)
    try {
      const d = await getInsights()
      setData(d)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-text-primary">Traffic Insights</h2>
          <p className="text-sm text-text-muted mt-0.5">Patterns and statistics from collected data</p>
        </div>
        <button
          onClick={loadInsights}
          disabled={loading}
          className="p-2 rounded bg-surface-alt border border-border-lane text-text-muted hover:text-text-primary transition-colors"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      <LaneDivider />

      {error && (
        <div className="space-y-3">
          <div className="text-signal-red bg-signal-red/10 border border-signal-red/20 rounded p-3 text-sm">{error}</div>
          <button onClick={loadInsights} className="px-3 py-1.5 rounded bg-route-blue text-white hover:bg-route-blue/80 text-xs font-medium transition-colors">Retry</button>
        </div>
      )}

      {loading && !data && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-surface border border-border-lane rounded p-4">
              <div className="h-4 w-32 bg-surface-alt rounded animate-pulse mb-3" />
              <div className="h-32 bg-surface-alt rounded animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {data && (
        <div className="space-y-3">
          <BusiestLocationsChart data={data.busiest_locations} />
          <PeakHoursChart data={data.peak_hours} />
          <IncidentTypesChart data={data.common_incidents} />
        </div>
      )}
    </div>
  )
}
