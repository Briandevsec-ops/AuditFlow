export async function checkExtraction(extraction) {
  // Simple rule set for hackathon MVP. Each rule returns { ok, reason, confidence }
  const issues = [];

  // Rule: invoice present
  if (!extraction?.invoiceId) {
    issues.push({
      rule: "invoice_present",
      ok: false,
      reason: "Missing invoice ID",
      confidence: 0.98
    });
  }

  // Rule: amounts match (sum of line items ~= total)
  const total = Number(extraction?.amount ?? 0);
  const sumLines = (extraction?.lineItems || []).reduce((s, it) => s + (Number(it.unit ?? it.amount ?? 0) * (it.qty || 1)), 0);
  if (total && Math.abs(total - sumLines) / Math.max(1, total) > 0.05) {
    issues.push({
      rule: "amounts_match",
      ok: false,
      reason: `Line-items sum (${sumLines.toFixed(2)}) disagrees with total (${total.toFixed(2)})`,
      confidence: 0.9
    });
  }

  // Rule: approval present (demo: look for field `approved_by`)
  if (!extraction?.approved_by) {
    issues.push({
      rule: "approval_present",
      ok: false,
      reason: "No approval metadata detected",
      confidence: 0.85
    });
  }

  const passed = issues.length === 0;
  return {
    passed,
    issues,
    summary: `${passed ? "compliant" : "exceptions found"}`
  };
}
