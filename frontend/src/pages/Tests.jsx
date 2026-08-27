import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import api from "../api/axios";

const CATEGORIES = [
  "All Subjects",
  "DSA",
  "SQL",
  "DBMS",
  "OS",
  "Networks",
  "OOP",
  "System Design",
  "DSA Theory",
  "CS Fundamentals"
];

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

function Tests() {
  const [selectedCategory, setSelectedCategory] = useState("All Subjects");
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);

  // Coding and subjective workspaces state mapped by question index
  const [workspaces, setWorkspaces] = useState({});
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function loadTestQuestions() {
    setLoading(true);
    const categoryParam = selectedCategory === "All Subjects" ? "All" : selectedCategory;
    api.get("/tests/random", { params: { count: questionCount, category: categoryParam } })
      .then((res) => {
        const loaded = Array.isArray(res.data) ? res.data : [];
        setQuestions(loaded);

        // Pre-initialize workspace for every question
        const initial = {};
        loaded.forEach((q, idx) => {
          if (q.answer) {
            // Subjective Question
            initial[idx] = {
              subjectiveAnswer: "",
              correct: null
            };
          } else if (!q.options || q.options.length === 0) {
            // Coding Question
            const initialLang = "javascript";
            initial[idx] = {
              code: q.starterCode?.[initialLang] || q.starterCode?.javascript || "",
              language: initialLang,
              sql: "SELECT * FROM Products;",
              customInput: "",
              showCustomBox: false,
              judgeResult: null,
              activeTab: 0
            };
            if (q.example) {
              const lines = q.example.split("\n");
              const inputLine = lines.find(l => l.replace(/\*\*/g, "").trim().toLowerCase().startsWith("input:"));
              if (inputLine) {
                initial[idx].customInput = inputLine.replace(/\*\*/g, "").replace(/^input:\s*/i, "").trim();
              }
            }
          }
        });
        setWorkspaces(initial);
      })
      .catch(() => {
        setQuestions([]);
        setWorkspaces({});
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    setStarted(false);
    setFinished(false);
    setAnswers({});
    setCurrent(0);
    loadTestQuestions();
  }, [selectedCategory, questionCount]);

  function resetAndReload() {
    setStarted(false);
    setFinished(false);
    setCurrent(0);
    setAnswers({});
    loadTestQuestions();
  }

  function startTest() {
    if (!questions || questions.length === 0) return;
    setStarted(true);
    setCurrent(0);
    setAnswers({});
    setFinished(false);
  }

  function selectOption(optionId) {
    setAnswers({ ...answers, [current]: optionId });
  }

  function updateWorkspace(field, value) {
    setWorkspaces((prev) => ({
      ...prev,
      [current]: {
        ...prev[current],
        [field]: value
      }
    }));
  }

  function next() {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      finishTest();
    }
  }

  async function finishTest() {
    let correctCount = 0;
    const finalAnswersPayload = {};

    questions.forEach((q, i) => {
      if (q.options && q.options.length > 0) {
        // MCQ
        finalAnswersPayload[i] = answers[i] || "";
        if (answers[i] === q.correctOptionId) {
          correctCount++;
        }
      } else if (q.answer) {
        // Subjective question
        const ws = workspaces[i];
        finalAnswersPayload[i] = {
          correct: ws?.correct === true,
          code: ws?.subjectiveAnswer || "",
          language: "subjective"
        };
        if (ws?.correct === true) {
          correctCount++;
        }
      } else {
        // Coding/SQL
        const ws = workspaces[i];
        const isCodingCorrect = ws?.judgeResult && (ws.judgeResult.status === "Accepted" || ws.judgeResult.status?.includes("Executed"));
        
        finalAnswersPayload[i] = {
          correct: !!isCodingCorrect,
          code: q.topic === "SQL" ? ws?.sql : ws?.code,
          language: q.topic === "SQL" ? "sql" : ws?.language
        };

        if (isCodingCorrect) {
          correctCount++;
        }
      }
    });

    setScore(correctCount);
    setFinished(true);

    try {
      await api.post("/tests/submit", { answers: finalAnswersPayload, questionIds: questions.map((q) => q._id) });
    } catch {
      // non-blocking
    }
  }

  // Self-grade subjective question during review
  async function handleSelfGrade(idx, isCorrect) {
    const updatedWorkspaces = {
      ...workspaces,
      [idx]: {
        ...workspaces[idx],
        correct: isCorrect
      }
    };
    setWorkspaces(updatedWorkspaces);

    // Recalculate total score
    let newScore = 0;
    const finalAnswersPayload = {};

    questions.forEach((q, i) => {
      if (q.options && q.options.length > 0) {
        finalAnswersPayload[i] = answers[i] || "";
        if (answers[i] === q.correctOptionId) {
          newScore++;
        }
      } else if (q.answer) {
        const ws = updatedWorkspaces[i];
        finalAnswersPayload[i] = {
          correct: ws?.correct === true,
          code: ws?.subjectiveAnswer || "",
          language: "subjective"
        };
        if (ws?.correct === true) {
          newScore++;
        }
      } else {
        const ws = workspaces[i];
        const isCodingCorrect = ws?.judgeResult && (ws.judgeResult.status === "Accepted" || ws.judgeResult.status?.includes("Executed"));
        
        finalAnswersPayload[i] = {
          correct: !!isCodingCorrect,
          code: q.topic === "SQL" ? ws?.sql : ws?.code,
          language: q.topic === "SQL" ? "sql" : ws?.language
        };

        if (isCodingCorrect) {
          newScore++;
        }
      }
    });

    setScore(newScore);

    // Silent submit update to sync score to user schema
    try {
      await api.post("/tests/submit", { answers: finalAnswersPayload, questionIds: questions.map((q) => q._id) });
    } catch (e) {
      console.error(e);
    }
  }

  /* ── Render description paragraphs ──────────────────── */
  function renderDescription(question) {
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

  /* ── Coding workspace actions ───────────────────────── */
  async function handleRun(qId, isSql, codeVal, langVal, wsState) {
    setRunning(true);
    updateWorkspace("judgeResult", { status: "Running", message: "Executing code..." });
    try {
      const { data } = await api.post(`/questions/${qId}/run`, {
        code: codeVal,
        language: langVal,
        customInput: wsState.showCustomBox ? wsState.customInput : ""
      });
      updateWorkspace("judgeResult", data);
      updateWorkspace("activeTab", 0);
    } catch (err) {
      updateWorkspace("judgeResult", {
        status: "Error",
        error: err.response?.data?.message || "Failed to execute code."
      });
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmit(qId, isSql, codeVal, langVal) {
    setSubmitting(true);
    updateWorkspace("judgeResult", { status: "Submitting", message: "Evaluating solution..." });
    try {
      const { data } = await api.post(`/questions/${qId}/submit`, {
        code: codeVal,
        language: langVal
      });
      const resData = data.judged ? data.judged : {
        status: data.correct ? "Accepted" : "Wrong Answer",
        error: data.message
      };
      updateWorkspace("judgeResult", resData);
      updateWorkspace("activeTab", 0);
    } catch (err) {
      updateWorkspace("judgeResult", {
        status: "Error",
        error: err.response?.data?.message || "Failed to submit solution."
      });
    } finally {
      setSubmitting(false);
    }
  }

  function getVerdictColor(status) {
    if (status === "Accepted" || status?.includes("Executed")) return "#10b981";
    if (status === "Wrong Answer") return "#ef4444";
    if (status === "Syntax Error") return "#f59e0b";
    if (status === "Running" || status === "Submitting") return "#6366f1";
    return "#ef4444";
  }

  // --- 1. INITIAL TEST SETUP & CHOICE SCREEN ---
  if (!started) {
    return (
      <div className="page modern-page">
        <div className="test-card" style={{ textAlign: "center", maxWidth: 540, margin: "40px auto" }}>
          <h2>Computer Science Practice Test</h2>
          <p style={{ color: "var(--ink-soft)", marginBottom: 24 }}>
            Choose a subject to test your knowledge. Complete all questions, then submit to receive your score, accuracy rating, and detailed answer breakdown.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, textAlign: "left", marginBottom: 24 }}>
            <div className="field">
              <label>Select Subject / Topic</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Number of Questions</label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
              </select>
            </div>
          </div>

          {loading && <p style={{ color: "var(--ink-soft)" }}>Loading test questions...</p>}

          {!loading && questions.length === 0 && (
            <div style={{ padding: 16, background: "rgba(239, 68, 68, 0.1)", borderRadius: 8, marginBottom: 16 }}>
              <p style={{ color: "#ef4444", margin: 0 }}>
                No questions loaded. Click below to retry.
              </p>
              <button className="btn small outline" style={{ marginTop: 8 }} onClick={resetAndReload}>
                Retry Loading Questions
              </button>
            </div>
          )}

          {!loading && questions.length > 0 && (
            <div>
              <p style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 16 }}>
                Ready to start! {questions.length} questions loaded.
              </p>
              <button className="btn" onClick={startTest}>Start Test &rarr;</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- 2. SUBMITTED / FINISHED STATE (SCORE & ACCURACY & DETAILED REVIEW) ---
  if (finished) {
    const accuracy = questions.length ? Math.round((score / questions.length) * 100) : 0;
    return (
      <div className="page modern-page">
        <div style={{ maxWidth: 840, margin: "20px auto" }}>
          {/* Result Banner */}
          <div className="test-card result-summary" style={{ textAlign: "center", marginBottom: 32 }}>
            <div className="test-progress">TEST COMPLETED · {selectedCategory}</div>
            <div
              className="score"
              style={{
                fontSize: 44,
                fontWeight: 700,
                margin: "12px 0",
                color: accuracy >= 70 ? "#22c55e" : (accuracy >= 40 ? "#eab308" : "#ef4444")
              }}
            >
              {score} / {questions.length}
            </div>
            <p style={{ fontSize: 16, color: "var(--ink-soft)", marginBottom: 20 }}>
              Accuracy: <strong style={{ color: "var(--ink)" }}>{accuracy}%</strong> · Points Earned: <strong style={{ color: "#22c55e" }}>+{score * 5} pts</strong>
            </p>
            <p style={{ fontSize: 13, color: "var(--ink-soft)", fontStyle: "italic", marginTop: -10, marginBottom: 20 }}>
              * For subjective questions, use the self-grading buttons below to update your final score.
            </p>
            <button className="btn" onClick={resetAndReload}>
              Take Another Test &rarr;
            </button>
          </div>

          {/* Detailed Question Review List */}
          <h3 style={{ marginBottom: 16 }}>Detailed Answer Review</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {questions.map((q, idx) => {
              const isMcq = q.options && q.options.length > 0;
              const isSubj = !!q.answer;
              let isCorrect = false;

              if (isMcq) {
                isCorrect = answers[idx] === q.correctOptionId;
              } else if (isSubj) {
                isCorrect = workspaces[idx]?.correct === true;
              } else {
                const ws = workspaces[idx];
                isCorrect = ws?.judgeResult && (ws.judgeResult.status === "Accepted" || ws.judgeResult.status?.includes("Executed"));
              }

              return (
                <div
                  key={q._id || idx}
                  className="review-card"
                  style={{
                    borderLeft: `4px solid ${isCorrect ? "#22c55e" : "#ef4444"}`
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-soft)" }}>
                      Question {idx + 1} of {questions.length} · {q.topic || selectedCategory}
                    </span>
                    <span
                      style={{
                        padding: "2px 10px",
                        borderRadius: 12,
                        fontSize: 12,
                        fontWeight: 600,
                        background: isCorrect ? "#22c55e22" : "#ef444422",
                        color: isCorrect ? "#22c55e" : "#ef4444"
                      }}
                    >
                      {isCorrect ? "✓ Correct / Accepted" : "✗ Incorrect / Failed"}
                    </span>
                  </div>

                  <h4 style={{ margin: "0 0 16px 0", fontSize: 16, lineHeight: 1.5 }}>
                    {isMcq ? (q.prompt || q.title) : cleanQuestionTitle(q.title)}
                  </h4>

                  {isMcq ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {q.options && q.options.map((opt) => {
                        const isUserSelected = answers[idx] === opt.id;
                        const isOptionCorrect = q.correctOptionId === opt.id;

                        let optionStyle = {
                          padding: "10px 14px",
                          borderRadius: 6,
                          border: "1px solid var(--border)",
                          background: "transparent",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: 14
                        };

                        if (isOptionCorrect) {
                          optionStyle.background = "#22c55e18";
                          optionStyle.borderColor = "#22c55e";
                          optionStyle.fontWeight = "600";
                        } else if (isUserSelected && !isOptionCorrect) {
                          optionStyle.background = "#ef444418";
                          optionStyle.borderColor = "#ef4444";
                        }

                        return (
                          <div key={opt.id} style={optionStyle}>
                            <span>
                              <strong style={{ marginRight: 8 }}>{opt.id.toUpperCase()})</strong>
                              {opt.text}
                            </span>
                            <span>
                              {isOptionCorrect && (
                                <span style={{ fontSize: 12, background: "#22c55e", color: "#fff", padding: "2px 8px", borderRadius: 4 }}>
                                  ✓ Correct Answer
                                </span>
                              )}
                              {isUserSelected && !isOptionCorrect && (
                                <span style={{ fontSize: 12, background: "#ef4444", color: "#fff", padding: "2px 8px", borderRadius: 4, marginLeft: 6 }}>
                                  Your Answer
                                </span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : isSubj ? (
                    // Subjective self-evaluation review card
                    <div>
                      <div style={{ marginBottom: 12 }}>
                        <span className="example-label" style={{ color: "var(--ink-soft)" }}>Your Written Response</span>
                        <pre style={{
                          background: "var(--paper)",
                          color: "var(--ink)",
                          padding: 12,
                          borderRadius: 4,
                          fontSize: 13,
                          whiteSpace: "pre-wrap",
                          border: "1px solid var(--border)",
                          margin: "4px 0 0"
                        }}>
                          {workspaces[idx]?.subjectiveAnswer || "[No response entered]"}
                        </pre>
                      </div>

                      <div style={{ marginBottom: 20 }}>
                        <span className="example-label">Model Answer</span>
                        <div style={{
                          background: "var(--paper)",
                          color: "var(--ink-soft)",
                          padding: 14,
                          borderRadius: 4,
                          fontSize: 13.5,
                          lineHeight: 1.6,
                          border: "1px solid var(--border)",
                          margin: "4px 0 0",
                          maxHeight: 280,
                          overflowY: "auto"
                        }}>
                          {renderMarkdown(q.answer)}
                        </div>
                      </div>

                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        background: "rgba(22, 35, 63, 0.04)",
                        padding: 12,
                        borderRadius: 4,
                        border: "1px solid var(--border)"
                      }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>
                          Self-Evaluate:
                        </span>
                        <button
                          className="btn small"
                          style={{
                            background: isCorrect ? "#10b981" : "transparent",
                            borderColor: "#10b981",
                            color: isCorrect ? "#fff" : "#10b981",
                            padding: "4px 12px",
                            fontSize: 12
                          }}
                          onClick={() => handleSelfGrade(idx, true)}
                        >
                          ✓ Mark Correct
                        </button>
                        <button
                          className="btn small outline"
                          style={{
                            background: !isCorrect ? "#ef4444" : "transparent",
                            borderColor: "#ef4444",
                            color: !isCorrect ? "#fff" : "#ef4444",
                            padding: "4px 12px",
                            fontSize: 12
                          }}
                          onClick={() => handleSelfGrade(idx, false)}
                        >
                          ✗ Mark Incorrect
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Coding review
                    <div>
                      <div style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 8 }}>
                        Verdict Status: <strong style={{ color: isCorrect ? "#22c55e" : "#ef4444" }}>
                          {workspaces[idx]?.judgeResult?.status || "No submission"}
                        </strong>
                      </div>
                      {workspaces[idx]?.judgeResult?.passedCount !== undefined && (
                        <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 12 }}>
                          Passed {workspaces[idx].judgeResult.passedCount} / {workspaces[idx].judgeResult.totalCount} testcases
                        </div>
                      )}
                      <pre style={{
                        background: "#18233c",
                        color: "#e9edf5",
                        padding: 14,
                        borderRadius: 4,
                        fontSize: 12.5,
                        fontFamily: "var(--font-mono)",
                        margin: 0,
                        overflowX: "auto"
                      }}>
                        {q.topic === "SQL" ? (workspaces[idx]?.sql || "") : (workspaces[idx]?.code || "")}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: "center", marginTop: 32 }}>
            <button className="btn" onClick={resetAndReload}>
              Take Another Test &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. DURING TEST EXECUTION (NO SPOILERS SHOWN) ---
  const q = questions[current];

  if (!q) {
    return (
      <div className="page modern-page">
        <div className="test-card" style={{ textAlign: "center", maxWidth: 540, margin: "40px auto" }}>
          <p>Question not found. Retrying...</p>
          <button className="btn small" onClick={resetAndReload}>Restart Test</button>
        </div>
      </div>
    );
  }

  const isMcq = q.options && q.options.length > 0;
  const isSubj = !!q.answer;

  if (isMcq) {
    // MCQ Question screen (Centered Card)
    return (
      <div className="page modern-page">
        <div className="test-card" style={{ maxWidth: 680, margin: "40px auto" }}>
          <div className="test-progress" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span>Question {current + 1} of {questions.length}</span>
            <span style={{ color: "var(--red)", fontWeight: 600, background: "var(--red-soft)", padding: "4px 10px", borderRadius: 4, fontSize: 11, textTransform: "uppercase", fontFamily: "var(--font-mono)" }}>
              {q.category || selectedCategory}
            </span>
          </div>

          <h3 style={{ marginTop: 8, lineHeight: 1.5, fontSize: 18 }}>{q.prompt || q.title}</h3>

          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            {q.options && q.options.map((opt) => {
              const isSelected = answers[current] === opt.id;
              return (
                <button
                  key={opt.id}
                  className={`option-row ${isSelected ? "selected" : ""}`}
                  onClick={() => selectOption(opt.id)}
                  style={{
                    textAlign: "left",
                    padding: "14px 16px",
                    fontSize: 15,
                    cursor: "pointer",
                    borderRadius: 8,
                    transition: "all 0.15s ease",
                    border: isSelected ? "2px solid var(--ink)" : "1px solid var(--border)",
                    background: isSelected ? "var(--red-soft)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    gap: 12
                  }}
                >
                  <span style={{
                    display: "inline-flex",
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 600,
                    fontSize: 13,
                    background: isSelected ? "var(--red)" : "rgba(22, 35, 63, 0.08)",
                    color: isSelected ? "#fff" : "inherit"
                  }}>
                    {opt.id.toUpperCase()}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 28 }}>
            <button
              className="btn outline small"
              onClick={() => setCurrent(Math.max(0, current - 1))}
              disabled={current === 0}
            >
              &larr; Previous
            </button>

            <button
              className="btn"
              onClick={next}
            >
              {current < questions.length - 1 ? "Next Question →" : "Submit Test 🏁"}
            </button>
          </div>
        </div>
      </div>
    );
  } else if (isSubj) {
    // Subjective Question screen (Centered Card, no compiler, text input only)
    const ws = workspaces[current] || {};
    const subjectiveAnswer = ws.subjectiveAnswer || "";

    return (
      <div className="page modern-page">
        <div className="test-card" style={{ maxWidth: 720, margin: "40px auto" }}>
          <div className="test-progress" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span>Question {current + 1} of {questions.length}</span>
            <span style={{ color: "var(--red)", fontWeight: 600, background: "var(--red-soft)", padding: "4px 10px", borderRadius: 4, fontSize: 11, textTransform: "uppercase", fontFamily: "var(--font-mono)" }}>
              {q.topic} - {q.category || selectedCategory}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span className={`difficulty ${q.difficulty.toLowerCase()}`} style={{ fontSize: 11, padding: "2px 8px" }}>
              {q.difficulty}
            </span>
            <span style={{ fontSize: 12, color: "var(--ink-soft)", fontFamily: "var(--font-mono)", textTransform: "uppercase" }}>
              Subjective Theory Question
            </span>
          </div>

          <h3 style={{ marginTop: 8, lineHeight: 1.5, fontSize: 19 }}>
            {cleanQuestionTitle(q.title)}
          </h3>

          <div className="problem-description" style={{ marginTop: 14, color: "var(--ink-soft)", fontSize: "14.5px", lineHeight: 1.65 }}>
            {renderDescription(q)}
          </div>

          <div style={{ marginTop: 24 }}>
            <label style={{ display: "block", fontSize: 13, color: "var(--ink-soft)", marginBottom: 8, fontFamily: "var(--font-mono)", textTransform: "uppercase" }}>
              Your Response:
            </label>
            <textarea
              rows={8}
              value={subjectiveAnswer}
              onChange={(e) => updateWorkspace("subjectiveAnswer", e.target.value)}
              placeholder="Type your explanation or response here. You can evaluate and verify it against the model answer after submitting the test."
              className="custom-textarea"
              style={{
                width: "100%",
                background: "var(--paper)",
                color: "var(--ink)",
                border: "1.5px solid var(--border)",
                borderRadius: "var(--radius)",
                padding: 12,
                fontSize: 14.5,
                lineHeight: 1.5,
                fontFamily: "var(--font-body)",
                resize: "vertical"
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 28 }}>
            <button
              className="btn outline small"
              onClick={() => setCurrent(Math.max(0, current - 1))}
              disabled={current === 0}
            >
              &larr; Previous
            </button>

            <button
              className="btn"
              onClick={next}
            >
              {current < questions.length - 1 ? "Next Question →" : "Submit Test 🏁"}
            </button>
          </div>
        </div>
      </div>
    );
  } else {
    // Coding / SQL workspace question screen (Full screen layout)
    const isSql = q.topic === "SQL";
    const parsedExamples = parseExamples(q.example);
    const ws = workspaces[current] || {};
    const code = ws.code || "";
    const language = ws.language || "javascript";
    const sql = ws.sql || "";
    const customInput = ws.customInput || "";
    const showCustomBox = !!ws.showCustomBox;
    const judgeResult = ws.judgeResult || null;
    const activeTab = ws.activeTab || 0;

    return (
      <div className="page modern-page problem-page" style={{ paddingTop: 20 }}>
        {/* Test Progress toolbar for Coding problems */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "var(--card)",
          border: "1.5px solid var(--border)",
          padding: "12px 20px",
          borderRadius: "var(--radius)",
          marginBottom: 16
        }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>
              TEST IN PROGRESS: Question {current + 1} of {questions.length}
            </span>
            <span className={`difficulty ${q.difficulty.toLowerCase()}`} style={{ fontSize: 11, padding: "2px 8px" }}>
              {q.difficulty}
            </span>
          </div>
          <span style={{ color: "var(--red)", fontWeight: 600, background: "var(--red-soft)", padding: "4px 10px", borderRadius: 4, fontSize: 11, textTransform: "uppercase", fontFamily: "var(--font-mono)" }}>
            {q.topic} - {q.category || selectedCategory}
          </span>
        </div>

        <div className="problem-layout" style={{ marginTop: 0 }}>
          {/* Left panel */}
          <div className="problem-panel" style={{ maxHeight: "calc(100vh - 190px)" }}>
            <div className="problem-heading">
              <div className="problem-meta">
                <span>{q.topic}</span>
                <span className="meta-divider">·</span>
                <span>{q.category}</span>
              </div>
              <h1 style={{ fontSize: 24 }}>{cleanQuestionTitle(q.title)}</h1>
            </div>

            <div className="problem-description">
              {renderDescription(q)}
            </div>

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

            {isSql && q.schema && (
              <div className="example-block">
                <div className="content-label">Database table schema</div>
                <pre className="schema-preview">{q.schema}</pre>
              </div>
            )}

            {isSql && q.expectedQueryResult && (
              <div className="example-block">
                <div className="content-label">Expected output</div>
                <pre className="output-preview">{q.expectedQueryResult}</pre>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="editor-column">
            <div className="editor-panel">
              <div className="editor-toolbar">
                <span><b>{isSql ? "SQL" : "CODE"}</b> workspace</span>
                {!isSql && (
                  <select
                    value={language}
                    onChange={(e) => updateWorkspace("language", e.target.value)}
                    className="lang-select"
                  >
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
                  </select>
                )}
              </div>
              <Editor
                height="320px"
                language={isSql ? "sql" : language}
                value={isSql ? sql : code}
                onChange={(val) => (isSql ? updateWorkspace("sql", val || "") : updateWorkspace("code", val || ""))}
                theme="vs-dark"
                options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 10 } }}
              />

              {!isSql && (
                <div className="custom-testcase-bar">
                  <label className="custom-check">
                    <input
                      type="checkbox"
                      checked={showCustomBox}
                      onChange={(e) => updateWorkspace("showCustomBox", e.target.checked)}
                    />
                    <span>Use Custom Testcase</span>
                  </label>

                  {showCustomBox && (
                    <div className="custom-input-wrap">
                      <div className="custom-input-label">Custom Input:</div>
                      <textarea
                        rows={2}
                        value={customInput}
                        onChange={(e) => updateWorkspace("customInput", e.target.value)}
                        placeholder="e.g. nums = [1, 2, 3], target = 5"
                        className="custom-textarea"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="editor-actions">
                <button
                  className="btn outline small run-button"
                  onClick={() => handleRun(q._id, isSql, isSql ? sql : code, isSql ? "sql" : language, ws)}
                  disabled={running || submitting}
                >
                  {running ? "Running..." : "▶ Run Code"}
                </button>
                <button
                  className="btn small submit-button"
                  onClick={() => handleSubmit(q._id, isSql, isSql ? sql : code, isSql ? "sql" : language)}
                  disabled={running || submitting}
                >
                  {submitting ? "Submitting..." : "Submit Code"}
                </button>
              </div>
            </div>

            {/* Testcase Runner Result Box */}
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
                          onClick={() => updateWorkspace("activeTab", idx)}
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

            {/* Test Navigation Bar */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 18,
              background: "var(--card)",
              border: "1.5px solid var(--border)",
              padding: "12px 16px",
              borderRadius: "var(--radius)"
            }}>
              <button
                className="btn outline small"
                onClick={() => setCurrent(Math.max(0, current - 1))}
                disabled={current === 0}
              >
                &larr; Previous
              </button>

              <button
                className="btn small"
                onClick={next}
              >
                {current < questions.length - 1 ? "Next Question →" : "Submit Test 🏁"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Tests;
