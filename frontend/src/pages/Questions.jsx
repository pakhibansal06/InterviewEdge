import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";

function cleanQuestionTitle(title) {
  return title.replace(/\s*\(Variant\s+\d+\)/gi, "").trim();
}

function Questions() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const topic = searchParams.get("topic") || "All";
  const difficulty = searchParams.get("difficulty") || "All";
  const search = searchParams.get("search") || "";

  useEffect(() => {
    setLoading(true);
    setError(null);
    api.get("/questions", { params: { topic, difficulty, search } })
      .then((res) => setQuestions(res.data))
      .catch((err) => {
        setQuestions([]);
        setError("Could not connect to backend server. Please ensure backend server is running.");
      })
      .finally(() => setLoading(false));
  }, [topic, difficulty, search]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value && value !== "All") next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <div className="page modern-page questions-modern-page">
      <h1 style={{ marginTop: 40 }}>Practice</h1>
      <p style={{ color: "var(--ink-soft)" }}>Filter by topic and difficulty, or search by name.</p>

      <div className="filter-bar">
        <div className="field">
          <label>Topic / Subject</label>
          <select value={topic} onChange={(e) => updateParam("topic", e.target.value)}>
            <option value="All">All Subjects</option>
            <option value="DSA">DSA</option>
            <option value="SQL">SQL</option>
            <option value="DBMS">DBMS</option>
            <option value="OS">OS</option>
            <option value="Networks">Networks</option>
            <option value="OOP">OOP</option>
            <option value="System Design">System Design</option>
            <option value="DSA Theory">DSA Theory</option>
            <option value="CS Fundamentals">CS Fundamentals (All)</option>
          </select>
        </div>
        <div className="field">
          <label>Difficulty</label>
          <select value={difficulty} onChange={(e) => updateParam("difficulty", e.target.value)}>
            <option>All</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>
        <div className="field">
          <label>Search</label>
          <input
            type="text"
            placeholder="e.g. Two Sum"
            value={search}
            onChange={(e) => updateParam("search", e.target.value)}
          />
        </div>
      </div>

      {loading && <p>Loading questions...</p>}
      {error && <p style={{ color: "var(--danger, #ef4444)" }}>{error}</p>}
      {!loading && !error && questions.length === 0 && (
        <p style={{ color: "var(--ink-soft)" }}>No questions found. Try clearing filters, or ask an admin to add some.</p>
      )}

      <div className="question-list">
        {questions.map((q, index) => (
          <div className="question-card" key={q._id}>
            <span className="question-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="question-card-content">
              <div className="meta">
                <span>{q.topic}</span>
                <span>{q.category}</span>
              </div>
              <h3>{cleanQuestionTitle(q.title)}</h3>
              <span className={`difficulty ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
            </div>
            <Link to={`/problem/${q._id}`} className="btn small question-action">Open challenge <span>→</span></Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Questions;
