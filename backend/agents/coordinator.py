from services.groq_client import call_groq
from agents.prompts import COORDINATOR_SYSTEM_PROMPT
import httpx

COORDINATOR_FALLBACK = {"agent": "clarify", "confidence": 0.0, "extracted_entities": {}}


async def classify_message(message: str) -> dict:
    result = await call_groq(
        system_prompt=COORDINATOR_SYSTEM_PROMPT,
        user_prompt=f"Classify this message: {message}",
        json_mode=True,
    )
    if result.get("fallback") or "agent" not in result:
        return COORDINATOR_FALLBACK
    return result


async def forward_to_agent(classification: dict, original_message: str, base_url: str) -> dict:
    agent = classification.get("agent", "clarify")
    confidence = classification.get("confidence", 0.0)
    extracted = classification.get("extracted_entities", {})

    if confidence < 0.5 or agent == "clarify":
        return {
            "original_message": original_message,
            "handled_by": "coordinator",
            "response": {
                "clarification_needed": True,
                "message": "I'm not sure how to help with that. Could you clarify? Are you asking about traffic conditions, looking for a route, or reporting an incident?",
            },
        }

    target_urls = {
        "traffic_analysis": f"{base_url}/api/traffic-analysis",
        "route_recommendation": f"{base_url}/api/route-recommendation",
        "incident_report": f"{base_url}/api/incident-report",
    }

    target = target_urls.get(agent)
    if not target:
        return {
            "original_message": original_message,
            "handled_by": "coordinator",
            "response": {"error": f"Unknown agent: {agent}"},
        }

    try:
        if agent == "traffic_analysis":
            payload = {"text_description": original_message}
        elif agent == "route_recommendation":
            origin = extracted.get("origin", original_message)
            destination = extracted.get("destination", "")
            payload = {"origin": origin, "destination": destination}
        elif agent == "incident_report":
            payload = {"message": original_message}
        else:
            payload = {"message": original_message}

        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(target, json=payload)
            resp.raise_for_status()
            agent_response = resp.json()

        if isinstance(agent_response, dict):
            if agent_response.get("error"):
                return {
                    "original_message": original_message,
                    "handled_by": "coordinator",
                    "response": {
                        "clarification_needed": True,
                        "message": "I'm not sure how to help with that. Could you clarify? Are you asking about traffic conditions, looking for a route, or reporting an incident?",
                    },
                }
            if agent == "traffic_analysis":
                conf = agent_response.get("confidence", 0.0)
                level = agent_response.get("traffic_level", "")
                if conf < 0.3 or level in ("Unknown", ""):
                    return {
                        "original_message": original_message,
                        "handled_by": "coordinator",
                        "response": {
                            "clarification_needed": True,
                            "message": "I'm not sure how to help with that. Could you clarify? Are you asking about traffic conditions, looking for a route, or reporting an incident?",
                        },
                    }

        return {
            "original_message": original_message,
            "handled_by": agent,
            "response": agent_response,
        }
    except Exception as e:
        return {
            "original_message": original_message,
            "handled_by": agent,
            "response": {"error": str(e)},
        }
