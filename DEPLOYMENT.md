AuditFlow — Deployment & Foundry runbook

Prerequisites
- Azure subscription with permission to create resources
- Foundry access (Microsoft Foundry / Azure AI Studio) and API key
- CLI tools: Azure CLI (`az`), Foundry CLI (`foundry`), GitHub CLI (`gh`) — optional
- GitHub repo + Actions (we created workflow stubs)

Provisioning (quick)
1. Create resource group:
   az group create -n auditflow-rg -l eastus

2. Create Storage account (for blobs):
   az storage account create -n <uniqueName> -g auditflow-rg -l eastus --sku Standard_LRS --kind StorageV2

3. Provision Cognitive / Form Recognizer (Cognitive Services):
   az cognitiveservices account create -g auditflow-rg -n auditflow-cog -l eastus --kind FormRecognizer --sku S0 --yes

4. (Optional) Create Azure AI / Foundry resources via the Foundry console

Environment variables / secrets (GitHub Actions)
- AZURE_CLIENT_ID, AZURE_TENANT_ID, AZURE_CLIENT_SECRET
- FOUNDRY_API_KEY
- AZURE_FORM_RECOGNIZER_ENDPOINT, AZURE_FORM_RECOGNIZER_API_KEY
- Add these in your GitHub repo: Settings → Secrets → Actions

Deploying to Foundry (CI)
- Ensure `foundry` CLI is authenticated (foundry login --api-key $FOUNDRY_API_KEY)
- Trigger the GitHub Action `Deploy → Foundry` from the Actions tab or run locally:
  foundry deploy --project ./foundry --env production --yes

Verification
- Check AI Search index health in Foundry
- Run the `demo-pipeline` in Foundry with sample documents
- Verify audit logs are written to storage / Cosmos DB

Rollback & cleanup
- Use `az group delete -n auditflow-rg --yes --no-wait` to remove resources

Notes
- For hackathon, use the mock extractor locally and a small Foundry deployment for the demo to reduce provisioning time.
