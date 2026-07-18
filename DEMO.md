# TrafficMind AI — Demo Script

## Setup

```bash
# 1. Backend
cd backend
cp .env.example .env
# Edit .env with your GROQ_API_KEY (required) and optionally FIREBASE_PROJECT_ID, GOOGLE_MAPS_API_KEY
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 2. Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Demo Sequence (4 inputs to show all agents)

### 1. Incident Report Agent (simplest, no external API needed)

**Input (via Incident Report tab):**
```
Accident near Silk Board junction. Two cars collided, one lane blocked. Police on site.
```

**Expected output:** Severity = High, incident_type = accident, location = Silk Board junction, recommended_actions include "Avoid Silk Board junction", "Use alternative route via HSR Layout", etc.

---

### 2. Traffic Analysis Agent (text path)

**Input (via Traffic Analysis tab):**
```
Traffic is moving slowly on MG Road towards the Signal at Anil Kumble Circle. Bumper to bumper in both directions. Looks like there's some construction work near M Chinnaswamy Stadium.
```

**Expected output:** traffic_level = Heavy, congestion_points includes "MG Road" and "Anil Kumble Circle", confidence > 0.7.

---

### 3. Route Recommendation Agent

**Input (via Route tab):**
```
Origin: MG Road, Bengaluru
Destination: Silk Board, Bengaluru
```

**Expected output:** recommended_route with time estimate, alternate routes with congestion levels. Uses mock data if no Google Maps API key.

---

### 4. Coordinator Agent (tests routing)

**Input (via Coordinator tab):**
```
How bad is traffic on Silk Board right now?
```

**Expected output:** Handled by traffic_analysis agent, returns traffic level and summary.

**Then:**
```
I need to get from Whitefield to Hebbal, what's the best route?
```

**Expected output:** Handled by route_recommendation agent, returns route recommendation.

**Then:**
```
There's a broken-down bus on the Outer Ring Road near Marathahalli.
```

**Expected output:** Handled by incident_report agent, severity Medium or High, incident_type = breakdown/road hazard.

---

## Verification Checklist

- Each agent works standalone from its own tab
- Coordinator correctly routes messages to the right agent
- All responses are valid JSON (no crashes)
- Firestore persistence works if configured (app still functions without it)
- Mock routes work without Google Maps API key
- Image upload gracefully falls back to text-only mode

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Backend won't start | Check `GROQ_API_KEY` is set in `.env` |
| Frontend blank page | Run `npm install` then `npm run dev` from `frontend/` |
| CORS error | Ensure backend runs on port 8000 and frontend on 5173 |
| Groq API errors | Verify your API key and model access (llama-3.3-70b-versatile) |
| Firestore errors | App works without Firestore — check logs but ignore if not configured |
