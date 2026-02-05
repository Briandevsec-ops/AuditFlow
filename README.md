# AuditFlow (hackathon MVP)

AuditFlow — a Microsoft Foundry + Azure demo MVP that automates document intake, extraction, compliance checks and risk scoring for financial audits.

Quick start (local dev)

1. Backend
   - cd api
   - copy `.env.example` to `.env` and set AZURE_* keys (optional; mock runs without them)
   - npm install
   - npm run dev

2. Frontend
   - cd frontend
   - npm install
   - npm run dev

What I scaffolded
- `api/` — Node Express backend + Document Analyzer (Azure Form Recognizer integration + mock fallback)
- `frontend/` — React + Vite minimal UI for uploads & review
- `infra/` — Bicep skeleton for Azure resources

Exports: download a per-document report (JSON/CSV/PDF) at `GET /report/:id?format=pdf|csv|json` and list available logs via `GET /audit-logs`. (CSV/PDF generated locally for demo.)
- `foundry/` — Foundry project stub (prompt flows + model pointers)
- CI stub: `/.github/workflows/ci.yml`

Next steps
- Run the environment check (node/.NET/az/foundry)
- Configure Azure keys to enable real Document Intelligence
- Optionally: connect to Microsoft Foundry and deploy
