from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime


class CoordinatorRequest(BaseModel):
    message: str


class CoordinatorClassification(BaseModel):
    agent: str
    confidence: float
    extracted_entities: dict


class CoordinatorResponse(BaseModel):
    original_message: str
    handled_by: str
    response: Any


class TrafficAnalysisRequest(BaseModel):
    image_base64: Optional[str] = None
    text_description: Optional[str] = None


class TrafficAnalysisResponse(BaseModel):
    traffic_level: str = "Moderate"
    congestion_points: List[str] = []
    confidence: float = 0.0
    summary: str = ""
    location: str = ""


class RouteRecommendationRequest(BaseModel):
    origin: str
    destination: str


class RouteInfo(BaseModel):
    name: str
    description: str
    estimated_time_minutes: int
    congestion_level: str = "Moderate"


class RouteRecommendationResponse(BaseModel):
    recommended_route: str
    reasoning: str
    estimated_time_minutes: int
    alternate_routes: List[RouteInfo] = []


class IncidentReportRequest(BaseModel):
    message: str


class IncidentReportResponse(BaseModel):
    location: str
    incident_type: str
    severity: str = "Medium"
    summary: str
    severity_reasoning: str = ""
    recommended_actions: List[str] = []


class ReverseGeocodeRequest(BaseModel):
    lat: float
    lng: float


class InsightsResponse(BaseModel):
    busiest_locations: List[dict] = []
    peak_hours: List[dict] = []
    common_incidents: List[dict] = []
