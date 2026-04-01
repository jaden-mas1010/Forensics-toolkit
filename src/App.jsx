import { useState } from "react";
import "./App.css";

export default function App() {
  const [analysis, setAnalysis] = useState(null);
  const [preview, setPreview] = useState(null);

  const badHashes = ["abc123", "malware999"];

  const generateHash = () => {
    return Math.random().toString(36).substring(2, 12);
  };

  const calculateRisk = (issues) => {
    let score = issues.length * 30;
    return Math.min(score, 100);
  };

  const classifyThreat = (issues) => {
    if (issues.some(i => i.includes("Executable"))) return "Malware";
    if (issues.some(i => i.includes("Suspicious"))) return "Phishing";
    if (issues.some(i => i.includes("large"))) return "Data Exfiltration";
    return "Safe";
  };

  const handleFile = (f) => {
    if (!f) return;

    const metadata = {
      name: f.name,
      size: (f.size / 1024).toFixed(2) + " KB",
      type: f.type || "Unknown",
      lastModified: new Date(f.lastModified).toLocaleString(),
    };

    const issues = [];
    const timeline = [];

    timeline.push("📁 File uploaded");

    if (!f.type) {
      issues.push("Unknown file type ⚠️");
    }

    if (f.size > 5 * 1024 * 1024) {
      issues.push("Large file 🚨");
    }

    if (f.name.endsWith(".exe")) {
      issues.push("Executable detected 🚨");
    }

    if (f.name.includes("virus") || f.name.includes("hack")) {
      issues.push("Suspicious filename ⚠️");
    }

    const hash = generateHash();

    // 🔥 Hash check
    if (badHashes.includes(hash)) {
      issues.push("Known malicious hash 🚨");
    }

    const risk = calculateRisk(issues);
    const threatType = classifyThreat(issues);

    timeline.push(" Metadata extracted");
    timeline.push(" Hash generated");
    timeline.push(" Threat classified");

    setAnalysis({
      metadata,
      issues,
      timeline,
      hash,
      threatType,
      risk
    });

    
    if (f.type.startsWith("image")) {
      setPreview(URL.createObjectURL(f));
    } else if (f.type === "text/plain") {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsText(f);
    } else {
      setPreview(null);
    }

    
    if (risk > 70) {
      new Audio("https://www.soundjay.com/button/beep-07.wav").play();
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    handleFile(e.target.files[0]);
  };

  return (
    <div className="container">

      <h1 className="title">🕵️ Digital Forensics Toolkit</h1>

      {/* Upload */}
      <div
        className="uploadBox"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <p>Drag & Drop File Here</p>
        <input type="file" onChange={handleChange} />
      </div>

      {analysis && (
        <>
          {/* ALERT */}
          {analysis.risk > 70 && (
            <div className="alertBox">
              🚨 HIGH THREAT DETECTED
            </div>
          )}

          {/* Metadata */}
          <div className="fileInfo">
            <h3> Metadata</h3>
            <p>{analysis.metadata.name}</p>
            <p>{analysis.metadata.size}</p>
            <p>{analysis.metadata.type}</p>
          </div>

          {/* Hash */}
          <div className="fileInfo">
            <h3> Hash</h3>
            <p>{analysis.hash}</p>
          </div>

          {/* Risk */}
          <div className="fileInfo">
            <h3> Risk Score</h3>
            <p style={{ color: analysis.risk > 70 ? "red" : "yellow" }}>
              {analysis.risk}%
            </p>
          </div>

          {/* Threat */}
          <div className="fileInfo">
            <h3> Threat Type</h3>
            <p>{analysis.threatType}</p>
          </div>

          {/* Issues */}
          <div className="fileInfo">
            <h3> Issues</h3>
            {analysis.issues.length === 0 ? (
              <p>Safe ✅</p>
            ) : (
              analysis.issues.map((i, idx) => (
                <p key={idx} style={{ color: "red" }}>{i}</p>
              ))
            )}
          </div>

          {/* Timeline */}
          <div className="fileInfo">
            <h3>🕒 Timeline</h3>
            {analysis.timeline.map((e, i) => (
              <p key={i}>→ {e}</p>
            ))}
          </div>

          {/* Preview */}
          {preview && (
            <div className="fileInfo">
              <h3>🖼️ Preview</h3>
              {typeof preview === "string" && preview.startsWith("blob") ? (
                <img src={preview} alt="preview" width="200" />
              ) : (
                <pre>{preview}</pre>
              )}
            </div>
          )}
        </>
      )}

    </div>
  );
}