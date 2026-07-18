import os
import json
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any

try:
    import firebase_admin
    from firebase_admin import credentials, firestore
    _firestore_available = True
except ImportError:
    _firestore_available = False
    firestore = None

_firestore_db = None

_local_store: Dict[str, List[dict]] = {}
_local_id_counter = 1


def _get_local_store(collection: str) -> list:
    if collection not in _local_store:
        _local_store[collection] = []
    return _local_store[collection]


def get_firestore_db():
    global _firestore_db
    if _firestore_db is not None:
        return _firestore_db
    if not _firestore_available:
        return None

    project_id = os.environ.get("FIREBASE_PROJECT_ID", "")
    creds_json = os.environ.get("FIREBASE_CREDENTIALS_JSON", "")

    if not project_id:
        return None

    try:
        if not firebase_admin._apps:
            if creds_json:
                cred_dict = json.loads(creds_json)
                cred = credentials.Certificate(cred_dict)
                firebase_admin.initialize_app(cred, {"projectId": project_id})
            else:
                firebase_admin.initialize_app(options={"projectId": project_id})
        _firestore_db = firestore.client()
    except Exception:
        _firestore_db = None

    return _firestore_db


async def add_document(collection: str, data: dict) -> Optional[str]:
    global _local_id_counter
    data = {**data}
    data["created_at"] = datetime.now(timezone.utc).isoformat()
    data["id"] = str(_local_id_counter)
    _local_id_counter += 1
    _get_local_store(collection).append(data)

    db = get_firestore_db()
    if db is not None:
        try:
            firestore_data = {**data}
            firestore_data["created_at"] = firestore.SERVER_TIMESTAMP
            doc_ref = db.collection(collection).add(firestore_data)
            return doc_ref[1].id
        except Exception:
            pass

    return data["id"]


async def query_recent(collection: str, limit_val: int = 10) -> List[Dict[str, Any]]:
    store = _get_local_store(collection)
    if store:
        sorted_store = sorted(store, key=lambda x: x.get("created_at", ""), reverse=True)
        return sorted_store[:limit_val]

    db = get_firestore_db()
    if db is None:
        return []
    try:
        docs = db.collection(collection).order_by("created_at", direction=firestore.Query.DESCENDING).limit(limit_val).stream()
        return [{**d.to_dict(), "id": d.id} for d in docs]
    except Exception:
        return []


async def query_by_field(collection: str, field: str, value: str, limit_val: int = 20) -> List[Dict[str, Any]]:
    store = _get_local_store(collection)
    if store:
        results = [d for d in store if d.get(field) == value]
        return results[:limit_val]

    db = get_firestore_db()
    if db is None:
        return []
    try:
        docs = db.collection(collection).where(field, "==", value).limit(limit_val).stream()
        return [{**d.to_dict(), "id": d.id} for d in docs]
    except Exception:
        return []


async def get_all_documents(collection: str) -> List[Dict[str, Any]]:
    store = _get_local_store(collection)
    if store:
        return list(store)

    db = get_firestore_db()
    if db is None:
        return []
    try:
        docs = db.collection(collection).stream()
        results = []
        for d in docs:
            results.append({**d.to_dict(), "id": d.id})
        return results
    except Exception:
        return []
