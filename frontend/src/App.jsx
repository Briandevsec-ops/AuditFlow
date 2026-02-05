import React, { useState } from "react";

export default function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);

  async function upload() {
    if (!file) return;
    setStatus("uploading");
    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/upload", { method: "POST", body: fd });
    const body = await res.json();
    setResult(body);
    setStatus("done");
  }

  return (
    <div style={{ fontFamily: "Inter, Arial, sans-serif", padding: 24 }}>
      <h1>AuditFlow — demo (local)</h1>
      <p>Upload an invoice/PO (mock extraction runs if Azure keys are not set).</p>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        accept=".pdf,.png,.jpg"
      />

      <div style={{ marginTop: 12 }}>
        <button onClick={upload} disabled={!file || status === "uploading"}>
          {status === "uploading" ? "Processing…" : "Upload & analyze"}
        </button>
      </div>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h2>Extraction</h2>
          <pre style={{ background: "#0f1724", color: "#dbeafe", padding: 12 }}>
            {JSON.stringify(result.extraction, null, 2)}
          </pre>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <a href={`/report/${result.id}?format=pdf`} target="_blank" rel="noreferrer"><button>Download PDF</button></a>
            <a href={`/report/${result.id}?format=csv`} target="_blank" rel="noreferrer"><button>Download CSV</button></a>
            <a href={`/report/${result.id}?format=json`} target="_blank" rel="noreferrer"><button>Download JSON</button></a>
          </div>
          <p style={{ color: "#6b7280" }}>
            <small>Notice: mock extraction used when AZURE keys are not configured.</small>
          </p>
        </div>
      )}
    </div>
  );
}
