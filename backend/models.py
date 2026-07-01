"""Pydantic models for AI Sangrah."""
from __future__ import annotations
from datetime import datetime, timezone
from typing import Any, List, Optional, Dict
from pydantic import BaseModel, Field, ConfigDict
import uuid


def uid() -> str:
    return str(uuid.uuid4())


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------- Users ----------
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    email: str
    password_hash: str
    full_name: str
    role: str  # state_admin, department_admin, data_owner, nodal_officer, data_steward, compliance_officer, security_officer, researcher, academia, startup, industry, citizen
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    organization: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    status: str = "active"
    created_at: str = Field(default_factory=now_iso)


class UserPublic(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    organization: Optional[str] = None
    avatar_url: Optional[str] = None
    status: str = "active"


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    token: str
    user: UserPublic


# ---------- Departments ----------
class Department(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    name: str
    code: str
    description: str = ""
    nodal_officer: Optional[str] = None
    datasets_count: int = 0
    status: str = "active"
    created_at: str = Field(default_factory=now_iso)


# ---------- Datasets ----------
class DatasetSchemaField(BaseModel):
    name: str
    dtype: str
    description: Optional[str] = ""
    nullable: bool = True
    example: Optional[str] = ""
    pii: bool = False


class QualityMetrics(BaseModel):
    overall: float = 0
    completeness: float = 0
    consistency: float = 0
    accuracy: float = 0
    validity: float = 0
    uniqueness: float = 0
    missing_values: int = 0
    duplicate_records: int = 0
    invalid_types: int = 0
    outliers: int = 0


class AiReadiness(BaseModel):
    score: float = 0
    tier: str = "not_ready"  # gold, silver, bronze, not_ready
    metadata_completeness: float = 0
    documentation: float = 0
    schema_score: float = 0
    labels: float = 0
    freshness: float = 0
    bias: float = 0


class Dataset(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    name: str
    slug: Optional[str] = None
    description: str = ""
    business_purpose: str = ""
    department_id: str
    department_name: str
    owner_id: str
    owner_name: str
    domain: str = ""  # Agriculture, Health, Revenue, Education, Transport, Energy, Urban
    sector: Optional[str] = ""
    keywords: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)
    format: str = "CSV"  # CSV, JSON, Excel, Parquet, API
    source_type: str = "upload"  # upload, api, database, sftp, cloud
    access_level: str = "restricted"  # open, restricted, private, confidential
    classification: str = "internal"  # public, internal, confidential, restricted
    license: str = "Government Open License"
    consent_status: str = "obtained"
    status: str = "draft"  # draft, submitted, under_review, approved, published, rejected
    records: int = 0
    file_size_mb: float = 0
    time_period_start: str = ""
    time_period_end: str = ""
    update_frequency: str = "monthly"
    geography: str = "Gujarat"
    version: str = "1.0.0"
    versions_history: List[Dict[str, Any]] = Field(default_factory=list)
    schema_fields: List[DatasetSchemaField] = Field(default_factory=list)
    quality: QualityMetrics = Field(default_factory=QualityMetrics)
    ai_readiness: AiReadiness = Field(default_factory=AiReadiness)
    downloads: int = 0
    views: int = 0
    api_calls: int = 0
    favorites: int = 0
    rating: float = 0
    ratings_count: int = 0
    is_featured: bool = False
    is_gov_priority: bool = False
    pii_detected: List[str] = Field(default_factory=list)
    compliance: Dict[str, str] = Field(default_factory=dict)  # {"dpdp":"compliant","it_act":"compliant"}
    lineage: Dict[str, Any] = Field(default_factory=dict)  # sources, transformations
    thumbnail: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)
    published_at: Optional[str] = None


class DatasetCreate(BaseModel):
    name: str
    description: str = ""
    business_purpose: str = ""
    department_id: str
    domain: str = ""
    keywords: List[str] = []
    format: str = "CSV"
    source_type: str = "upload"
    access_level: str = "restricted"
    classification: str = "internal"


# ---------- Approvals ----------
class ApprovalStep(BaseModel):
    step: str  # nodal_officer, data_steward, compliance, security, final
    reviewer: Optional[str] = None
    status: str = "pending"  # pending, approved, rejected, changes_requested
    comment: Optional[str] = ""
    completed_at: Optional[str] = None


class ApprovalRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    dataset_id: str
    dataset_name: str
    department_name: str
    submitted_by: str
    submitted_at: str = Field(default_factory=now_iso)
    current_stage: str = "nodal_officer"
    status: str = "pending"  # pending, in_progress, approved, rejected
    sla_hours: int = 72
    steps: List[ApprovalStep] = Field(default_factory=list)


class ApprovalDecision(BaseModel):
    decision: str  # approve, reject, request_changes
    comment: str = ""
    assign_to: Optional[str] = None


# ---------- Access Requests ----------
class AccessRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    dataset_id: str
    dataset_name: str
    requester_id: str
    requester_name: str
    organization: str = ""
    purpose: str
    status: str = "pending"  # pending, approved, rejected
    created_at: str = Field(default_factory=now_iso)
    decided_at: Optional[str] = None


# ---------- Audit Logs ----------
class AuditLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    user_id: Optional[str] = None
    user_name: str = "system"
    action: str
    resource_type: str = ""
    resource_id: Optional[str] = None
    resource_name: str = ""
    ip_address: str = ""
    details: Dict[str, Any] = Field(default_factory=dict)
    timestamp: str = Field(default_factory=now_iso)


# ---------- Notifications ----------
class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    user_id: str
    title: str
    message: str
    category: str = "info"  # info, approval, access, dataset, workflow
    read: bool = False
    link: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


# ---------- Copilot ----------
class CopilotMessage(BaseModel):
    role: str
    content: str


class CopilotRequest(BaseModel):
    session_id: str
    message: str
    context: Optional[str] = None


class CopilotSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=uid)
    user_id: str
    title: str = "New chat"
    messages: List[CopilotMessage] = Field(default_factory=list)
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)
