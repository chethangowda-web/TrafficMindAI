from services.groq_client import call_groq
from services.maps_client import get_directions
from services.firestore_client import query_recent
from agents.prompts import ROUTE_RECOMMENDATION_SYSTEM_PROMPT
import json

FALLBACK_RESPONSE = {
    "recommended_route": "Default Route",
    "reasoning": "Unable to compute optimal route at this time.",
    "estimated_time_minutes": 30,
    "alternate_routes": [],
}


async def recommend_route(origin: str, destination: str) -> dict:
    routes = await get_directions(origin, destination)

    congestion_data = []
    try:
        recent_reports = await query_recent("traffic_reports", 5)
        congestion_data = [
            {
                "location": r.get("congestion_points", []),
                "level": r.get("traffic_level", "Moderate"),
                "summary": r.get("summary", ""),
            }
            for r in recent_reports
        ]
    except Exception:
        pass

    user_prompt = json.dumps(
        {
            "origin": origin,
            "destination": destination,
            "route_options": routes,
            "recent_congestion_data": congestion_data,
        }
    )

    result = await call_groq(
        system_prompt=ROUTE_RECOMMENDATION_SYSTEM_PROMPT,
        user_prompt=user_prompt,
        json_mode=True,
    )

    if result.get("fallback") or "recommended_route" not in result:
        return FALLBACK_RESPONSE

    return {
        "recommended_route": result.get("recommended_route", "Default Route"),
        "reasoning": result.get("reasoning", ""),
        "estimated_time_minutes": result.get("estimated_time_minutes", 30),
        "alternate_routes": result.get("alternate_routes", routes),
    }
