import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import api from "../api/axios";

const LANGUAGES = ["cpp", "javascript", "python"];

function cleanQuestionTitle(title) {
  return title.replace(/\s*\(Variant\s+\d+\)/gi, "").trim();
}

/* ── Tiny inline-markdown renderer ─────────────────────── */
function renderMarkdown(text) {
  if (!text) return null;
  const parts = [];
  const regex = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`(.+?)`)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={key++}>{text.slice(lastIndex, match.index)}</span>);
    }
    if (match[1]) {
      parts.push(<strong key={key++}>{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<em key={key++}>{match[4]}</em>);
    } else if (match[5]) {
      parts.push(<code key={key++} className="inline-code">{match[6]}</code>);
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
  }
  return parts;
}

/* ── Parse examples into structured blocks ─────────────── */
function parseExamples(exampleStr) {
  if (!exampleStr) return [];
  const blocks = exampleStr.split(/\n\s*\n/).filter(Boolean);
  const examples = [];
  let current = null;

  for (const block of blocks) {
    const lines = block.split("\n");
    for (const rawLine of lines) {
      const line = rawLine.replace(/\*\*/g, "").trim();
      if (!line) continue;

      if (/^input:\s*/i.test(line)) {
        if (current) examples.push(current);
        current = { input: line.replace(/^input:\s*/i, "").trim(), output: "", explanation: "" };
      } else if (/^output:\s*/i.test(line)) {
        if (current) current.output = line.replace(/^output:\s*/i, "").trim();
      } else if (/^explanation:\s*/i.test(line)) {
        if (current) current.explanation = line.replace(/^explanation:\s*/i, "").trim();
      } else {
        if (current && current.explanation) {
          current.explanation += " " + line;
        }
      }
    }
  }
  if (current) examples.push(current);
  return examples;
}

function Problem() {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [sql, setSql] = useState("SELECT ");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [customInput, setCustomInput] = useState("");
  const [showCustomBox, setShowCustomBox] = useState(false);

  const [judgeResult, setJudgeResult] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  // Subjective practice states
  const [showAnswer, setShowAnswer] = useState(false);
  const [subjectiveNote, setSubjectiveNote] = useState("");
  const [submittedFeedback, setSubmittedFeedback] = useState(false);

  useEffect(() => {
    api.get(`/questions/${id}`).then((res) => {
      setQuestion(res.data);
      if (res.data.topic === "SQL") {
        setSql("SELECT * FROM Products;");
      } else {
        const lang = language === "javascript" || language === "js" ? "javascript" : language;
        setCode(res.data.starterCode?.[lang] || res.data.starterCode?.javascript || "");
      }
      if (res.data.example) {
        const lines = res.data.example.split("\n");
        const inputLine = lines.find(l => l.replace(/\*\*/g, "").trim().toLowerCase().startsWith("input:"));
        if (inputLine) {
          setCustomInput(inputLine.replace(/\*\*/g, "").replace(/^input:\s*/i, "").trim());
        }
      }
    }).catch(() => setQuestion(null));
  }, [id]);

  useEffect(() => {
    if (question && question.starterCode) {
      setCode(question.starterCode[language] || "");
    }
  }, [language, question]);

  if (!question) {
    return <div className="page modern-page"><p style={{ marginTop: 40 }}>Loading question...</p></div>;
  }

  const isSql = question.topic === "SQL";
  const isSubjective = !!question.answer;
  const parsedExamples = parseExamples(question.example);

  async function handleRun() {
    setRunning(true);
    setJudgeResult({ status: "Running", message: "Executing code..." });
    try {
      const { data } = await api.post(`/questions/${id}/run`, {
        code: isSql ? sql : code,
        language: isSql ? "sql" : language,
        customInput: showCustomBox ? customInput : ""
      });
      setJudgeResult(data);
      setActiveTab(0);
    } catch (err) {
      setJudgeResult({
        status: "Error",
        error: err.response?.data?.message || "Failed to execute code."
      });
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    setJudgeResult({ status: "Submitting", message: "Evaluating solution against hidden & sample test cases..." });
    try {
      const { data } = await api.post(`/questions/${id}/submit`, {
        code: isSql ? sql : code,
        language: isSql ? "sql" : language
      });
      if (data.judged) {
        setJudgeResult(data.judged);
      } else {
        setJudgeResult({
          status: data.correct ? "Accepted" : "Wrong Answer",
          error: data.message
        });
      }
      setActiveTab(0);
    } catch (err) {
      setJudgeResult({
        status: "Error",
        error: err.response?.data?.message || "Failed to submit solution."
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubjectiveSubmit(isCorrect) {
    setSubmittedFeedback(true);
    try {
      const { data } = await api.post(`/questions/${id}/submit`, {
        code: subjectiveNote || "Attempted subjective practice",
        language: "subjective",
        correct: isCorrect
      });
      setJudgeResult({
        status: isCorrect ? "Accepted" : "Revision Needed",
        passedCount: isCorrect ? 1 : 0,
        totalCount: 1,
        testResults: []
      });
    } catch (err) {
      console.error(err);
    }
  }

  /* ── Render description paragraphs ──────────────────── */
  function renderDescription() {
    if (!question.description) return null;
    const paragraphs = question.description.split(/\n\s*\n/).filter(Boolean);
    return paragraphs.map((paragraph, index) => {
      const trimmed = paragraph.trim();
      const lines = trimmed.split("\n");
      const firstLine = lines[0].trim();
      const hasLabel = lines.length > 1 && /^(Task|Return|Constraints):$/i.test(firstLine);

      if (hasLabel) {
        return (
          <div className="description-block" key={index}>
            <span>{firstLine.replace(":", "")}</span>
            <p>{renderMarkdown(lines.slice(1).join(" ").trim())}</p>
          </div>
        );
      }

      if (trimmed.startsWith("-") || trimmed.startsWith("•")) {
        const items = trimmed.split("\n").filter(l => l.trim());
        return (
          <ul className="constraint-list" key={index}>
            {items.map((item, i) => (
              <li key={i}>{renderMarkdown(item.replace(/^[-•]\s*/, "").trim())}</li>
            ))}
          </ul>
        );
      }

      return <p key={index}>{renderMarkdown(trimmed)}</p>;
    });
  }

  /* ── Determine verdict colour ───────────────────────── */
  function getVerdictColor(status) {
    if (status === "Accepted" || status?.includes("Executed")) return "#10b981";
    if (status === "Wrong Answer") return "#ef4444";
    if (status === "Syntax Error") return "#f59e0b";
    if (status === "Running" || status === "Submitting") return "#6366f1";
    return "#ef4444";
  }

  return (
    <div className="page modern-page problem-page">
      <div className="problem-layout">
        {/* ── Left: Problem Description ──────────────── */}
        <div className="problem-panel">
          <div className="problem-heading">
            <div className="problem-meta">
              <span>{question.topic}</span>
              <span className="meta-divider">·</span>
              <span>{question.category}</span>
              <span className={`difficulty ${question.difficulty.toLowerCase()}`}>{question.difficulty}</span>
            </div>
            <h1>{cleanQuestionTitle(question.title)}</h1>
          </div>

          <div className="problem-description">
            {renderDescription()}
          </div>

          {/* ── Examples ── */}
          {parsedExamples.length > 0 && (
            <div className="examples-section">
              <div className="content-label">Examples</div>
              {parsedExamples.map((ex, idx) => (
                <div className="example-card" key={idx}>
                  <div className="example-header">Example {idx + 1}</div>
                  <div className="example-body">
                    <div className="example-row">
                      <span className="example-label">Input</span>
                      <pre>{ex.input}</pre>
                    </div>
                    <div className="example-row">
                      <span className="example-label">Output</span>
                      <pre>{ex.output}</pre>
                    </div>
                    {ex.explanation && (
                      <div className="example-row explanation">
                        <span className="example-label">Explanation</span>
                        <p>{ex.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {isSql && question.schema && (
            <div className="example-block">
              <div className="content-label">Database table schema</div>
              <pre className="schema-preview">{question.schema}</pre>
            </div>
          )}

          {isSql && question.expectedQueryResult && (
            <div className="example-block">
              <div className="content-label">Expected output</div>
              <pre className="output-preview">{question.expectedQueryResult}</pre>
            </div>
          )}
        </div>

        {/* ── Right: Compiler Editor OR Subjective Practice Card ── */}
        {isSubjective ? (
          <div className="editor-column">
            <div className="editor-panel" style={{ padding: "24px 22px", background: "var(--card)" }}>
              <h3 style={{ marginBottom: 14, fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", color: "var(--red)", letterSpacing: "0.08em" }}>
                Subjective Workspace
              </h3>
              <label style={{ display: "block", fontSize: 13, color: "var(--ink-soft)", marginBottom: 8, fontFamily: "var(--font-mono)" }}>
                Draft your answer or notes:
              </label>
              <textarea
                rows={8}
                value={subjectiveNote}
                onChange={(e) => setSubjectiveNote(e.target.value)}
                placeholder="Write your explanation or notes here to practice..."
                className="custom-textarea"
                style={{
                  width: "100%",
                  background: "var(--paper)",
                  color: "var(--ink)",
                  border: "1.5px solid var(--border)",
                  borderRadius: "var(--radius)",
                  padding: 12,
                  fontSize: 14,
                  lineHeight: 1.5,
                  fontFamily: "var(--font-body)",
                  marginBottom: 16
                }}
              />

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginBottom: showAnswer ? 20 : 0 }}>
                <button
                  className="btn outline small"
                  onClick={() => setShowAnswer(!showAnswer)}
                >
                  {showAnswer ? "Hide Model Answer" : "Reveal Model Answer"}
                </button>
              </div>

              {showAnswer && (
                <div style={{
                  marginTop: 20,
                  paddingTop: 20,
                  borderTop: "1.5px solid var(--border)"
                }}>
                  <div className="content-label" style={{ marginBottom: 10 }}>Model Answer & Explanation</div>
                  <div style={{
                    background: "var(--paper)",
                    padding: "16px 20px",
                    borderRadius: "var(--radius)",
                    border: "1px solid var(--border)",
                    fontSize: "14.5px",
                    lineHeight: 1.68,
                    color: "var(--ink)",
                    overflowY: "auto",
                    maxHeight: "360px",
                    marginBottom: 20
                  }}>
                    {renderMarkdown(question.answer)}
                  </div>

                  <div style={{
                    background: "rgba(16, 185, 129, 0.06)",
                    border: "1.5px solid #10b981",
                    borderRadius: "var(--radius)",
                    padding: 16,
                    textAlign: "center"
                  }}>
                    <div style={{ fontWeight: 600, color: "#10b981", marginBottom: 10, fontSize: 13.5, fontFamily: "var(--font-mono)", textTransform: "uppercase" }}>
                      Self-Evaluation
                    </div>
                    <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                      <button
                        className="btn small"
                        style={{ background: "#10b981", borderColor: "#10b981" }}
                        onClick={() => handleSubjectiveSubmit(true)}
                        disabled={submittedFeedback}
                      >
                        {submittedFeedback && judgeResult?.status === "Accepted" ? "Marked Correct ✓" : "I got it correct! (+10 pts)"}
                      </button>
                      <button
                        className="btn small outline"
                        style={{ color: "#ef4444", borderColor: "#ef4444" }}
                        onClick={() => handleSubjectiveSubmit(false)}
                        disabled={submittedFeedback}
                      >
                        Need to revise
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Verdict Output for subjective evaluation */}
            {judgeResult && (
              <div className="judge-panel">
                <div className="judge-header" style={{ marginBottom: 0, paddingBottom: 0, borderBottom: 0 }}>
                  <div className="judge-verdict-row">
                    <span className="judge-verdict" style={{ background: getVerdictColor(judgeResult.status) }}>
                      {judgeResult.status}
                    </span>
                    <span className="judge-pass-count">
                      Subjective progress recorded.
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="editor-column">
            <div className="editor-panel">
              <div className="editor-toolbar">
                <span><b>{isSql ? "SQL" : "CODE"}</b> workspace</span>
                {!isSql && (
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="lang-select"
                  >
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
                  </select>
                )}
              </div>
              <Editor
                height="340px"
                language={isSql ? "sql" : language}
                value={isSql ? sql : code}
                onChange={(val) => (isSql ? setSql(val || "") : setCode(val || ""))}
                theme="vs-dark"
                options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 12 } }}
              />

              {!isSql && (
                <div className="custom-testcase-bar">
                  <label className="custom-check">
                    <input
                      type="checkbox"
                      checked={showCustomBox}
                      onChange={(e) => setShowCustomBox(e.target.checked)}
                    />
                    <span>Use Custom Testcase</span>
                  </label>

                  {showCustomBox && (
                    <div className="custom-input-wrap">
                      <div className="custom-input-label">Custom Input:</div>
                      <textarea
                        rows={2}
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="e.g. nums = [1, 2, 3], target = 5"
                        className="custom-textarea"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="editor-actions">
                <button className="btn outline small run-button" onClick={handleRun} disabled={running || submitting}>
                  {running ? "Running..." : "▶ Run Code"}
                </button>
                <button className="btn small submit-button" onClick={handleSubmit} disabled={running || submitting}>
                  {submitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </div>

            {judgeResult && (
              <div className="judge-panel">
                <div className="judge-header">
                  <div className="judge-verdict-row">
                    <span className="judge-verdict" style={{ background: getVerdictColor(judgeResult.status) }}>
                      {judgeResult.status}
                    </span>
                    {judgeResult.passedCount !== undefined && (
                      <span className="judge-pass-count">
                        {judgeResult.passedCount} / {judgeResult.totalCount} passed
                      </span>
                    )}
                  </div>
                  {judgeResult.runtime && (
                    <div className="judge-stats">
                      <span>⚡ {judgeResult.runtime}</span>
                      <span>💾 {judgeResult.memory}</span>
                    </div>
                  )}
                </div>

                {judgeResult.error && (
                  <div className="judge-error">{judgeResult.error}</div>
                )}

                {judgeResult.testResults && judgeResult.testResults.length > 0 && (
                  <div className="judge-testcases">
                    <div className="judge-tabs">
                      {judgeResult.testResults.map((tc, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveTab(idx)}
                          className={`judge-tab ${activeTab === idx ? "active" : ""}`}
                        >
                          <span className={tc.passed ? "pass-dot" : "fail-dot"}>●</span>
                          {showCustomBox ? "Custom" : `Case ${tc.testIndex}`}
                        </button>
                      ))}
                    </div>

                    {judgeResult.testResults[activeTab] && (
                      <div className="judge-detail">
                        <div className="judge-field">
                          <div className="judge-field-label">Input</div>
                          <pre className="judge-pre">{judgeResult.testResults[activeTab].input}</pre>
                        </div>
                        <div className="judge-field">
                          <div className="judge-field-label">Expected</div>
                          <pre className="judge-pre expected">{judgeResult.testResults[activeTab].expectedOutput}</pre>
                        </div>
                        <div className="judge-field">
                          <div className="judge-field-label">Output</div>
                          <pre className={`judge-pre ${judgeResult.testResults[activeTab].passed ? "expected" : "wrong"}`}>
                            {judgeResult.testResults[activeTab].actualOutput}
                          </pre>
                        </div>
                        {judgeResult.testResults[activeTab].logs && (
                          <div className="judge-field">
                            <div className="judge-field-label">Console</div>
                            <pre className="judge-pre logs">{judgeResult.testResults[activeTab].logs}</pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Problem;
