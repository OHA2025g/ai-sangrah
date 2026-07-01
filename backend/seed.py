"""Seed data for AI Sangrah PoC."""
from __future__ import annotations
import random
from datetime import datetime, timedelta, timezone
from typing import List
from models import (
    User, Department, Dataset, DatasetSchemaField, QualityMetrics,
    AiReadiness, ApprovalRequest, ApprovalStep, AccessRequest,
    AuditLog, Notification, uid, now_iso
)
from auth import hash_password


DEFAULT_PWD = "sangrah@123"

DEPARTMENTS = [
    ("Agriculture Department", "AGR", "Agriculture, farming, crop, soil, irrigation."),
    ("Health Department", "HLT", "Public health, hospitals, vaccination, epidemiology."),
    ("Revenue Department", "REV", "Land records, taxation, revenue collection."),
    ("Education Department", "EDU", "Schools, colleges, literacy, curriculum."),
    ("Transport Department", "TRN", "Roads, vehicles, licensing, public transit."),
    ("Urban Development", "URB", "Municipal, planning, smart city, housing."),
    ("Energy & Petrochemicals", "ENP", "Power, renewable energy, gas."),
    ("Water Resources", "WTR", "Rivers, dams, groundwater, irrigation."),
    ("Industries & Mines", "IND", "Industrial policy, MSME, mining."),
    ("Tribal Development", "TRB", "Welfare, schemes, tribal areas."),
]

USERS_SEED = [
    ("admin@sangrah.gov.in", "State Admin", "state_admin", None),
    ("dept.admin@sangrah.gov.in", "Kavita Patel", "department_admin", "Agriculture Department"),
    ("data.owner@sangrah.gov.in", "Rajesh Shah", "data_owner", "Agriculture Department"),
    ("nodal@sangrah.gov.in", "Meera Joshi", "nodal_officer", "Agriculture Department"),
    ("steward@sangrah.gov.in", "Anil Desai", "data_steward", "Health Department"),
    ("compliance@sangrah.gov.in", "Priya Trivedi", "compliance_officer", None),
    ("security@sangrah.gov.in", "Vikram Rao", "security_officer", None),
    ("researcher@iitgn.ac.in", "Dr. Neha Singh", "researcher", None),
    ("startup@ahmd.io", "Karan Mehta", "startup", None),
    ("industry@reliance.com", "Suresh Iyer", "industry", None),
    ("citizen@example.com", "Amit Sharma", "citizen", None),
]


DATASET_TEMPLATES = [
    # (name, domain, dept_index, format, access_level, description, keywords, records, tier)
    ("Agriculture Production Dataset", "Agriculture", 0, "CSV", "open",
     "District-wise agriculture production data of major crops across Gujarat.",
     ["Agriculture", "Crops", "Production", "District"], 245678, "gold"),
    ("Soil Health Card Data", "Agriculture", 0, "CSV", "restricted",
     "Soil health card details including pH, nutrients and organic carbon.",
     ["Soil", "Health", "Nutrients", "Farming"], 156430, "silver"),
    ("Irrigation Coverage Dataset", "Agriculture", 7, "JSON", "open",
     "Canal, tube-well and drip irrigation coverage across talukas.",
     ["Irrigation", "Water", "Canal", "Coverage"], 89234, "gold"),
    ("Crop Yield Forecast", "Agriculture", 0, "CSV", "restricted",
     "Historical and predicted crop yield estimates for Gujarat districts.",
     ["Yield", "Forecast", "Crop", "Prediction"], 65432, "silver"),
    ("Public Health Indicators", "Health", 1, "CSV", "open",
     "Key public health indicators, immunization and disease surveillance.",
     ["Health", "Indicators", "Immunization"], 342100, "gold"),
    ("Hospital Facility Registry", "Health", 1, "JSON", "open",
     "Registry of public and private hospitals with capacity and specialities.",
     ["Hospitals", "Facility", "Beds"], 12450, "silver"),
    ("Vaccination Coverage", "Health", 1, "CSV", "restricted",
     "District-wise vaccination coverage across age groups.",
     ["Vaccination", "Coverage", "Immunization"], 220000, "gold"),
    ("Land Records eDhara", "Revenue", 2, "CSV", "restricted",
     "Digitized land records with survey numbers and ownership metadata.",
     ["Land", "Records", "Revenue", "Ownership"], 5230000, "silver"),
    ("Property Tax Assessment", "Revenue", 2, "Excel", "confidential",
     "Municipal property tax assessment rolls.",
     ["Property", "Tax", "Municipal"], 1850000, "bronze"),
    ("School Enrolment Data", "Education", 3, "CSV", "open",
     "Grade-wise enrolment for government and aided schools.",
     ["Schools", "Enrolment", "Education"], 780000, "gold"),
    ("Literacy Rate Panel", "Education", 3, "CSV", "open",
     "Time-series literacy rate by district and gender.",
     ["Literacy", "Panel", "Time-series"], 12000, "silver"),
    ("Vehicle Registration", "Transport", 4, "CSV", "restricted",
     "Vehicle registration records with RTO and vehicle class.",
     ["Vehicles", "Registration", "RTO"], 3120000, "silver"),
    ("Public Transit Ridership", "Transport", 4, "JSON", "open",
     "GSRTC ridership statistics by route and depot.",
     ["Transit", "Ridership", "Bus"], 245000, "gold"),
    ("Municipal Solid Waste", "Urban", 5, "CSV", "open",
     "Ward-wise solid waste generation and processing metrics.",
     ["Waste", "Urban", "Municipal"], 87000, "bronze"),
    ("Smart City Sensor Data", "Urban", 5, "API", "restricted",
     "IoT sensor streams for air quality, water level and traffic.",
     ["IoT", "Sensors", "Smart City"], 4500000, "gold"),
    ("Renewable Energy Generation", "Energy", 6, "CSV", "open",
     "Solar and wind generation by district and installation.",
     ["Renewable", "Solar", "Wind"], 43000, "silver"),
    ("Electricity Consumption", "Energy", 6, "CSV", "restricted",
     "Sector-wise electricity consumption metering data.",
     ["Electricity", "Consumption", "Metering"], 2100000, "silver"),
    ("Groundwater Levels", "Water Resources", 7, "CSV", "open",
     "Monthly groundwater levels across observation wells.",
     ["Groundwater", "Wells", "Water"], 68000, "gold"),
    ("River Flow Gauges", "Water Resources", 7, "JSON", "open",
     "Hourly river flow gauge readings across Gujarat basins.",
     ["Rivers", "Flow", "Gauges"], 890000, "silver"),
    ("MSME Registration", "Industries", 8, "CSV", "open",
     "MSME registrations with sector, employment and turnover bands.",
     ["MSME", "Industry", "Employment"], 512000, "gold"),
    ("Industrial Pollution Monitoring", "Industries", 8, "API", "restricted",
     "Real-time emissions and effluent monitoring from industries.",
     ["Pollution", "Emissions", "Environment"], 6200000, "bronze"),
    ("Tribal Welfare Schemes", "Tribal", 9, "CSV", "open",
     "Beneficiaries of tribal welfare schemes across Gujarat.",
     ["Tribal", "Welfare", "Schemes"], 145000, "silver"),
]


def sample_fields(domain: str) -> List[DatasetSchemaField]:
    common = [
        DatasetSchemaField(name="district", dtype="string", description="Gujarat district name", nullable=False, example="Ahmedabad"),
        DatasetSchemaField(name="taluka", dtype="string", description="Taluka within district", nullable=True, example="Daskroi"),
        DatasetSchemaField(name="year", dtype="integer", description="Reporting year", nullable=False, example="2024"),
        DatasetSchemaField(name="month", dtype="integer", description="Reporting month", nullable=True, example="6"),
    ]
    domain_fields = {
        "Agriculture": [
            DatasetSchemaField(name="crop", dtype="string", description="Crop name", example="Wheat"),
            DatasetSchemaField(name="area_hectares", dtype="float", description="Cultivated area", example="1240.5"),
            DatasetSchemaField(name="production_tonnes", dtype="float", description="Production", example="4820.2"),
            DatasetSchemaField(name="yield_kg_per_ha", dtype="float", description="Yield", example="3890.0"),
        ],
        "Health": [
            DatasetSchemaField(name="indicator", dtype="string", description="Indicator name", example="Infant Mortality"),
            DatasetSchemaField(name="value", dtype="float", description="Numeric value", example="18.4"),
            DatasetSchemaField(name="unit", dtype="string", description="Unit of measure", example="per 1000"),
            DatasetSchemaField(name="patient_id", dtype="string", description="De-identified patient id", pii=True, example="P00023423"),
        ],
        "Revenue": [
            DatasetSchemaField(name="survey_no", dtype="string", description="Survey number", example="123/2A"),
            DatasetSchemaField(name="owner_name", dtype="string", description="Owner name", pii=True, example="****"),
            DatasetSchemaField(name="area_sq_m", dtype="float", description="Area", example="4200"),
            DatasetSchemaField(name="aadhaar_masked", dtype="string", description="Masked Aadhaar", pii=True, example="XXXX-XXXX-9821"),
        ],
    }
    return common + domain_fields.get(domain, [
        DatasetSchemaField(name="value", dtype="float", description="Value", example="123.4"),
        DatasetSchemaField(name="category", dtype="string", description="Category", example="A"),
    ])


def tier_scores(tier: str) -> AiReadiness:
    if tier == "gold":
        return AiReadiness(score=random.randint(82, 95), tier="gold",
                           metadata_completeness=95, documentation=90, schema_score=92,
                           labels=88, freshness=94, bias=82)
    if tier == "silver":
        return AiReadiness(score=random.randint(65, 81), tier="silver",
                           metadata_completeness=78, documentation=72, schema_score=80,
                           labels=70, freshness=76, bias=68)
    if tier == "bronze":
        return AiReadiness(score=random.randint(45, 64), tier="bronze",
                           metadata_completeness=58, documentation=52, schema_score=60,
                           labels=48, freshness=55, bias=50)
    return AiReadiness(score=random.randint(20, 44), tier="not_ready",
                       metadata_completeness=30, documentation=28, schema_score=35,
                       labels=25, freshness=32, bias=28)


async def seed_all(db) -> dict:
    # Skip if already seeded
    existing = await db.users.count_documents({})
    if existing > 0:
        return {"skipped": True, "users": existing}

    # Departments
    departments: List[Department] = []
    for name, code, desc in DEPARTMENTS:
        d = Department(name=name, code=code, description=desc, datasets_count=0)
        departments.append(d)
    await db.departments.insert_many([d.model_dump() for d in departments])

    dept_by_name = {d.name: d for d in departments}

    # Users
    users: List[User] = []
    for email, name, role, dept_name in USERS_SEED:
        dept = dept_by_name.get(dept_name) if dept_name else None
        u = User(
            email=email,
            password_hash=hash_password(DEFAULT_PWD),
            full_name=name,
            role=role,
            department_id=dept.id if dept else None,
            department_name=dept.name if dept else None,
            organization=("IIT Gandhinagar" if role == "researcher"
                          else "Startup XYZ" if role == "startup"
                          else "Reliance Industries" if role == "industry"
                          else "Government of Gujarat"),
        )
        users.append(u)
    await db.users.insert_many([u.model_dump() for u in users])

    admin = next(u for u in users if u.role == "state_admin")
    owners_by_dept = {u.department_name: u for u in users if u.role in {"data_owner", "department_admin"}}

    # Datasets
    datasets: List[Dataset] = []
    for tpl in DATASET_TEMPLATES:
        name, domain, dept_idx, fmt, access, desc, keywords, records, tier = tpl
        dept = departments[dept_idx]
        owner = owners_by_dept.get(dept.name, users[1])
        ai = tier_scores(tier)
        qual = QualityMetrics(
            overall=random.randint(60, 95),
            completeness=random.randint(70, 98),
            consistency=random.randint(60, 95),
            accuracy=random.randint(65, 95),
            validity=random.randint(65, 95),
            uniqueness=random.randint(80, 99),
            missing_values=random.randint(20, 300),
            duplicate_records=random.randint(0, 80),
            invalid_types=random.randint(0, 40),
            outliers=random.randint(0, 60),
        )
        status = random.choices(
            ["published", "under_review", "approved", "draft", "submitted"],
            weights=[6, 2, 2, 1, 1], k=1
        )[0]
        pii = []
        if domain in ("Revenue", "Health"):
            pii = ["Aadhaar", "Phone", "Name"] if domain == "Revenue" else ["Name", "Phone"]
        ds = Dataset(
            name=name,
            slug=name.lower().replace(" ", "-"),
            description=desc,
            business_purpose=f"Enable data-driven decisions in {domain.lower()} for Government of Gujarat.",
            department_id=dept.id,
            department_name=dept.name,
            owner_id=owner.id,
            owner_name=owner.full_name,
            domain=domain,
            sector=domain,
            keywords=keywords,
            tags=keywords[:3],
            format=fmt,
            access_level=access,
            classification="restricted" if access in ("restricted", "confidential") else "public",
            license="Government Open License v1.0" if access == "open" else "Government Restricted Use License",
            status=status,
            records=records,
            file_size_mb=round(records / 50000, 2) + 1.5,
            time_period_start="2015-01-01",
            time_period_end="2024-12-31",
            update_frequency=random.choice(["daily", "weekly", "monthly", "quarterly"]),
            geography="Gujarat",
            schema_fields=sample_fields(domain),
            quality=qual,
            ai_readiness=ai,
            downloads=random.randint(120, 4500),
            views=random.randint(500, 12000),
            api_calls=random.randint(1000, 25000),
            favorites=random.randint(5, 240),
            rating=round(random.uniform(3.9, 4.9), 1),
            ratings_count=random.randint(20, 320),
            is_featured=(tier == "gold" and random.random() > 0.4),
            is_gov_priority=(random.random() > 0.6),
            pii_detected=pii,
            compliance={
                "dpdp_act": "compliant",
                "it_act": "compliant",
                "cert_in": "compliant" if tier in ("gold", "silver") else "review",
                "gigw": "compliant",
            },
            lineage={
                "sources": ["Field Survey App", "District Offices", "Agri Portal"],
                "transformations": ["Ingestion", "Validation", "Transformation"],
                "downstream": ["Access & Consumption", "Analytics", "AI Models"],
            },
            thumbnail=f"https://images.unsplash.com/photo-{random.choice(['1500382017468-9049fed747ef','1516251193007-45ef944ab0c6','1518770660439-4636190af475','1451187580459-43490279c0fa'])}?w=600",
            published_at=now_iso() if status == "published" else None,
        )
        datasets.append(ds)
    await db.datasets.insert_many([d.model_dump() for d in datasets])

    # Update department counts
    for dept in departments:
        count = sum(1 for d in datasets if d.department_id == dept.id)
        await db.departments.update_one({"id": dept.id}, {"$set": {"datasets_count": count}})

    # Approvals
    approvals: List[ApprovalRequest] = []
    for ds in [d for d in datasets if d.status in ("submitted", "under_review")]:
        approvals.append(ApprovalRequest(
            dataset_id=ds.id,
            dataset_name=ds.name,
            department_name=ds.department_name,
            submitted_by=ds.owner_name,
            current_stage="nodal_officer",
            status="in_progress",
            steps=[
                ApprovalStep(step="nodal_officer", reviewer="Meera Joshi", status="approved",
                             comment="Metadata looks complete.", completed_at=now_iso()),
                ApprovalStep(step="data_steward", reviewer="Anil Desai", status="pending"),
                ApprovalStep(step="compliance", reviewer="Priya Trivedi", status="pending"),
                ApprovalStep(step="security", reviewer="Vikram Rao", status="pending"),
                ApprovalStep(step="final", reviewer="State Admin", status="pending"),
            ],
        ))
    if approvals:
        await db.approvals.insert_many([a.model_dump() for a in approvals])

    # Access requests
    requester = next(u for u in users if u.role == "researcher")
    access_requests = []
    for ds in datasets[:6]:
        access_requests.append(AccessRequest(
            dataset_id=ds.id,
            dataset_name=ds.name,
            requester_id=requester.id,
            requester_name=requester.full_name,
            organization=requester.organization or "IIT Gandhinagar",
            purpose=f"Academic research on {ds.domain.lower()} trends in Gujarat.",
            status=random.choice(["pending", "approved", "rejected"]),
        ).model_dump())
    await db.access_requests.insert_many(access_requests)

    # Audit logs
    audit_events = []
    actions = ["Submitted", "Approved", "Rejected", "Reviewed", "Updated Metadata", "Downloaded"]
    for i in range(35):
        ds = random.choice(datasets)
        u = random.choice(users)
        audit_events.append(AuditLog(
            user_id=u.id,
            user_name=u.full_name,
            action=random.choice(actions),
            resource_type="dataset",
            resource_id=ds.id,
            resource_name=ds.name,
            ip_address=f"10.0.{random.randint(0,255)}.{random.randint(1,254)}",
            timestamp=(datetime.now(timezone.utc) - timedelta(hours=random.randint(0, 240))).isoformat(),
        ).model_dump())
    await db.audit_logs.insert_many(audit_events)

    # Notifications for admin
    notifs = [
        Notification(user_id=admin.id, title="New dataset submitted",
                     message="Agriculture Production Dataset submitted for approval",
                     category="approval"),
        Notification(user_id=admin.id, title="Compliance review pending",
                     message="Land Records eDhara requires compliance review",
                     category="workflow"),
        Notification(user_id=admin.id, title="Access request",
                     message="IIT Gandhinagar requested access to Soil Health Card Data",
                     category="access"),
    ]
    await db.notifications.insert_many([n.model_dump() for n in notifs])

    return {
        "users": len(users),
        "departments": len(departments),
        "datasets": len(datasets),
        "approvals": len(approvals),
        "access_requests": len(access_requests),
        "audit_logs": len(audit_events),
    }
