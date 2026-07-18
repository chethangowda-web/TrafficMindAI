# TrafficMind AI — Night Traffic Control Room

Real-time traffic monitoring and incident management powered by LLM agents. A dark, control-room-style dashboard for analyzing traffic conditions, recommending routes, logging incidents, and surfacing insights from collected data.

## Architecture

```
frontend/          React + Vite + Tailwind CSS + Recharts
backend/           FastAPI + Groq LLM + Google Maps API + Firebase Firestore
```

### Frontend

- **Night Traffic Control Room** UI theme — asphalt-dark palette with signal-red/amber/green accents
- **5 panels**: Overview, Coordinator (multi-agent chat), Traffic Analysis, Route Recommendation, Incident Report, Insights
- **Charts**: Busiest Locations (bar), Peak Hours (area), Common Incident Types (donut) via Recharts
- **Geolocation**: "Use my location" button with reverse geocoding on all input panels
- **Responsive**: sidebar collapses to bottom icon bar under 768px

### Backend

- **Coordinator Agent**: Classifies user intent via Groq LLM and routes to the appropriate specialist agent
- **Traffic Analysis Agent**: Analyzes text descriptions or uploaded roadside images (vision support)
- **Route Recommendation Agent**: Computes routes via Google Maps Directions API (with Bengaluru mock data fallback)
- **Incident Report Agent**: Extracts structured incident data and persists to Firestore
- **Insights Agent**: Aggregates traffic reports and incidents into location heatmaps, peak hour analysis, and incident type distributions
- **Data Layer**: Firestore with automatic local in-memory fallback when Firebase is unavailable

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+

### Backend

```bash
cd backend
pip install -r requirements.txt
# Copy .env.example to .env and fill in your API keys
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Environment Variables

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | Groq API key for LLM agents |
| `GROQ_MODEL` | Groq model for text (default: `llama-3.3-70b-versatile`) |
| `GROQ_VISION_MODEL` | Groq model for image analysis (default: `llama-3.2-90b-vision-preview`) |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key for directions & reverse geocoding |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_CREDENTIALS_JSON` | Firebase service account JSON (single line) |

## Demo Run-Through

1. **Traffic Analysis**: _"Bumper to bumper on MG Road, hasn't moved in 15 minutes."_ → Heavy
2. **Route Recommendation**: MG Road → Silk Board → alternate routes with ETA
3. **Incident Report**: _"Two-vehicle accident blocking left lane near Silk Board, ambulance on the way."_ → High severity + actions
4. **Coordinator**: _"There is heavy traffic near MG Road."_ → shows live multi-agent routing
5. **Insights**: Reload to see aggregated charts from all submitted data

## Color Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg-base` | `#0B0F14` | Asphalt night background |
| `--bg-surface` | `#141A22` | Card surfaces |
| `--signal-red` | `#FF5A4E` | High severity / heavy traffic |
| `--signal-amber` | `#FFB020` | Medium severity / lane markings |
| `--signal-green` | `#34D399` | Low severity / light traffic |
| `--route-blue` | `#4C8DFF` | Primary accent / CTAs |

## Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3, Recharts, Lucide React
- **Backend**: FastAPI, Uvicorn, Groq SDK, Google Maps API, Firebase Admin SDK
- **Fonts**: Space Grok (display), Inter (body), IBM Plex Mono (data)
