import os
from dotenv import load_dotenv
load_dotenv()
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="TrafficMind AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "https://trafficmindai-production.up.railway.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from agents.coordinator import classify_message, forward_to_agent
from agents.traffic_analysis import analyze_traffic
from agents.route_recommendation import recommend_route
from agents.incident_report import process_incident_report
from agents.insights import get_insights
from services.maps_client import reverse_geocode
from models.schemas import (
    CoordinatorRequest,
    TrafficAnalysisRequest,
    RouteRecommendationRequest,
    IncidentReportRequest,
    ReverseGeocodeRequest,
)


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "groq_api_set": bool(os.environ.get("GROQ_API_KEY")),
        "firebase_set": bool(os.environ.get("FIREBASE_PROJECT_ID")),
        "maps_api_set": bool(os.environ.get("GOOGLE_MAPS_API_KEY")),
    }


@app.post("/api/coordinator")
async def coordinator_endpoint(req: CoordinatorRequest, request: Request):
    classification = await classify_message(req.message)
    base_url = str(request.base_url).rstrip("/")
    result = await forward_to_agent(classification, req.message, base_url)
    return result


@app.post("/api/traffic-analysis")
async def traffic_analysis_endpoint(req: TrafficAnalysisRequest):
    result = await analyze_traffic(
        image_base64=req.image_base64, text_description=req.text_description
    )
    return result


@app.post("/api/route-recommendation")
async def route_recommendation_endpoint(req: RouteRecommendationRequest):
    result = await recommend_route(req.origin, req.destination)
    return result


@app.post("/api/incident-report")
async def incident_report_endpoint(req: IncidentReportRequest):
    result = await process_incident_report(req.message)
    return result


@app.get("/api/insights")
async def insights_endpoint():
    result = await get_insights()
    return result


@app.post("/api/geocode/reverse")
async def geocode_reverse(req: ReverseGeocodeRequest):
    label = await reverse_geocode(req.lat, req.lng)
    return {"label": label, "lat": req.lat, "lng": req.lng}


STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
if os.path.isdir(STATIC_DIR):
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
