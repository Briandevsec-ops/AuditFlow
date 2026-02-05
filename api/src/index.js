import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { analyzeFile } from "./agents/documentAnalyzer.js";
import { checkExtraction } from "./agents/complianceChecker.js";
import { assessRisk } from "./agents/riskAssessor.js";

dotenv.config();

const __dirname = path.resolve();
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "no file" });
  const filePath = req.file.path;
  const id = path.basename(filePath);

  try {
    const extraction = await analyzeFile(filePath);
    const compliance = await checkExtraction(extraction);
    const risk = await assessRisk({ extraction, issues: compliance.issues });

    // simple audit log for demo / governance
    const auditLog = {
      id,
      timestamp: new Date().toISOString(),
      extraction_summary: {
        vendor: extraction?.vendor ?? null,
        invoiceId: extraction?.invoiceId ?? null,
        amount: extraction?.amount ?? null
      },
      compliance,
      risk
    };

    const logDir = path.join(__dirname, "../audit_logs");
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.writeFileSync(path.join(logDir, `${id}.json`), JSON.stringify(auditLog, null, 2));

    return res.json({ id, extraction, compliance, risk });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: String(err) });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
