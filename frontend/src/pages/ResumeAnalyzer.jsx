import { useEffect, useState } from "react";
import api from "../api/axios";

const ROLES = [
  "Full Stack Developer",
  "SDE-1",
  "Backend Engineer",
  "Frontend Engineer",
  "Data Engineer",
  "DevOps Engineer",
  "Machine Learning Engineer",
  "Data Scientist",
  "QA Engineer",
  "Product Manager",
  "Cybersecurity Analyst",
  "UI/UX Designer"
];

function ResumeAnalyzer() {
  const [inputMode, setInputMode] = useState("file"); // "file" | "text"
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [filePreviewUrl, setFilePreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setFilePreviewUrl("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(file);
    setFilePreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [file]);

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  }

  async function analyze() {
    setError("");
    if (inputMode === "file" && !file) {
      setError("Please select a resume file (.txt, .pdf, .doc) to upload.");
      return;
    }
    if (inputMode === "text" && resumeText.trim().length < 30) {
      setError("Please paste your resume content (at least 30 characters).");
      return;
    }

    setLoading(true);

    try {
      let res;
      if (inputMode === "file") {
        const formData = new FormData();
        formData.append("resume", file);
        formData.append("targetRole", targetRole);
        res = await api.post("/resume/analyze", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else {
        res = await api.post("/resume/analyze", {
          resumeText,
          targetRole
        });
      }
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to analyze resume. Please check file format and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page modern-page resume-page" style={{ maxWidth: 1400, margin: "0 auto", paddingBottom: 32 }}>
      <div style={{ textAlign: "center", margin: "40px 0 32px 0" }}>
        <h1 style={{ fontSize: 32, marginBottom: 8 }}>📄 AI Resume Analyzer</h1>
        <p style={{ color: "var(--ink-soft)", fontSize: 16 }}>
          Upload or paste your resume to get an instant Resume Score, ATS skill match breakdown, and actionable improvement feedback.
        </p>
      </div>

      <div className={`resume-workspace ${result ? "has-result" : "initial"}`}>
      {/* Input Card */}
      <div className="test-card resume-input-panel" style={{ padding: 24, marginBottom: 32 }}>
        <div style={{ display: "flex", gap: 16, marginBottom: 20, borderBottom: "1px solid var(--border-color, #333)", paddingBottom: 16 }}>
          <button
            className={`btn ${inputMode === "file" ? "" : "outline"}`}
            onClick={() => setInputMode("file")}
          >
            📁 Upload Resume File
          </button>
          <button
            className={`btn ${inputMode === "text" ? "" : "outline"}`}
            onClick={() => setInputMode("text")}
          >
            📝 Paste Resume Text
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="field">
            <label style={{ fontWeight: 600, marginBottom: 6 }}>Target Job Role</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              style={{ width: "100%", padding: "10px 14px", fontSize: 14, borderRadius: 6 }}
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          {inputMode === "file" ? (
            <div className="field">
              <label style={{ fontWeight: 600, marginBottom: 6 }}>Select File (.txt, .pdf, .doc)</label>
              <input
                type="file"
                accept=".txt,.pdf,.doc,.docx"
                onChange={handleFileChange}
                style={{ padding: 12, border: "1px dashed var(--border-color, #555)", borderRadius: 6, width: "100%" }}
              />
              {file && (
                <span style={{ fontSize: 13, color: "var(--brand-teal)", marginTop: 6, display: "block" }}>
                  Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </span>
              )}
            </div>
          ) : (
            <div className="field">
              <label style={{ fontWeight: 600, marginBottom: 6 }}>Paste Resume Content</label>
              <textarea
                rows={8}
                placeholder="Paste your full resume text here (Summary, Work Experience, Education, Projects, Technical Skills)..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                style={{ width: "100%", padding: 14, borderRadius: 8, fontSize: 14, fontFamily: "sans-serif" }}
              />
            </div>
          )}

          {error && (
            <div style={{ padding: 12, background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", borderRadius: 6, fontSize: 14 }}>
              {error}
            </div>
          )}

          <button
            className="btn"
            style={{ padding: "12px 24px", fontSize: 16, marginTop: 10, cursor: loading ? "wait" : "pointer" }}
            onClick={analyze}
            disabled={loading}
          >
            {loading ? "Analyzing Resume with AI..." : "🚀 Analyze Resume Now"}
          </button>
        </div>
      </div>

      {/* Results Dashboard */}
      {result && (
        <div className="resume-results" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div className="resume-analysis-column">
          {/* Header Score Meter */}
          <div className="test-card resume-score-card" style={{ padding: 24, textAlign: "center" }}>
            <span style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: 1, color: "var(--ink-soft)" }}>
              Overall Resume Score · {result.targetRole}
            </span>
            <div style={{ fontSize: 56, fontWeight: 800, margin: "12px 0", color: result.overallScore >= 75 ? "#22c55e" : (result.overallScore >= 50 ? "#eab308" : "#ef4444") }}>
              {result.overallScore} <span style={{ fontSize: 24, color: "var(--ink-soft)" }}>/ 100</span>
            </div>
            <p style={{ fontSize: 15, color: "var(--ink-soft)", margin: 0 }}>
              {result.overallScore >= 75 ? "🌟 Excellent! Your resume is strongly aligned with industry standards." : (result.overallScore >= 50 ? "⚠️ Moderate Fit. Follow the actionable recommendations below to boost your ATS match." : "🔴 Needs Improvement. Follow the step-by-step feedback below.")}
            </p>

            {/* Score Meters Breakdown */}
            <div className="resume-breakdown">
              <div className="resume-metric">
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Impact & Metrics</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{result.breakdown.impact}%</div>
              </div>
              <div className="resume-metric">
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Tech Skills</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{result.breakdown.skills}%</div>
              </div>
              <div className="resume-metric">
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Action Verbs</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{result.breakdown.actionVerbs}%</div>
              </div>
              <div className="resume-metric">
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Structure</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{result.breakdown.structure}%</div>
              </div>
              <div className="resume-metric">
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Role Fit</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{result.breakdown.roleMatch}%</div>
              </div>
            </div>
          </div>

          {/* Strengths & Actionable Improvements */}
          <div className="resume-feedback-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Key Strengths */}
            <div className="test-card resume-feedback-card strengths" style={{ padding: 20, borderTop: "4px solid #22c55e" }}>
              <h3 style={{ marginTop: 0, color: "#22c55e", display: "flex", alignItems: "center", gap: 8 }}>
                <span>✓</span> Key Resume Strengths
              </h3>
              <ul style={{ paddingLeft: 18, margin: 0, lineHeight: 1.6, fontSize: 14 }}>
                {result.strengths.map((str, idx) => (
                  <li key={idx} style={{ marginBottom: 8 }}>{str}</li>
                ))}
              </ul>
            </div>

            {/* Actionable Improvements */}
            <div className="test-card resume-feedback-card improvements" style={{ padding: 20, borderTop: "4px solid #eab308" }}>
              <h3 style={{ marginTop: 0, color: "#eab308", display: "flex", alignItems: "center", gap: 8 }}>
                <span>💡</span> Actionable Improvements
              </h3>
              <ul style={{ paddingLeft: 18, margin: 0, lineHeight: 1.6, fontSize: 14 }}>
                {result.improvements.map((imp, idx) => (
                  <li key={idx} style={{ marginBottom: 8 }}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Missing Keywords & Detected Skills */}
          <div className="test-card resume-keywords-card" style={{ padding: 20 }}>
            <h3 style={{ marginTop: 0 }}>🎯 Target Role Keyword Analysis ({result.targetRole})</h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#ef4444", display: "block", marginBottom: 8 }}>
                ⚠️ Missing Recommended Keywords for {result.targetRole}:
              </label>
              <div style={{ display: "flex", wrap: "wrap", gap: 8, flexWrap: "wrap" }}>
                {result.missingKeywords.length > 0 ? (
                  result.missingKeywords.map((kw) => (
                    <span key={kw} style={{ padding: "4px 12px", background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", borderRadius: 16, fontSize: 13, fontWeight: 500 }}>
                      + Add "{kw}"
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: 13, color: "#22c55e" }}>✓ All key role requirements detected in your resume!</span>
                )}
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "var(--brand-teal)", display: "block", marginBottom: 8 }}>
                ✓ Detected Tech Stack & Skills:
              </label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {result.detectedSkills.map((sk) => (
                  <span key={sk} style={{ padding: "4px 12px", background: "rgba(0, 200, 150, 0.15)", color: "var(--brand-teal)", borderRadius: 16, fontSize: 13 }}>
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Section Checklist */}
          <div className="test-card resume-checklist-card" style={{ padding: 20 }}>
            <h3 style={{ marginTop: 0 }}>📋 Resume Section Structure Checklist</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 12 }}>
              {Object.entries(result.sections).map(([sec, isPresent]) => (
                <div key={sec} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                  <span style={{ color: isPresent ? "#22c55e" : "#ef4444", fontWeight: 700 }}>
                    {isPresent ? "✓" : "✗"}
                  </span>
                  <span style={{ textTransform: "capitalize" }}>{sec.replace(/([A-Z])/g, " $1")}</span>
                </div>
              ))}
            </div>
          </div>
          </div>

          <div className="resume-preview-panel">
            <div className="resume-preview-header">
              <div>
                <span className="resume-preview-kicker">Resume Preview</span>
                <h2>{file?.name || "Pasted Resume"}</h2>
              </div>
              <span className="resume-page-count">PAGE 1 / 1</span>
            </div>
            {filePreviewUrl && file?.type === "application/pdf" ? (
              <iframe title="Uploaded resume preview" src={filePreviewUrl} />
            ) : filePreviewUrl && file?.type.startsWith("image/") ? (
              <img src={filePreviewUrl} alt="Uploaded resume preview" />
            ) : resumeText ? (
              <pre>{resumeText}</pre>
            ) : (
              <div className="resume-preview-unavailable">
                <strong>Preview unavailable</strong>
                <span>DOC and DOCX files are analyzed successfully, but cannot be previewed in the browser.</span>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default ResumeAnalyzer;
