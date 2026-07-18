import { useState, useCallback } from 'react'
import { getRouteRecommendation, reverseGeocode } from '../api/client'
import { Navigation, ChevronDown, ChevronUp, MapPin } from 'lucide-react'
import LaneDivider from './LaneDivider'
import StatusPill from './StatusPill'

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation not supported'))
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, enableHighAccuracy: true })
  })
}

function RouteStepper({ origin, destination, eta }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="font-mono text-xs bg-surface-alt text-text-muted px-2 py-1 rounded truncate max-w-[120px]">{origin}</span>
      <div className="flex-1 flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-signal-green shrink-0" />
        <span className="h-px flex-1 bg-signal-amber/40" style={{ borderTop: '2px dashed #FFB020' }} />
        <span className="w-2 h-2 rounded-full bg-signal-red shrink-0" />
      </div>
      <span className="font-mono text-xs bg-surface-alt text-text-muted px-2 py-1 rounded truncate max-w-[120px]">{destination}</span>
      {eta != null && (
        <span className="font-mono text-base font-semibold text-text-primary ml-2">{eta}</span>
      )}
    </div>
  )
}

export default function RouteRecommendationPanel() {
  const [origin, setOrigin] = useState('')
  const [dest, setDest] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showWhy, setShowWhy] = useState(false)

  const [locating, setLocating] = useState(false)
  const [locationLabel, setLocationLabel] = useState(null)
  const [locationError, setLocationError] = useState(null)

  const handleUseMyLocation = useCallback(async () => {
    setLocating(true)
    setLocationError(null)
    try {
      const pos = await getCurrentPosition()
      const { latitude, longitude } = pos.coords
      const label = await reverseGeocode(latitude, longitude)
      setLocationLabel(label)
      setOrigin(label)
    } catch {
      setLocationError('Location unavailable \u2014 enter manually')
      setOrigin('Current Location')
    } finally {
      setLocating(false)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!origin.trim() || !dest.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await getRouteRecommendation(origin.trim(), dest.trim())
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
        <h2 className="font-display text-lg font-semibold text-text-primary">Route Recommendation</h2>
        <p className="text-sm text-text-muted mt-0.5">Get the best route between two locations</p>
      </div>
      <LaneDivider />

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs text-text-muted font-medium mb-1">Origin</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. MG Road, Bengaluru"
              className="flex-1 px-4 py-2.5 rounded bg-surface border border-border-lane text-text-primary placeholder-text-muted/50 font-body text-sm focus:outline-none focus:ring-1 focus:ring-route-blue focus:border-route-blue transition-colors"
            />
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="shrink-0 px-3 py-2.5 rounded bg-surface-alt border border-border-lane text-text-muted hover:text-route-blue hover:border-route-blue/30 text-xs font-medium transition-colors disabled:opacity-40 flex items-center gap-1.5"
            >
              <MapPin size={14} />
              {locating ? 'Locating...' : 'My location'}
            </button>
          </div>
          {locationError && (
            <p className="text-sm text-signal-amber mt-1">{locationError}</p>
          )}
        </div>
        <div>
          <label className="block text-xs text-text-muted font-medium mb-1">Destination</label>
          <input
            type="text"
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            placeholder="e.g. Silk Board, Bengaluru"
            className="w-full px-4 py-2.5 rounded bg-surface border border-border-lane text-text-primary placeholder-text-muted/50 font-body text-sm focus:outline-none focus:ring-1 focus:ring-route-blue focus:border-route-blue transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !origin.trim() || !dest.trim()}
          className="w-full py-2.5 rounded bg-route-blue text-white hover:bg-route-blue/80 disabled:opacity-40 font-medium text-sm transition-colors"
        >
          {loading ? 'Finding routes...' : 'Get Route'}
        </button>
      </form>

      {error && <div className="text-signal-red bg-signal-red/10 border border-signal-red/20 rounded p-3 text-sm">{error}</div>}

      {result && (
        <div className="bg-surface border border-border-lane rounded p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Navigation size={16} className="text-route-blue shrink-0" />
            <span className="font-mono text-sm font-semibold text-text-primary">{result.recommended_route}</span>
          </div>

          <RouteStepper origin={origin} destination={dest} eta={`${result.estimated_time_minutes} min`} />

          {result.reasoning && (
            <>
              <button
                onClick={() => setShowWhy(!showWhy)}
                className="flex items-center gap-1 text-xs text-text-muted hover:text-route-blue transition-colors"
              >
                {showWhy ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                Why this route
              </button>
              {showWhy && (
                <p className="text-sm text-text-muted">{result.reasoning}</p>
              )}
            </>
          )}

          {result.alternate_routes?.length > 0 && (
            <>
              <LaneDivider />
              <div className="space-y-2">
                <p className="text-xs font-medium text-text-muted">Alternate Routes</p>
                {result.alternate_routes.map((r, i) => (
                  <div key={i} className="bg-surface-alt border border-border-lane rounded p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{r.name}</p>
                      <p className="text-xs text-text-muted truncate">{r.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm text-text-primary">{r.estimated_time_minutes} min</span>
                      <StatusPill level={r.congestion_level} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
