import { useEffect, useState } from "react";
import api from "../api/axios";

const EMPTY_FORM = {
  title: "", topic: "DSA", category: "", difficulty: "Easy",
  description: "", example: "", schema: ""
};

function Admin() {
  const [stats, setStats] = useState({ users: 0, questions: 0, submissions: 0, tests: 0 });
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  function loadData() {
    api.get("/admin/stats").then((res) => setStats(res.data)).catch(() => {});
    api.get("/questions").then((res) => setQuestions(res.data)).catch(() => setQuestions([]));
  }

  useEffect(() => { loadData(); }, []);

  function openAdd() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowModal(true);
  }

  function openEdit(q) {
    setForm(q);
    setEditingId(q._id);
    setShowModal(true);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this question?")) return;
    await api.delete(`/questions/${id}`);
    loadData();
  }

  async function handleSave(e) {
    e.preventDefault();
    if (editingId) {
      await api.put(`/questions/${editingId}`, form);
    } else {
      await api.post("/questions", form);
    }
    setShowModal(false);
    loadData();
  }

  async function handleSeed() {
    if (!confirm("Re-seed default questions (Striver's DSA, SQL Sheet, CS Fundamentals)?")) return;
    try {
      await api.post("/admin/seed");
      alert("Database seeded successfully!");
      loadData();
    } catch (err) {
      alert("Error seeding database: " + (err.response?.data?.message || err.message));
    }
  }

  return (
    <div className="page modern-page admin-modern-page">
      <h1 style={{ marginTop: 40 }}>Admin Dashboard</h1>

      <div className="admin-stats">
        <div className="stat-card"><div className="num">{stats.users}</div><div className="label">Users</div></div>
        <div className="stat-card"><div className="num">{stats.questions}</div><div className="label">Questions</div></div>
        <div className="stat-card"><div className="num">{stats.submissions}</div><div className="label">Submissions</div></div>
        <div className="stat-card"><div className="num">{stats.tests}</div><div className="label">Tests</div></div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3>Questions</h3>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn outline small" onClick={handleSeed}>⚡ Seed Default Questions</button>
          <button className="btn small" onClick={openAdd}>+ Add Question</button>
        </div>
      </div>

      <table className="admin-table">
        <thead>
          <tr><th>Question</th><th>Topic</th><th>Difficulty</th><th>Action</th></tr>
        </thead>
        <tbody>
          {questions.map((q) => (
            <tr key={q._id}>
              <td>{q.title}</td>
              <td>{q.topic}</td>
              <td>{q.difficulty}</td>
              <td className="actions">
                <a onClick={() => openEdit(q)}>Edit</a>
                <a onClick={() => handleDelete(q._id)}>Delete</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 16 }}>{editingId ? "Edit Question" : "Add Question"}</h3>
            <form onSubmit={handleSave}>
              <div className="field">
                <label>Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="field">
                <label>Topic</label>
                <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                  <option>DSA</option><option>SQL</option><option>CS Fundamentals</option>
                </select>
              </div>
              <div className="field">
                <label>Category</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div className="field">
                <label>Difficulty</label>
                <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </div>
              <div className="field">
                <label>Description</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <button className="btn" type="submit">Save</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
