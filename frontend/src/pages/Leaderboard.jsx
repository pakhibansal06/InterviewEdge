import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const MEDALS = ["🥇", "🥈", "🥉"];

function Leaderboard() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api.get("/leaderboard").then((res) => setRows(res.data)).catch(() => setRows([]));
  }, []);

  return (
    <div className="page modern-page leaderboard-modern-page">
      <h1 style={{ marginTop: 40 }}>Leaderboard</h1>
      <p style={{ color: "var(--ink-soft)" }}>Easy = 10 pts · Medium = 20 pts · Hard = 40 pts</p>

      <table className="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>User</th>
            <th>Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row._id} className={user && row.name === user.name ? "me" : ""}>
              <td>{i < 3 ? <span className="rank-medal">{MEDALS[i]}</span> : i + 1}</td>
              <td>{row.name}</td>
              <td className="mono">{row.score}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={3} style={{ color: "var(--ink-soft)" }}>No scores yet — be the first to solve a question.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Leaderboard;
