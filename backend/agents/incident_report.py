from services.groq_client import call_groq
from services.firestore_client import add_document
from agents.prompts import INCIDENT_REPORT_SYSTEM_PROMPT

FALLBACK_RESPONSE = {
    "location": "Unknown",
    "incident_type": "Unknown",
    "severity": "Medium",
    "summary": "Unable to process incident report.",
    "severity_reasoning": "Default fallback due to processing error.",
    "recommended_actions": ["Verify the incident details manually."],
}


async def process_incident_report(message: str) -> dict:
    result = await call_groq(
        system_prompt=INCIDENT_REPORT_SYSTEM_PROMPT,
        user_prompt=f"Extract incident details from: {message}",
        json_mode=True,
    )

    if result.get("fallback") or "location" not in result:
        return FALLBACK_RESPONSE

    report = {
        "location": result.get("location", "Unknown"),
        "incident_type": result.get("incident_type", "Unknown"),
        "severity": result.get("severity", "Medium"),
        "summary": result.get("summary", ""),
        "severity_reasoning": result.get("severity_reasoning", ""),
        "recommended_actions": result.get("recommended_actions", []),
    }

    try:
        await add_document("incidents", report)
    except Exception:
        pass

    return report
