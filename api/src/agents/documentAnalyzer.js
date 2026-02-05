import fs from "fs";
import { DocumentAnalysisClient, AzureKeyCredential } from "@azure/ai-form-recognizer";

const endpoint = process.env.AZURE_FORM_RECOGNIZER_ENDPOINT;
const apiKey = process.env.AZURE_FORM_RECOGNIZER_API_KEY;

async function analyzeWithAzure(filePath) {
  const client = new DocumentAnalysisClient(endpoint, new AzureKeyCredential(apiKey));
  const stream = fs.createReadStream(filePath);
  const poller = await client.beginAnalyzeDocument("prebuilt-invoice", stream);
  const result = await poller.pollUntilDone();

  if (!result || !result.documents || result.documents.length === 0) return null;
  const doc = result.documents[0];

  // pick common invoice fields with safe access
  return {
    vendor: doc.fields?.VendorName?.value || null,
    invoiceId: doc.fields?.InvoiceId?.value || null,
    amount: doc.fields?.InvoiceTotal?.value || null,
    date: doc.fields?.InvoiceDate?.value || null,
    lineItems: doc.fields?.Items?.value || []
  };
}

// Mock extractor for offline demo / hackathon (small dataset)
function mockExtract(filePath) {
  const samples = JSON.parse(fs.readFileSync(new URL("../../samples/sample_invoices.json", import.meta.url)));
  const pick = samples[Math.floor(Math.random() * samples.length)];
  return { ...pick, _mock: true };
}

export async function analyzeFile(filePath) {
  // If Azure keys present, call live service; otherwise return a mocked extraction
  if (endpoint && apiKey) {
    try {
      return await analyzeWithAzure(filePath);
    } catch (err) {
      console.warn("Azure extraction failed, falling back to mock:", err.message);
      return mockExtract(filePath);
    }
  }

  return mockExtract(filePath);
}
