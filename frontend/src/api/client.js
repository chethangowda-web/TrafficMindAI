const BASE = '/api'

async function postJSON(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || `HTTP ${res.status}`)
  }
  return res.json()
}

async function getJSON(path) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function healthCheck() {
  return getJSON('/health')
}

export async function sendCoordinatorMessage(message) {
  return postJSON('/coordinator', { message })
}

export async function analyzeTraffic(textDescription, imageBase64) {
  return postJSON('/traffic-analysis', { text_description: textDescription, image_base64: imageBase64 })
}

export async function getRouteRecommendation(origin, destination) {
  return postJSON('/route-recommendation', { origin, destination })
}

export async function reportIncident(message) {
  return postJSON('/incident-report', { message })
}

export async function getInsights() {
  return getJSON('/insights')
}

export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch('/api/geocode/reverse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lat, lng }),
    })
    const data = await res.json()
    return data.label
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
  }
}
