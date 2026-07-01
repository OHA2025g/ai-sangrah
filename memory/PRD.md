# AI Sangrah — Gujarat State AI Dataset Repository

## Problem Statement
Build a state-wide, AI-ready Dataset Repository & Data Governance Platform for the Government of Gujarat — comparable to Azure Purview / AWS DataZone / Databricks Unity Catalog — with 36 screens across discovery, governance, publishing, consumption, analytics, administration and AI Copilot.

## Architecture (as delivered)
- **Frontend:** React (JSX) + React Router + TanStack Query + Tailwind + shadcn/ui + Recharts + Framer Motion
- **Backend:** FastAPI + Motor (MongoDB async) + JWT + bcrypt
- **AI:** Mistral AI (mistral-large-latest) via REST for AI Copilot
- **Auth:** JWT tokens, bcrypt password hashing, 11 pre-seeded users across all roles

## User Personas
State Admin, Department Admin, Data Owner, Nodal Officer, Data Steward, Compliance Officer, Security Officer, Researcher/Academia, Startup, Industry, Citizen (12 role types).

## Core Requirements (static)
1. Dataset discovery (marketplace, advanced/semantic search, comparison)
2. Dataset lifecycle (8-step onboarding wizard, 5-stage approval workflow)
3. Governance (metadata repository, data lineage, compliance, audit logs)
4. Consumption (my datasets, downloads, API explorer, access requests)
5. Analytics (executive, department, usage, AI readiness dashboards)
6. Administration (users, departments, master data, platform settings)
7. AI Copilot (Mistral-powered chat)

## Delivered (2026-02)
- All 36 screens with basic depth, wired to real backend
- 22 seed datasets across 10 departments (Agriculture, Health, Revenue, Education, Transport, Urban, Energy, Water, Industries, Tribal)
- Full metadata model: quality, AI readiness, lineage, PII, compliance
- Live Mistral AI Copilot with drawer + full page + contextual dataset chat
- JWT auth with 11 demo users (password `sangrah@123`)
- Screens implemented:
  - 1 Login (SSO/OTP tabs stubbed) · 2 Role Selection · 3 Executive Dashboard
  - 4 Marketplace · 5 Advanced Search · 6 Search Results (grid/list/table/map)
  - 7 Dataset Details (11 tabs) · 8 Comparison
  - 9-15 Onboarding Wizard (single page, 8 steps)
  - 16-19 Approval Workflow (Inbox + Review with tabs + timeline + decision)
  - 20-23 Governance (metadata / lineage / compliance / audit)
  - 24-27 Consumption (my datasets / downloads / API explorer / access)
  - 28-31 Analytics (executive / department / usage / AI readiness)
  - 32-35 Admin (users / departments / master data / settings)
  - 36 Logout · AI Copilot (dedicated page + drawer everywhere)

## P1 Backlog
- Real semantic/vector search (OpenSearch + Qdrant)
- SSO integration (Keycloak / DigiLocker)
- Object storage upload (MinIO / S3) for real dataset files
- Notifications channels (email/SMS) beyond in-app
- Gujarati/Hindi language pack
- Actual PII detection engine on uploaded files

## P2 Backlog
- Prometheus/Grafana observability
- Docker Compose deployment
- CI/CD pipeline
- Accessibility WCAG 2.1 AA audit

## Test Credentials
See `/app/memory/test_credentials.md`
