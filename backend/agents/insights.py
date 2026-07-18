from services.firestore_client import get_all_documents
from collections import Counter
from datetime import datetime


async def get_insights() -> dict:
    traffic_reports = await get_all_documents("traffic_reports")
    incidents = await get_all_documents("incidents")

    location_counts = Counter()
    hour_counts = Counter()
    incident_type_counts = Counter()

    for report in traffic_reports:
        points = report.get("congestion_points", [])
        if isinstance(points, list):
            for p in points:
                if p:
                    location_counts[p] += 1

        created = report.get("created_at")
        if created:
            if hasattr(created, "hour"):
                hour_counts[created.hour] += 1
            elif isinstance(created, str):
                try:
                    dt = datetime.fromisoformat(created)
                    hour_counts[dt.hour] += 1
                except Exception:
                    pass

    for incident in incidents:
        itype = incident.get("incident_type", "Unknown")
        if itype:
            incident_type_counts[itype] += 1

        location = incident.get("location", "Unknown")
        if location and location != "Unknown":
            location_counts[location] += 1

    busiest_locations = [
        {"location": loc, "count": count}
        for loc, count in location_counts.most_common(10)
    ]

    peak_hours = [
        {"hour": hour, "count": count}
        for hour, count in sorted(hour_counts.items())
    ]

    common_incidents = [
        {"incident_type": itype, "count": count}
        for itype, count in incident_type_counts.most_common(10)
    ]

    active_incidents = len(incidents)
    avg_severity = "N/A"
    severity_map = {"High": 3, "Medium": 2, "Low": 1}
    reverse_map = {3: "High", 2: "Medium", 1: "Low"}
    severity_scores = [
        severity_map.get(i.get("severity", "Medium"), 2)
        for i in incidents
        if i.get("severity")
    ]
    if severity_scores:
        avg = round(sum(severity_scores) / len(severity_scores))
        avg_severity = reverse_map.get(avg, "Medium")

    last_check = None
    timestamps = []
    for report in traffic_reports:
        ts = report.get("created_at")
        if ts:
            if hasattr(ts, "isoformat"):
                timestamps.append(ts.isoformat())
            elif isinstance(ts, str):
                timestamps.append(ts)
    for incident in incidents:
        ts = incident.get("created_at")
        if ts:
            if hasattr(ts, "isoformat"):
                timestamps.append(ts.isoformat())
            elif isinstance(ts, str):
                timestamps.append(ts)
    if timestamps:
        last_check = max(timestamps)

    return {
        "active_incidents": active_incidents,
        "avg_severity": avg_severity,
        "last_check": last_check,
        "busiest_locations": busiest_locations,
        "peak_hours": peak_hours,
        "common_incidents": common_incidents,
    }
