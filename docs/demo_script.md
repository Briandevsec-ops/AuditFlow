AuditFlow — Demo script & runbook

90‑second demo (concise)
- 0:00–0:10: Problem + one-line ROI
- 0:10–0:30: Live: Drag & drop 20 invoices → show processing stream
- 0:30–0:55: Click a flagged item → show AI reasoning + evidence + override
- 0:55–1:10: Show dashboard: compliant %, high-risk items, projected savings
- 1:10–1:30: Technical callouts (Foundry, RAG, audit trail) + CTA

Runbook — local demo (mock mode)
1. Open PowerShell
2. cd C:\Users\Lenovo\Desktop\Mic-F\api
3. copy .env.example .env
4. npm ci
5. npm run dev
6. In another shell: cd C:\Users\Lenovo\Desktop\Mic-F\frontend
7. npm ci && npm run dev
8. Open http://localhost:5173 and upload sample PDFs from `samples/`
9. After processing, download a report for any document via: `GET http://localhost:4000/report/<id>?format=pdf` (or `csv` / `json`) and confirm audit log presence with `GET http://localhost:4000/audit-logs`

Runbook — with Azure Form Recognizer
- Set `AZURE_FORM_RECOGNIZER_ENDPOINT` and `AZURE_FORM_RECOGNIZER_API_KEY` in `api/.env` then restart the API.

Demo checkpoints (pass/fail)
- Upload 20 docs: UI shows processing for each doc ✅
- At least 3 exceptions are flagged with evidence ✅
- Can override an AI decision and see audit log entry ✅
- Can export a PDF/CSV report from the UI ✅
