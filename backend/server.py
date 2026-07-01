"""AI Sangrah — Gujarat State AI Dataset Repository (FastAPI)."""
from __future__ import annotations
import os
import logging
import random
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Query, Body
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from models import (  # noqa: E402
    User, UserPublic, LoginRequest, LoginResponse,
    Department, Dataset, DatasetCreate,
    ApprovalRequest, ApprovalDecision,
    AccessRequest, AuditLog, Notification,
    CopilotRequest, CopilotSession, CopilotMessage,
    uid, now_iso,
)
from auth import (  # noqa: E402
    hash_password, verify_password, create_token,
    get_current_user_payload, optional_user_payload,
)
from mistral_client import chat_completion, stream_chat  # noqa: E402
from seed import seed_all  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("sangrah")

# MongoDB
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="AI Sangrah API", version="1.0.0")
api = APIRouter(prefix="/api")


# ==================== Utility ====================
def strip_id(doc: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if doc is None:
        return None
    doc.pop("_id", None)
    return doc


def user_to_public(doc: Dict[str, Any]) -> UserPublic:
    return UserPublic(**{k: doc.get(k) for k in UserPublic.model_fields.keys()})


async def get_current_user(payload: dict = Depends(get_current_user_payload)) -> Dict[str, Any]:
    u = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
    if not u:
        raise HTTPException(status_code=401, detail="User not found")
    return u


async def write_audit(user: Optional[Dict[str, Any]], action: str,
                      resource_type: str = "", resource_id: str = "",
                      resource_name: str = "", details: Optional[dict] = None) -> None:
    log = AuditLog(
        user_id=user.get("id") if user else None,
        user_name=user.get("full_name") if user else "system",
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        resource_name=resource_name,
        details=details or {},
    )
    await db.audit_logs.insert_one(log.model_dump())


# ==================== Auth ====================
@api.post("/auth/login", response_model=LoginResponse)
async def login(payload: LoginRequest):
    user = await db.users.find_one({"email": payload.email.lower().strip()}, {"_id": 0})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user["id"], user["role"], user["email"])
    await write_audit(user, "Login", "user", user["id"], user["full_name"])
    return LoginResponse(token=token, user=user_to_public(user))


@api.get("/auth/me", response_model=UserPublic)
async def me(user: dict = Depends(get_current_user)):
    return user_to_public(user)


@api.post("/auth/logout")
async def logout(user: dict = Depends(get_current_user)):
    await write_audit(user, "Logout", "user", user["id"], user["full_name"])
    return {"success": True}


# ==================== Seed ====================
@api.post("/admin/seed")
async def seed_endpoint():
    result = await seed_all(db)
    return result


@api.post("/admin/reset")
async def reset_db(confirm: str = Query(...)):
    if confirm != "yes":
        raise HTTPException(status_code=400, detail="confirm=yes required")
    for c in ["users", "departments", "datasets", "approvals",
              "access_requests", "audit_logs", "notifications", "copilot_sessions"]:
        await db[c].delete_many({})
    result = await seed_all(db)
    return {"reset": True, "seeded": result}


# ==================== Users ====================
@api.get("/users")
async def list_users(_: dict = Depends(get_current_user)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(500)
    return users


@api.post("/users")
async def create_user(body: dict = Body(...), _: dict = Depends(get_current_user)):
    user = User(
        email=body["email"].lower(),
        password_hash=hash_password(body.get("password", "sangrah@123")),
        full_name=body["full_name"],
        role=body["role"],
        department_id=body.get("department_id"),
        department_name=body.get("department_name"),
        organization=body.get("organization"),
        phone=body.get("phone"),
    )
    await db.users.insert_one(user.model_dump())
    return user_to_public(user.model_dump())


@api.patch("/users/{user_id}")
async def update_user(user_id: str, body: dict = Body(...), _: dict = Depends(get_current_user)):
    update = {k: v for k, v in body.items() if k in {"full_name", "role", "department_id",
                                                     "department_name", "organization", "phone", "status"}}
    await db.users.update_one({"id": user_id}, {"$set": update})
    doc = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    return doc


# ==================== Departments ====================
@api.get("/departments")
async def list_departments():
    return await db.departments.find({}, {"_id": 0}).to_list(500)


@api.post("/departments")
async def create_department(body: dict = Body(...), _: dict = Depends(get_current_user)):
    dept = Department(name=body["name"], code=body["code"], description=body.get("description", ""))
    await db.departments.insert_one(dept.model_dump())
    return dept.model_dump()


# ==================== Datasets ====================
@api.get("/datasets")
async def list_datasets(
    q: Optional[str] = None,
    department_id: Optional[str] = None,
    domain: Optional[str] = None,
    status: Optional[str] = None,
    access_level: Optional[str] = None,
    tier: Optional[str] = None,
    limit: int = 100,
    skip: int = 0,
    sort: str = "downloads",
):
    query: Dict[str, Any] = {}
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"keywords": {"$regex": q, "$options": "i"}},
        ]
    if department_id:
        query["department_id"] = department_id
    if domain:
        query["domain"] = domain
    if status:
        query["status"] = status
    if access_level:
        query["access_level"] = access_level
    if tier:
        query["ai_readiness.tier"] = tier

    sort_field = {
        "downloads": "downloads",
        "recent": "updated_at",
        "rating": "rating",
        "ai": "ai_readiness.score",
    }.get(sort, "downloads")

    cursor = db.datasets.find(query, {"_id": 0}).sort(sort_field, -1).skip(skip).limit(limit)
    items = await cursor.to_list(limit)
    total = await db.datasets.count_documents(query)
    return {"items": items, "total": total}


@api.get("/datasets/marketplace")
async def marketplace_sections():
    published = await db.datasets.find({"status": "published"}, {"_id": 0}).to_list(200)
    if not published:
        published = await db.datasets.find({}, {"_id": 0}).to_list(200)

    def top_by(items, key, reverse=True, n=8):
        return sorted(items, key=lambda x: (x.get(key) or 0), reverse=reverse)[:n]

    featured = [d for d in published if d.get("is_featured")][:8]
    if len(featured) < 6:
        featured = top_by(published, "rating", n=8)
    return {
        "featured": featured,
        "popular": top_by(published, "downloads", n=8),
        "recent": top_by(published, "updated_at", n=8),
        "ai_ready": [d for d in published if d.get("ai_readiness", {}).get("tier") == "gold"][:8],
        "most_downloaded": top_by(published, "downloads", n=8),
        "gov_priority": [d for d in published if d.get("is_gov_priority")][:8],
        "recommended": top_by(published, "views", n=8),
    }


@api.get("/datasets/{dataset_id}")
async def get_dataset(dataset_id: str, user_payload: Optional[dict] = Depends(optional_user_payload)):
    d = await db.datasets.find_one({"id": dataset_id}, {"_id": 0})
    if not d:
        raise HTTPException(status_code=404, detail="Dataset not found")
    await db.datasets.update_one({"id": dataset_id}, {"$inc": {"views": 1}})
    d["views"] = (d.get("views") or 0) + 1
    return d


@api.post("/datasets")
async def create_dataset(body: DatasetCreate, user: dict = Depends(get_current_user)):
    dept = await db.departments.find_one({"id": body.department_id}, {"_id": 0})
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    ds = Dataset(
        name=body.name,
        slug=body.name.lower().replace(" ", "-"),
        description=body.description,
        business_purpose=body.business_purpose,
        department_id=dept["id"],
        department_name=dept["name"],
        owner_id=user["id"],
        owner_name=user["full_name"],
        domain=body.domain,
        keywords=body.keywords,
        format=body.format,
        source_type=body.source_type,
        access_level=body.access_level,
        classification=body.classification,
    )
    await db.datasets.insert_one(ds.model_dump())
    await write_audit(user, "Created dataset", "dataset", ds.id, ds.name)
    return ds.model_dump()


@api.patch("/datasets/{dataset_id}")
async def update_dataset(dataset_id: str, body: dict = Body(...), user: dict = Depends(get_current_user)):
    body["updated_at"] = now_iso()
    await db.datasets.update_one({"id": dataset_id}, {"$set": body})
    d = await db.datasets.find_one({"id": dataset_id}, {"_id": 0})
    await write_audit(user, "Updated dataset", "dataset", dataset_id, d.get("name", "") if d else "")
    return d


@api.post("/datasets/{dataset_id}/submit")
async def submit_dataset(dataset_id: str, user: dict = Depends(get_current_user)):
    d = await db.datasets.find_one({"id": dataset_id}, {"_id": 0})
    if not d:
        raise HTTPException(status_code=404, detail="Not found")
    await db.datasets.update_one({"id": dataset_id}, {"$set": {"status": "submitted", "updated_at": now_iso()}})
    ar = ApprovalRequest(
        dataset_id=dataset_id, dataset_name=d["name"], department_name=d["department_name"],
        submitted_by=user["full_name"], current_stage="nodal_officer", status="in_progress",
    )
    ar.steps = []
    from models import ApprovalStep as _AS
    ar.steps = [
        _AS(step="nodal_officer", status="pending"),
        _AS(step="data_steward", status="pending"),
        _AS(step="compliance", status="pending"),
        _AS(step="security", status="pending"),
        _AS(step="final", status="pending"),
    ]
    await db.approvals.insert_one(ar.model_dump())
    await write_audit(user, "Submitted dataset", "dataset", dataset_id, d["name"])
    return {"submitted": True, "approval_id": ar.id}


@api.get("/datasets/{dataset_id}/related")
async def related_datasets(dataset_id: str):
    d = await db.datasets.find_one({"id": dataset_id}, {"_id": 0})
    if not d:
        raise HTTPException(status_code=404, detail="Not found")
    cursor = db.datasets.find(
        {"id": {"$ne": dataset_id}, "domain": d.get("domain")},
        {"_id": 0}
    ).limit(6)
    return await cursor.to_list(6)


@api.get("/datasets/{dataset_id}/preview")
async def dataset_preview(dataset_id: str):
    d = await db.datasets.find_one({"id": dataset_id}, {"_id": 0})
    if not d:
        raise HTTPException(status_code=404, detail="Not found")
    fields = d.get("schema_fields", [])
    # Generate mock sample rows
    rows = []
    districts = ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Gandhinagar", "Kutch", "Junagadh"]
    for i in range(10):
        row = {}
        for f in fields:
            n = f["name"]
            t = f["dtype"]
            if n == "district":
                row[n] = districts[i % len(districts)]
            elif n == "taluka":
                row[n] = f"Taluka-{i+1}"
            elif n == "year":
                row[n] = 2020 + (i % 5)
            elif n == "month":
                row[n] = (i % 12) + 1
            elif t == "float":
                row[n] = round(random.uniform(10, 5000), 2)
            elif t == "integer":
                row[n] = random.randint(1, 10000)
            else:
                row[n] = f["example"] or f"sample-{i}"
        rows.append(row)
    return {"columns": [f["name"] for f in fields], "rows": rows}


# ==================== Approvals ====================
@api.get("/approvals/inbox")
async def approvals_inbox(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    items = await db.approvals.find(query, {"_id": 0}).sort("submitted_at", -1).to_list(300)
    return items


@api.get("/approvals/{approval_id}")
async def approval_detail(approval_id: str):
    a = await db.approvals.find_one({"id": approval_id}, {"_id": 0})
    if not a:
        raise HTTPException(status_code=404, detail="Not found")
    d = await db.datasets.find_one({"id": a["dataset_id"]}, {"_id": 0})
    return {"approval": a, "dataset": d}


@api.post("/approvals/{approval_id}/decision")
async def approval_decision(approval_id: str, body: ApprovalDecision,
                            user: dict = Depends(get_current_user)):
    a = await db.approvals.find_one({"id": approval_id}, {"_id": 0})
    if not a:
        raise HTTPException(status_code=404, detail="Not found")
    stage = a["current_stage"]
    stages = ["nodal_officer", "data_steward", "compliance", "security", "final"]
    idx = stages.index(stage) if stage in stages else 0

    # Update current step
    for step in a["steps"]:
        if step["step"] == stage:
            step["status"] = "approved" if body.decision == "approve" else (
                "rejected" if body.decision == "reject" else "changes_requested")
            step["reviewer"] = user["full_name"]
            step["comment"] = body.comment
            step["completed_at"] = now_iso()

    if body.decision == "approve" and idx + 1 < len(stages):
        a["current_stage"] = stages[idx + 1]
        a["status"] = "in_progress"
    elif body.decision == "approve":
        a["status"] = "approved"
        await db.datasets.update_one(
            {"id": a["dataset_id"]},
            {"$set": {"status": "published", "published_at": now_iso(), "updated_at": now_iso()}}
        )
    elif body.decision == "reject":
        a["status"] = "rejected"
        await db.datasets.update_one({"id": a["dataset_id"]}, {"$set": {"status": "rejected"}})

    await db.approvals.update_one({"id": approval_id}, {"$set": a})
    await write_audit(user, f"Approval {body.decision}", "approval", approval_id, a["dataset_name"])
    return {"success": True, "approval": a}


# ==================== Access Requests ====================
@api.get("/access-requests")
async def list_access_requests(status: Optional[str] = None):
    q = {}
    if status:
        q["status"] = status
    return await db.access_requests.find(q, {"_id": 0}).sort("created_at", -1).to_list(200)


@api.post("/access-requests")
async def create_access_request(body: dict = Body(...), user: dict = Depends(get_current_user)):
    d = await db.datasets.find_one({"id": body["dataset_id"]}, {"_id": 0})
    if not d:
        raise HTTPException(status_code=404, detail="Dataset not found")
    ar = AccessRequest(
        dataset_id=d["id"], dataset_name=d["name"],
        requester_id=user["id"], requester_name=user["full_name"],
        organization=user.get("organization", ""),
        purpose=body.get("purpose", ""),
    )
    await db.access_requests.insert_one(ar.model_dump())
    await write_audit(user, "Access requested", "dataset", d["id"], d["name"])
    return ar.model_dump()


@api.patch("/access-requests/{req_id}")
async def decide_access_request(req_id: str, body: dict = Body(...),
                                user: dict = Depends(get_current_user)):
    ar = await db.access_requests.find_one({"id": req_id}, {"_id": 0})
    if not ar:
        raise HTTPException(status_code=404, detail="Not found")
    await db.access_requests.update_one(
        {"id": req_id},
        {"$set": {"status": body.get("status", "approved"), "decided_at": now_iso()}}
    )
    await write_audit(user, f"Access {body.get('status')}", "access_request", req_id, ar["dataset_name"])
    return {"success": True}


# ==================== Audit ====================
@api.get("/audit-logs")
async def audit_logs(limit: int = 200):
    items = await db.audit_logs.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    return items


# ==================== Stats ====================
@api.get("/stats/executive")
async def stats_executive():
    total = await db.datasets.count_documents({})
    published = await db.datasets.count_documents({"status": "published"})
    pending = await db.datasets.count_documents({"status": {"$in": ["submitted", "under_review"]}})
    users = await db.users.count_documents({})
    departments = await db.departments.count_documents({})

    pipeline_domain = [
        {"$group": {"_id": "$domain", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    by_domain = await db.datasets.aggregate(pipeline_domain).to_list(20)
    by_domain = [{"domain": x["_id"] or "Other", "count": x["count"]} for x in by_domain]

    pipeline_status = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    by_status = await db.datasets.aggregate(pipeline_status).to_list(20)
    by_status = [{"status": x["_id"], "count": x["count"]} for x in by_status]

    pipeline_dept = [
        {"$group": {"_id": "$department_name",
                    "datasets": {"$sum": 1},
                    "downloads": {"$sum": "$downloads"}}},
        {"$sort": {"datasets": -1}},
    ]
    by_dept = await db.datasets.aggregate(pipeline_dept).to_list(20)
    by_dept = [{"department": x["_id"], "datasets": x["datasets"], "downloads": x["downloads"]} for x in by_dept]

    pipeline_tier = [{"$group": {"_id": "$ai_readiness.tier", "count": {"$sum": 1}}}]
    tier_agg = await db.datasets.aggregate(pipeline_tier).to_list(10)
    ai_tiers = {x["_id"]: x["count"] for x in tier_agg}

    totals = await db.datasets.aggregate([
        {"$group": {
            "_id": None,
            "downloads": {"$sum": "$downloads"},
            "api_calls": {"$sum": "$api_calls"},
            "views": {"$sum": "$views"},
            "size_mb": {"$sum": "$file_size_mb"},
            "quality": {"$avg": "$quality.overall"},
            "ai_score": {"$avg": "$ai_readiness.score"},
        }}
    ]).to_list(1)
    t = totals[0] if totals else {"downloads": 0, "api_calls": 0, "views": 0, "size_mb": 0, "quality": 0, "ai_score": 0}

    # Monthly trend (mock but consistent)
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    trend = []
    base = max(int((total or 20) / 12), 8)
    for i, m in enumerate(months):
        trend.append({"month": m, "datasets": base + i * 3 + (i % 3), "downloads": (base + i * 3) * 45})

    return {
        "kpis": {
            "total_datasets": total,
            "published": published,
            "pending": pending,
            "departments": departments,
            "users": users,
            "downloads": int(t.get("downloads") or 0),
            "api_calls": int(t.get("api_calls") or 0),
            "storage_gb": round((t.get("size_mb") or 0) / 1024, 2),
            "compliance_pct": 96,
            "quality_pct": round(t.get("quality") or 0, 1),
            "ai_readiness_pct": round(t.get("ai_score") or 0, 1),
            "sla_pct": 92,
            "gold": ai_tiers.get("gold", 0),
            "silver": ai_tiers.get("silver", 0),
            "bronze": ai_tiers.get("bronze", 0),
            "not_ready": ai_tiers.get("not_ready", 0),
        },
        "by_domain": by_domain,
        "by_status": by_status,
        "by_department": by_dept,
        "monthly_trend": trend,
    }


@api.get("/stats/ai-readiness")
async def stats_ai_readiness():
    tiers_agg = await db.datasets.aggregate(
        [{"$group": {"_id": "$ai_readiness.tier", "count": {"$sum": 1},
                     "avg": {"$avg": "$ai_readiness.score"}}}]
    ).to_list(10)
    tiers = [{"tier": x["_id"], "count": x["count"], "avg": round(x["avg"] or 0, 1)} for x in tiers_agg]

    top = await db.datasets.find({}, {"_id": 0, "name": 1, "ai_readiness": 1, "department_name": 1, "domain": 1})\
        .sort("ai_readiness.score", -1).limit(10).to_list(10)
    low = await db.datasets.find({}, {"_id": 0, "name": 1, "ai_readiness": 1, "department_name": 1, "domain": 1})\
        .sort("ai_readiness.score", 1).limit(10).to_list(10)
    return {"tiers": tiers, "top": top, "low": low}


@api.get("/stats/department/{department_id}")
async def stats_department(department_id: str):
    q = {"department_id": department_id}
    total = await db.datasets.count_documents(q)
    published = await db.datasets.count_documents({**q, "status": "published"})
    under_review = await db.datasets.count_documents({**q, "status": "under_review"})
    downloads_agg = await db.datasets.aggregate(
        [{"$match": q}, {"$group": {"_id": None, "d": {"$sum": "$downloads"}}}]
    ).to_list(1)
    downloads = downloads_agg[0]["d"] if downloads_agg else 0

    top_datasets = await db.datasets.find(q, {"_id": 0}).sort("downloads", -1).limit(6).to_list(6)
    return {
        "kpis": {"total": total, "published": published, "under_review": under_review, "downloads": downloads},
        "top_datasets": top_datasets,
    }


# ==================== Notifications ====================
@api.get("/notifications")
async def notifications(user: dict = Depends(get_current_user)):
    items = await db.notifications.find({"user_id": user["id"]}, {"_id": 0})\
        .sort("created_at", -1).limit(50).to_list(50)
    return items


# ==================== Copilot ====================
@api.post("/copilot/chat")
async def copilot_chat(body: CopilotRequest, user: dict = Depends(get_current_user)):
    session = await db.copilot_sessions.find_one({"id": body.session_id}, {"_id": 0})
    if not session:
        session = CopilotSession(id=body.session_id, user_id=user["id"],
                                 title=body.message[:60]).model_dump()
        await db.copilot_sessions.insert_one(session)

    messages = session.get("messages", [])
    if body.context:
        messages.append({"role": "user", "content": f"[Context]\n{body.context}\n\n[User]\n{body.message}"})
    else:
        messages.append({"role": "user", "content": body.message})

    reply = await chat_completion(messages)
    messages.append({"role": "assistant", "content": reply})
    await db.copilot_sessions.update_one(
        {"id": body.session_id},
        {"$set": {"messages": messages, "updated_at": now_iso(),
                  "title": session.get("title") or body.message[:60]}}
    )
    return {"reply": reply}


@api.get("/copilot/sessions")
async def copilot_sessions_list(user: dict = Depends(get_current_user)):
    items = await db.copilot_sessions.find(
        {"user_id": user["id"]}, {"_id": 0, "messages": 0}
    ).sort("updated_at", -1).limit(30).to_list(30)
    return items


@api.get("/copilot/sessions/{session_id}")
async def copilot_session_detail(session_id: str, user: dict = Depends(get_current_user)):
    s = await db.copilot_sessions.find_one({"id": session_id, "user_id": user["id"]}, {"_id": 0})
    if not s:
        return {"id": session_id, "messages": [], "title": "New chat"}
    return s


@api.post("/copilot/generate-metadata")
async def copilot_generate_metadata(body: dict = Body(...), _: dict = Depends(get_current_user)):
    name = body.get("name", "")
    hint = body.get("description", "")
    prompt = (
        f"Generate metadata for a Government of Gujarat dataset named '{name}'. "
        f"Additional context: {hint}. "
        "Return JSON with keys: description (2 sentences), tags (5 keywords), "
        "domain (one of Agriculture, Health, Revenue, Education, Transport, Urban, Energy, Water, Industries, Tribal), "
        "recommended_access_level (open/restricted/private/confidential), "
        "update_frequency (daily/weekly/monthly/quarterly)."
    )
    text = await chat_completion([{"role": "user", "content": prompt}])
    return {"suggestion": text}


# ==================== Health ====================
@api.get("/")
async def root():
    return {"app": "AI Sangrah", "status": "ok", "time": now_iso()}


@api.get("/health")
async def health():
    return {"status": "ok"}


# ==================== App Setup ====================
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    # Ensure seed exists
    existing = await db.users.count_documents({})
    if existing == 0:
        logger.info("Seeding initial data...")
        result = await seed_all(db)
        logger.info("Seed complete: %s", result)


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
