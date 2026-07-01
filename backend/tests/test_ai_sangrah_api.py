"""AI Sangrah backend API tests - covers auth, datasets, departments, stats,
approvals, access-requests, audit-logs, copilot endpoints."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://gujrat-datasets.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@sangrah.gov.in"
OWNER_EMAIL = "data.owner@sangrah.gov.in"
NODAL_EMAIL = "nodal@sangrah.gov.in"
RESEARCHER_EMAIL = "researcher@iitgn.ac.in"
PASSWORD = "sangrah@123"


# --- Fixtures ---
@pytest.fixture(scope="session")
def s():
    ses = requests.Session()
    ses.headers.update({"Content-Type": "application/json"})
    return ses


def _login(s, email, password=PASSWORD):
    r = s.post(f"{API}/auth/login", json={"email": email, "password": password}, timeout=20)
    return r


@pytest.fixture(scope="session")
def admin_token(s):
    r = _login(s, ADMIN_EMAIL)
    assert r.status_code == 200, r.text
    return r.json()["access_token"] if "access_token" in r.json() else r.json().get("token")


@pytest.fixture(scope="session")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


@pytest.fixture(scope="session")
def researcher_token(s):
    r = _login(s, RESEARCHER_EMAIL)
    assert r.status_code == 200, r.text
    return r.json().get("access_token") or r.json().get("token")


@pytest.fixture(scope="session")
def researcher_headers(researcher_token):
    return {"Authorization": f"Bearer {researcher_token}", "Content-Type": "application/json"}


# --- Auth tests ---
class TestAuth:
    def test_login_success(self, s):
        r = _login(s, ADMIN_EMAIL)
        assert r.status_code == 200, r.text
        data = r.json()
        token = data.get("access_token") or data.get("token")
        assert token and isinstance(token, str)
        assert "user" in data
        assert data["user"]["email"] == ADMIN_EMAIL

    def test_login_wrong_password(self, s):
        r = _login(s, ADMIN_EMAIL, "wrong")
        assert r.status_code == 401

    def test_auth_me(self, s, admin_headers):
        r = s.get(f"{API}/auth/me", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text
        assert r.json()["email"] == ADMIN_EMAIL

    def test_auth_me_no_token(self, s):
        r = requests.get(f"{API}/auth/me", timeout=20)
        assert r.status_code in (401, 403)


# --- Departments ---
class TestDepartments:
    def test_list_departments(self, s):
        r = s.get(f"{API}/departments", timeout=20)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 10
        names = [d.get("name") for d in data]
        assert any("Agriculture" in n for n in names if n)
        assert any("Health" in n for n in names if n)


# --- Datasets ---
class TestDatasets:
    def test_list_datasets(self, s):
        r = s.get(f"{API}/datasets", timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "items" in data and "total" in data
        assert isinstance(data["items"], list)
        assert data["total"] >= 1

    def test_marketplace(self, s):
        r = s.get(f"{API}/datasets/marketplace", timeout=20)
        assert r.status_code == 200, r.text
        d = r.json()
        for key in ["featured", "popular", "recent", "ai_ready"]:
            assert key in d, f"missing {key}"
            assert isinstance(d[key], list)

    def test_dataset_detail_and_preview(self, s):
        r = s.get(f"{API}/datasets", timeout=20)
        items = r.json()["items"]
        assert items, "no datasets seeded"
        ds_id = items[0]["id"]
        r = s.get(f"{API}/datasets/{ds_id}", timeout=20)
        assert r.status_code == 200, r.text
        d = r.json()
        for key in ["schema_fields", "quality", "ai_readiness"]:
            assert key in d
        r2 = s.get(f"{API}/datasets/{ds_id}/preview", timeout=20)
        assert r2.status_code == 200, r2.text
        prev = r2.json()
        assert "rows" in prev
        assert isinstance(prev["rows"], list)


# --- Stats ---
class TestStats:
    def test_executive(self, s, admin_headers):
        r = s.get(f"{API}/stats/executive", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text
        d = r.json()
        for k in ["kpis", "by_domain", "by_status", "by_department", "monthly_trend"]:
            assert k in d, f"missing {k}"

    def test_ai_readiness(self, s, admin_headers):
        r = s.get(f"{API}/stats/ai-readiness", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text
        d = r.json()
        for k in ["tiers", "top", "low"]:
            assert k in d

    def test_department_stats(self, s, admin_headers):
        deps = s.get(f"{API}/departments", timeout=20).json()
        dep_id = deps[0]["id"]
        r = s.get(f"{API}/stats/department/{dep_id}", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text


# --- Approvals ---
class TestApprovals:
    def test_inbox(self, s, admin_headers):
        r = s.get(f"{API}/approvals/inbox", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert isinstance(data, list)

    def test_detail_and_decision(self, s, admin_headers):
        r = s.get(f"{API}/approvals/inbox", headers=admin_headers, timeout=20)
        items = r.json()
        if not items:
            pytest.skip("No approvals in inbox for this role")
        aid = items[0]["id"]
        r2 = s.get(f"{API}/approvals/{aid}", headers=admin_headers, timeout=20)
        assert r2.status_code == 200, r2.text
        d = r2.json()
        assert "dataset" in d or "approval" in d or "id" in d
        # attempt decision
        r3 = s.post(f"{API}/approvals/{aid}/decision", headers=admin_headers,
                    json={"decision": "approve", "comment": "ok - automated test"}, timeout=20)
        assert r3.status_code in (200, 201, 202), r3.text


# --- Access requests ---
class TestAccessRequests:
    def test_list(self, s, admin_headers):
        r = s.get(f"{API}/access-requests", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text
        assert isinstance(r.json(), list)

    def test_create_and_update(self, s, admin_headers, researcher_headers):
        # get a dataset id
        ds = s.get(f"{API}/datasets", timeout=20).json()["items"][0]
        payload = {"dataset_id": ds["id"], "purpose": f"TEST_ purpose {uuid.uuid4().hex[:6]}"}
        r = s.post(f"{API}/access-requests", headers=researcher_headers, json=payload, timeout=20)
        assert r.status_code in (200, 201), r.text
        created = r.json()
        req_id = created.get("id")
        assert req_id
        # patch as admin
        r2 = s.patch(f"{API}/access-requests/{req_id}", headers=admin_headers,
                     json={"status": "approved"}, timeout=20)
        assert r2.status_code in (200, 202), r2.text


# --- Audit logs ---
class TestAudit:
    def test_audit_logs(self, s, admin_headers):
        r = s.get(f"{API}/audit-logs", headers=admin_headers, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        # allow list or object with items
        if isinstance(data, dict):
            assert "items" in data or "logs" in data
        else:
            assert isinstance(data, list)


# --- Copilot (Mistral) ---
class TestCopilot:
    def test_chat(self, s, admin_headers):
        payload = {"session_id": f"test-{uuid.uuid4().hex[:8]}", "message": "What is DPDP Act?"}
        r = s.post(f"{API}/copilot/chat", headers=admin_headers, json=payload, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        reply = d.get("reply") or d.get("message") or d.get("content")
        assert reply and len(reply) > 5, f"Empty reply: {d}"

    def test_generate_metadata(self, s, admin_headers):
        payload = {"title": "Crop Yield 2024", "description": "District-level agri yield data for Gujarat"}
        r = s.post(f"{API}/copilot/generate-metadata", headers=admin_headers, json=payload, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        # accept broad response shapes
        assert d and (isinstance(d, dict) or isinstance(d, list))
