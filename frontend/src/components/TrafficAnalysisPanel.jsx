import { useState, useRef, useCallback } from 'react'
import ChatInput from './ChatInput'
import ResultCard from './ResultCard'
import LaneDivider from './LaneDivider'
import { analyzeTraffic, reverseGeocode } from '../api/client'
import { Camera, Upload, MapPin } from 'lucide-react'

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation not supported'))
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, enableHighAccuracy: true })
  })
}

export default function TrafficAnalysisPanel() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const fileRef = useRef(null)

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

  const handleTextSubmit = async (text) => {
    setLoading(true)
    setError(null)
    try {
      const locTag = locationLabel && locationCoords
        ? `[Near ${locationLabel} (${locationCoords.lat.toFixed(4)}, ${locationCoords.lng.toFixed(4)})]`
        : ''
      const msg = locTag ? `${locTag} ${text}` : text
      const data = await analyzeTraffic(msg, null)
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.readAsDataURL(file)
  }

  const handleImageSubmit = async () => {
    if (!imageFile) return
    setLoading(true)
    setError(null)
    try {
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = reader.result.split(',')[1]
        try {
          const data = await analyzeTraffic(null, base64)
          setResult(data)
        } catch (e) {
          setError(e.message)
        } finally {
          setLoading(false)
        }
      }
      reader.readAsDataURL(imageFile)
    } catch (e) {
      setError(e.message)
      setLoading(false)
    }
  }

  const levelColor = {
    Heavy: 'text-signal-red bg-signal-red/15 border-signal-red/30',
    Moderate: 'text-signal-amber bg-signal-amber/15 border-signal-amber/30',
    Light: 'text-signal-green bg-signal-green/15 border-signal-green/30',
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-semibold text-text-primary">Traffic Analysis</h2>
        <p className="text-sm text-text-muted mt-0.5">Describe conditions or upload a roadside image</p>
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

      <ChatInput onSubmit={handleTextSubmit} loading={loading} placeholder={locationLabel ? `Traffic near ${locationLabel}...` : "e.g. Heavy traffic on MG Road..."} />

      <div className="pt-1">
        <p className="text-xs text-text-muted mb-2 flex items-center gap-1.5"><Upload size={12} />Upload a traffic image:</p>
        <div className="flex flex-wrap gap-2 items-center">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="px-3 py-1.5 rounded bg-surface-alt border border-border-lane text-text-muted hover:text-text-primary text-xs font-medium transition-colors"
          >
            {imageFile ? imageFile.name : 'Choose file'}
          </button>
          {preview && (
            <div className="relative w-16 h-16 rounded overflow-hidden border border-border-lane">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}
          {imageFile && (
            <button
              onClick={handleImageSubmit}
              disabled={loading}
              className="px-3 py-1.5 rounded bg-route-blue text-white hover:bg-route-blue/80 disabled:opacity-40 text-xs font-medium transition-colors"
            >
              Analyze
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-route-blue">
          <span className="flex gap-1">
            <span className="typing-dot w-2 h-2 bg-route-blue rounded-full inline-block" />
            <span className="typing-dot w-2 h-2 bg-route-blue rounded-full inline-block" />
            <span className="typing-dot w-2 h-2 bg-route-blue rounded-full inline-block" />
          </span>
          Analyzing traffic...
        </div>
      )}
      {error && <div className="text-signal-red bg-signal-red/10 border border-signal-red/20 rounded p-3 text-sm">{error}</div>}

      {result && (
        <ResultCard
          icon={<Camera size={18} />}
          badge={result.traffic_level}
          badgeLevel={result.traffic_level}
          metric={`${(result.confidence * 100).toFixed(0)}%`}
          metricLabel="confidence"
        >
          {result.location && (
            <p className="text-xs text-text-muted flex items-center gap-1">
              <MapPin size={11} /> {result.location}
            </p>
          )}
          <p className="text-text-primary font-medium">{result.summary}</p>
          {result.congestion_points?.length > 0 && (
            <div>
              <span className="text-xs font-medium text-text-muted">Congestion points:</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {result.congestion_points.map((p, i) => (
                  <span key={i} className="px-2 py-0.5 rounded text-[11px] font-medium bg-signal-red/10 text-signal-red border border-signal-red/20">{p}</span>
                ))}
              </div>
            </div>
          )}
        </ResultCard>
      )}
    </div>
  )
}
