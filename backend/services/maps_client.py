import os
import httpx
from typing import List, Dict, Any

GOOGLE_MAPS_API_KEY = os.environ.get("GOOGLE_MAPS_API_KEY", "")


async def reverse_geocode(lat: float, lng: float) -> str:
    fallback = f"{lat:.4f}, {lng:.4f}"
    if not GOOGLE_MAPS_API_KEY:
        return fallback
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(
                "https://maps.googleapis.com/maps/api/geocode/json",
                params={"latlng": f"{lat},{lng}", "key": GOOGLE_MAPS_API_KEY},
            )
            data = resp.json()
            if data.get("status") == "OK" and data.get("results"):
                for result in data["results"]:
                    types = result.get("types", [])
                    if any(t in types for t in ["sublocality", "route", "neighborhood"]):
                        return result["formatted_address"]
                return data["results"][0]["formatted_address"]
            return fallback
    except Exception:
        return fallback

MOCK_BENGALURU_ROUTES = {
    "mg road-silk board": [
        {
            "name": "Via Double Road",
            "description": "MG Road -> Double Road -> Lalbagh Road -> Silk Board",
            "estimated_time_minutes": 25,
            "congestion_level": "Heavy",
        },
        {
            "name": "Via K.R. Road",
            "description": "MG Road -> K.R. Road -> Jayanagar -> Silk Board",
            "estimated_time_minutes": 30,
            "congestion_level": "Moderate",
        },
    ],
    "mg road-whitefield": [
        {
            "name": "Via Old Madras Road",
            "description": "MG Road -> Old Madras Road -> Whitefield",
            "estimated_time_minutes": 45,
            "congestion_level": "Heavy",
        },
        {
            "name": "Via HAL Airport Road",
            "description": "MG Road -> HAL Airport Road -> Whitefield",
            "estimated_time_minutes": 50,
            "congestion_level": "Moderate",
        },
    ],
    "silk board-electronic city": [
        {
            "name": "Via Hosur Road",
            "description": "Silk Board -> Hosur Road -> Electronic City",
            "estimated_time_minutes": 20,
            "congestion_level": "Heavy",
        },
        {
            "name": "Via NICE Road",
            "description": "Silk Board -> NICE Road -> Electronic City Gate",
            "estimated_time_minutes": 35,
            "congestion_level": "Light",
        },
    ],
    "whitefield-hebbal": [
        {
            "name": "Via Outer Ring Road",
            "description": "Whitefield -> ORR -> Hebbal",
            "estimated_time_minutes": 40,
            "congestion_level": "Heavy",
        },
        {
            "name": "Via Nagawara",
            "description": "Whitefield -> Nagawara -> Hebbal",
            "estimated_time_minutes": 50,
            "congestion_level": "Moderate",
        },
    ],
    "hebbal-mg road": [
        {
            "name": "Via Bellary Road",
            "description": "Hebbal -> Bellary Road -> MG Road",
            "estimated_time_minutes": 30,
            "congestion_level": "Moderate",
        },
        {
            "name": "Via Cunningham Road",
            "description": "Hebbal -> RT Nagar -> Cunningham Road -> MG Road",
            "estimated_time_minutes": 35,
            "congestion_level": "Light",
        },
    ],
}


def _make_route_key(origin: str, destination: str) -> str:
    o = origin.lower().strip().replace(" ", "-")
    d = destination.lower().strip().replace(" ", "-")
    candidates = [f"{o}-{d}", f"{d}-{o}"]
    for c in candidates:
        if c in MOCK_BENGALURU_ROUTES:
            return c
    return None


def _contains_area(text: str, areas: List[str]) -> bool:
    t = text.lower()
    for area in areas:
        if area.lower() in t:
            return True
    return False


async def get_directions(origin: str, destination: str) -> List[Dict[str, Any]]:
    if GOOGLE_MAPS_API_KEY:
        try:
            url = "https://maps.googleapis.com/maps/api/directions/json"
            params = {
                "origin": origin,
                "destination": destination,
                "alternatives": "true",
                "key": GOOGLE_MAPS_API_KEY,
            }
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.get(url, params=params)
                data = resp.json()
                if data.get("status") == "OK":
                    routes = []
                    for i, route in enumerate(data.get("routes", [])[:2]):
                        leg = route["legs"][0]
                        routes.append({
                            "name": f"Route {i + 1} via {leg.get('end_address', 'Unknown')}",
                            "description": f"{origin} to {destination}",
                            "estimated_time_minutes": round(leg["duration"]["value"] / 60),
                            "congestion_level": "Moderate",
                        })
                    return routes
        except Exception:
            pass

    key = _make_route_key(origin, destination)
    if key:
        return MOCK_BENGALURU_ROUTES[key]

    fallback_areas = ["mg road", "silk board", "whitefield", "electronic city", "hebbal"]
    o_areas = [a for a in fallback_areas if _contains_area(origin, [a])]
    d_areas = [a for a in fallback_areas if _contains_area(destination, [a])]

    if o_areas and d_areas:
        candidates = []
        for k, v in MOCK_BENGALURU_ROUTES.items():
            if o_areas[0].replace(" ", "-") in k and d_areas[0].replace(" ", "-") in k:
                candidates.extend(v)
            elif d_areas[0].replace(" ", "-") in k and o_areas[0].replace(" ", "-") in k:
                candidates.extend(v)
        if candidates:
            return candidates

    return [
        {
            "name": "Default Route",
            "description": f"{origin} to {destination}",
            "estimated_time_minutes": 30,
            "congestion_level": "Moderate",
        },
        {
            "name": "Alternate Route",
            "description": f"Alternate path from {origin} to {destination}",
            "estimated_time_minutes": 40,
            "congestion_level": "Light",
        },
    ]
