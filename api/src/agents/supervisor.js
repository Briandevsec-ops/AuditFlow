import path from "path";
import fs from "fs";
import { analyzeFile } from "./documentAnalyzer.js";
import { checkExtraction } from "./complianceChecker.js";
import { assessRisk } from "./riskAssessor.js";

export async function processDocument(filePath, id) {
  const extraction = await analyzeFile(filePath);
  const compliance = await checkExtraction(extraction);
  const risk = await assessRisk({ extraction, issues: compliance.issues });

  const auditLog = {
    id,
    timestamp: new Date().toISOString(),
    extraction_summary: {
      vendor: extraction?.vendor ?? null,
      invoiceId: extraction?.invoiceId ?? null,
      amount: extraction?.amount ?? null
    },
    extraction,
    compliance,
    risk
  };

  const __dirname = path.resolve();
  const logDir = path.join(__dirname, "../audit_logs");
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
  fs.writeFileSync(path.join(logDir, `${id}.json`), JSON.stringify(auditLog, null, 2));

  return auditLog;
}
