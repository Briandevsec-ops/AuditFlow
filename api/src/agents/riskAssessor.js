export async function assessRisk({ extraction, issues }) {
  // Simple heuristic scoring for MVP
  const amount = Number(extraction?.amount ?? 0);
  const issueCount = (issues || []).length;

  let score = Math.min(1, (amount / 10000) + issueCount * 0.25);
  if (issueCount === 0) score = Math.min(score, 0.15);

  const level = score >= 0.75 ? "Critical" : score >= 0.4 ? "High" : score >= 0.15 ? "Medium" : "Low";

  const reasons = [];
  if (amount > 2000) reasons.push(`Large value (${amount})`);
  if (issueCount > 0) reasons.push(`${issueCount} compliance issue(s)`);

  return {
    score: Number(score.toFixed(2)),
    level,
    reasons
  };
}
