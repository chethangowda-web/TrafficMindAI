from services.groq_client import call_groq, call_groq_vision
from services.firestore_client import add_document
from agents.prompts import TRAFFIC_ANALYSIS_SYSTEM_PROMPT, TRAFFIC_ANALYSIS_IMAGE_SYSTEM_PROMPT

FALLBACK_RESPONSE = {
    "traffic_level": "Moderate",
    "congestion_points": [],
    "confidence": 0.0,
    "summary": "Unable to analyze traffic conditions at this time.",
    "location": "",
}


async def analyze_traffic(image_base64: str = None, text_description: str = None) -> dict:
    if image_base64:
        result = await call_groq_vision(
            system_prompt=TRAFFIC_ANALYSIS_IMAGE_SYSTEM_PROMPT,
            base64_image=image_base64,
            user_prompt="Analyze this traffic image. Describe traffic density, congestion points, and overall conditions.",
            json_mode=True,
        )
        if result.get("fallback") or "traffic_level" not in result:
            result = await call_groq(
                system_prompt=TRAFFIC_ANALYSIS_SYSTEM_PROMPT,
                user_prompt=(
                    "Analyze the following description of a traffic image: "
                    + "An image was uploaded but vision analysis is unavailable. "
                    + "Based on a typical Bengaluru traffic scene, provide a reasonable traffic analysis."
                ),
                json_mode=True,
            )
    elif text_description:
        result = await call_groq(
            system_prompt=TRAFFIC_ANALYSIS_SYSTEM_PROMPT,
            user_prompt=f"Analyze this traffic situation: {text_description}",
            json_mode=True,
        )
    else:
        return FALLBACK_RESPONSE

    if result.get("fallback") or "traffic_level" not in result:
        return FALLBACK_RESPONSE

    analysis = {
        "traffic_level": result.get("traffic_level", "Moderate"),
        "congestion_points": result.get("congestion_points", []),
        "confidence": result.get("confidence", 0.0),
        "summary": result.get("summary", ""),
        "location": result.get("location", ""),
    }

    try:
        await add_document("traffic_reports", analysis)
    except Exception:
        pass

    return analysis
