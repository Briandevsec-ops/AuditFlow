import PDFDocument from "pdfkit";

export function generateCSV(auditLog) {
  const rows = [];
  rows.push(["field", "value"]);
  rows.push(["id", auditLog.id]);
  rows.push(["timestamp", auditLog.timestamp]);
  rows.push(["vendor", auditLog.extraction_summary.vendor]);
  rows.push(["invoiceId", auditLog.extraction_summary.invoiceId]);
  rows.push(["amount", auditLog.extraction_summary.amount]);
  rows.push(["risk_level", auditLog.risk.level]);
  rows.push(["risk_score", auditLog.risk.score]);
  rows.push(["issues_count", (auditLog.compliance.issues || []).length]);

  // line items (if present)
  const lineItems = auditLog.extraction?.lineItems || [];
  if (lineItems.length) {
    rows.push(["line_items", ""]);
    rows.push(["desc", "qty", "unit"]);
    for (const it of lineItems) rows.push([it.desc ?? "", it.qty ?? "", it.unit ?? it.amount ?? ""]);
  }

  return rows.map(r => r.map(String).map(s => `"${s.replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function generatePDFBuffer(auditLog) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 40 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).text("AuditFlow — Audit Report", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text(`ID: ${auditLog.id}`);
    doc.text(`Timestamp: ${auditLog.timestamp}`);
    doc.moveDown();

    doc.fontSize(14).text("Summary");
    doc.fontSize(12).text(`Vendor: ${auditLog.extraction_summary.vendor || "-"}`);
    doc.text(`Invoice: ${auditLog.extraction_summary.invoiceId || "-"}`);
    doc.text(`Amount: ${auditLog.extraction_summary.amount ?? "-"}`);
    doc.text(`Risk: ${auditLog.risk.level} (${auditLog.risk.score})`);
    doc.moveDown();

    doc.fontSize(14).text("Issues");
    if ((auditLog.compliance.issues || []).length === 0) {
      doc.fontSize(12).text("No issues detected.");
    } else {
      for (const it of auditLog.compliance.issues) {
        doc.fontSize(12).text(`- ${it.rule}: ${it.reason} (conf ${it.confidence})`);
      }
    }
    doc.moveDown();

    doc.fontSize(14).text("Extraction (raw)");
    doc.fontSize(10).text(JSON.stringify(auditLog.extraction, null, 2));

    doc.end();
  });
}
