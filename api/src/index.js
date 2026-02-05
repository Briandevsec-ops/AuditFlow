import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { analyzeFile } from "./agents/documentAnalyzer.js";
import { checkExtraction } from "./agents/complianceChecker.js";
import { assessRisk } from "./agents/riskAssessor.js";
import { processDocument } from "./agents/supervisor.js";
import { generateCSV, generatePDFBuffer } from "../src/reportGenerator.js";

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
    const auditLog = await processDocument(filePath, id);
    return res.json({ id: auditLog.id, extraction: auditLog.extraction, compliance: auditLog.compliance, risk: auditLog.risk });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: String(err) });
  }
});

// List available audit logs (summary)
app.get("/audit-logs", (_req, res) => {
  try {
    const logDir = path.join(__dirname, "../audit_logs");
    if (!fs.existsSync(logDir)) return res.json([]);
    const files = fs.readdirSync(logDir).filter(f => f.endsWith('.json'));
    const summaries = files.map(f => {
      const j = JSON.parse(fs.readFileSync(path.join(logDir, f)));
      return { id: j.id, timestamp: j.timestamp, vendor: j.extraction_summary.vendor, amount: j.extraction_summary.amount, risk: j.risk };
    });
    return res.json(summaries);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: String(err) });
  }
});

// Download a report (json, csv, pdf)
app.get("/report/:id", async (req, res) => {
  const id = req.params.id;
  const fmt = (req.query.format || 'json').toString().toLowerCase();
  try {
    const logDir = path.join(__dirname, "../audit_logs");
    const p = path.join(logDir, `${id}.json`);
    if (!fs.existsSync(p)) return res.status(404).json({ error: 'not found' });
    const auditLog = JSON.parse(fs.readFileSync(p));

    if (fmt === 'csv') {
      const csv = generateCSV(auditLog);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${id}.csv"`);
      return res.send(csv);
    }

    if (fmt === 'pdf') {
      const buf = await generatePDFBuffer(auditLog);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${id}.pdf"`);
      return res.send(buf);
    }

    return res.json(auditLog);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: String(err) });
  }
});

// keep index.js lightweight for starting the server
import app from "./app.js";

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
