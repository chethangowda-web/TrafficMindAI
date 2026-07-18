import { useState, useCallback } from 'react'
import ChatInput from './ChatInput'
import ResultCard from './ResultCard'
import LaneDivider from './LaneDivider'
import { reportIncident, reverseGeocode } from '../api/client'
import { AlertTriangle, MapPin } from 'lucide-react'

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation not supported'))
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, enableHighAccuracy: true })
  })
}

const severityIcons = {
  High: '🚨',
  Medium: '⚠️',
  Low: 'ℹ️',
}

export default function IncidentReportPanel() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locationLabel, setLocationLabel] = useState(null)
  const [locationCoords, setLocationCoords] = useState(null)
  const [locationError, setLocationError] = useState(null)

  const handleUseMyLocation = useCallback(async () => {
    setLocating(true)
    setLocationError(null)
    try {
      const pos = await getCurrentPosition()
      const { latitude, longitude } = pos.coords
      setLocationCoords({ lat: latitude, lng: longitude })
      const label = await reverseGeocode(latitude, longitude)
      setLocationLabel(label)
    } catch {
      setLocationError('Location unavailable \u2014 enter manually')
      setLocationLabel(null)
      setLocationCoords(null)
    } finally {
      setLocating(false)
    }
  }, [])

  const handleSubmit = async (text) => {
    const locTag = locationLabel && locationCoords
      ? `[At ${locationLabel} (${locationCoords.lat.toFixed(4)}, ${locationCoords.lng.toFixed(4)})]`
      : ''
    const msg = locTag ? `${locTag} ${text}` : text
    setLoading(true)
    setError(null)
    try {
      const data = await reportIncident(msg)
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-semibold text-text-primary">Incident Report</h2>
        <p className="text-sm text-text-muted mt-0.5">Report a traffic incident or hazard</p>
      </div>
      <LaneDivider />

      <div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="px-2.5 py-1 rounded text-xs font-medium bg-surface-alt border border-border-lane text-text-muted hover:text-route-blue hover:border-route-blue/30 transition-colors disabled:opacity-40 flex items-center gap-1.5"
          >
            <MapPin size={12} />
            {locating ? 'Locating...' : 'Use my location'}
          </button>
          {locationLabel && (
            <span className="text-xs text-text-muted truncate flex items-center gap-1">
              <MapPin size={11} className="text-signal-green shrink-0" />
              Near {locationLabel}
              {locationCoords && (
                <span className="font-mono text-[10px] text-text-muted/60">({locationCoords.lat.toFixed(4)}, {locationCoords.lng.toFixed(4)})</span>
              )}
            </span>
          )}
        </div>
        {locationError && (
          <p className="text-sm text-signal-amber mt-1">{locationError}</p>
        )}
      </div>

      <ChatInput onSubmit={handleSubmit} loading={loading} placeholder={locationLabel ? `Report incident near ${locationLabel}...` : "e.g. Accident near Silk Board, two vehicles..."} />

      {loading && (
        <div className="flex items-center gap-2 text-sm text-signal-red">
          <span className="flex gap-1">
            <span className="typing-dot w-2 h-2 bg-signal-red rounded-full inline-block" />
            <span className="typing-dot w-2 h-2 bg-signal-red rounded-full inline-block" />
            <span className="typing-dot w-2 h-2 bg-signal-red rounded-full inline-block" />
          </span>
          Processing report...
        </div>
      )}
      {error && <div className="text-signal-red bg-signal-red/10 border border-signal-red/20 rounded p-3 text-sm">{error}</div>}

      {result && (
        <ResultCard
          icon={<span>{severityIcons[result.severity] || '📍'}</span>}
          badge={result.severity}
          badgeLevel={result.severity}
          metric={result.incident_type}
          metricLabel="incident type"
        >
          <p className="text-text-primary font-medium">{result.location}</p>
          <p>{result.summary}</p>
          {result.severity_reasoning && (
            <p className="text-xs italic text-text-muted">{result.severity_reasoning}</p>
          )}
          {result.recommended_actions?.length > 0 && (
            <div>
              <span className="text-xs font-medium text-text-muted">Recommended actions:</span>
              <ul className="list-disc list-inside space-y-0.5 mt-1">
                {result.recommended_actions.map((action, i) => (
                  <li key={i} className="text-sm text-text-muted">{action}</li>
                ))}
              </ul>
            </div>
          )}
        </ResultCard>
      )}
    </div>
  )
}
