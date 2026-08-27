import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const TOPICS = [
  "DSA",
  "SQL",
  "DBMS",
  "OS",
  "Networks",
  "OOP",
  "System Design",
  "CS Fundamentals"
];

const FALLBACK = {
  solved: 0,
  testsTaken: 0,
  accuracy: 0,
  progress: Object.fromEntries(TOPICS.map((topic) => [topic, 0])),
  recent: []
};

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    api.get("/users/me/stats")
      .then((res) => setStats({
        ...FALLBACK,
        ...res.data,
        progress: TOPICS.reduce((progress, topic) => {
          progress[topic] = res.data.progress?.[topic] || 0;
          return progress;
        }, {})
      }))
      .catch(() => setStats(FALLBACK))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page modern-page dashboard-page">
      <div className="greeting">
        <div>
          <p className="dashboard-kicker">Your interview workspace</p>
          <h1>Hello, {user?.name || "there"}! <span aria-hidden="true">👋</span></h1>
          <p className="dashboard-subtitle">Let's crack your next interview.</p>
        </div>
        <div className="streak-card"><span aria-hidden="true">🔥</span><strong>{stats.solved + stats.testsTaken}</strong><small>Practice streak</small></div>
      </div>

      <div className="dashboard-overview">
        <section className="overview-card progress-overview">
          <div className="card-heading"><h2>Overall Progress</h2><span>All time</span></div>
          <div className="progress-summary">
            <div className="progress-ring" style={{ "--progress": `${stats.accuracy}%` }}>
              <strong>{stats.accuracy}%</strong><span>Completed</span>
            </div>
            <div className="summary-stats">
              <div><span>Questions Solved</span><strong>{stats.solved}</strong></div>
              <div><span>Tests Taken</span><strong>{stats.testsTaken}</strong></div>
              <div><span>Accuracy</span><strong>{stats.accuracy}%</strong></div>
            </div>
          </div>
        </section>
        <section className="overview-card skills-overview">
          <div className="card-heading"><h2>Skills Overview</h2><Link to="/questions">View practice</Link></div>
          <div className="skill-list">
            {Object.entries(stats.progress).slice(0, 5).map(([topic, pct], index) => (
              <div className="skill-item" key={topic}>
                <div><span className={`skill-dot skill-dot-${index}`} /><span>{topic}</span><strong>{pct}%</strong></div>
                <div className="skill-track"><span style={{ width: `${pct}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="section-title dashboard-section-title"><span>Your next up</span><Link to="/questions">View all</Link></div>
      <div className="next-up-grid">
        <Link to="/questions?topic=DSA" className="next-card next-card-purple"><span className="next-icon">⌘</span><div><h3>DSA Practice</h3><p>Arrays, trees and algorithms</p></div><span className="next-arrow">→</span></Link>
        <Link to="/questions?topic=System%20Design" className="next-card next-card-violet"><span className="next-icon">▤</span><div><h3>System Design</h3><p>Build scalable systems</p></div><span className="next-arrow">→</span></Link>
        <Link to="/tests" className="next-card next-card-coral"><span className="next-icon">?</span><div><h3>Mock Test</h3><p>Put your skills to work</p></div><span className="next-arrow">→</span></Link>
      </div>

      <div className="section-title dashboard-section-title"><span>Topic progress</span><span className="section-caption">Keep building your momentum</span></div>
      {Object.entries(stats.progress).map(([topic, pct]) => (
        <div className="progress-row" key={topic}>
          <div className="top">
            <span>{topic}</span>
            <span className="mono">{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      ))}

      <div className="section-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Recent Submissions</span>
        <span style={{ fontSize: 13, color: "var(--ink-soft)", fontWeight: 400 }}>Click any item to view submitted code</span>
      </div>

      <div className="activity-list">
        {stats.recent.length === 0 && !loading && (
          <p style={{ color: "var(--ink-soft)" }}>No attempts yet — solve your first question to see it here.</p>
        )}
        {stats.recent.map((item, i) => (
          <div
            key={i}
            className={`activity-item ${item.correct ? "correct" : "wrong"}`}
            style={{ cursor: "pointer", transition: "transform 0.15s ease", display: "flex", justifyContent: "space-between", alignItems: "center" }}
            onClick={() => setSelectedSubmission(item)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mark">{item.correct ? "✓" : "✗"}</span>
              <span style={{ fontWeight: 600 }}>{item.title}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "var(--ink-soft)" }}>
              <span style={{ padding: "2px 8px", background: "var(--card-bg, #eee)", borderRadius: 4, fontSize: 12, textTransform: "uppercase" }}>
                {item.language || "js"}
              </span>
              <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}</span>
              <span style={{ color: "var(--brand-teal)", fontWeight: 500 }}>View Code &rarr;</span>
            </div>
          </div>
        ))}
      </div>

      {/* Submission Code Modal */}
      {selectedSubmission && (
        <div className="modal-backdrop" onClick={() => setSelectedSubmission(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640, width: "90%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px solid var(--border-color, #333)", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0 }}>{selectedSubmission.title}</h3>
                <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>Submitted code details</span>
              </div>
              <button className="btn outline small" onClick={() => setSelectedSubmission(null)}>✕ Close</button>
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
              <span style={{
                padding: "4px 12px",
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 600,
                background: selectedSubmission.correct ? "#22c55e" : "#ef4444",
                color: "#fff"
              }}>
                {selectedSubmission.correct ? "✓ Solution Accepted" : "✗ Submission Failed"}
              </span>
              <span style={{ padding: "4px 10px", background: "#313244", color: "#cdd6f4", borderRadius: 6, fontSize: 12, textTransform: "uppercase" }}>
                {selectedSubmission.language || "javascript"}
              </span>
              {selectedSubmission.createdAt && (
                <span style={{ fontSize: 12, color: "var(--ink-soft)", marginLeft: "auto" }}>
                  {new Date(selectedSubmission.createdAt).toLocaleString()}
                </span>
              )}
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Submitted Code:</div>
              <pre style={{
                background: "#1e1e2e",
                color: "#cdd6f4",
                padding: 16,
                borderRadius: 8,
                maxHeight: 320,
                overflow: "auto",
                fontFamily: "monospace",
                fontSize: 13,
                lineHeight: 1.5
              }}>
                {selectedSubmission.code || "// No code content saved for this submission."}
              </pre>
            </div>

            {selectedSubmission.questionId && (
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                <Link
                  to={`/problem/${selectedSubmission.questionId}`}
                  className="btn small"
                  onClick={() => setSelectedSubmission(null)}
                >
                  Open Problem in Editor &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
