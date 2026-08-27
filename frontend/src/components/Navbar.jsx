import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 820);

  function handleLogout() {
    logout();
    navigate("/");
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  return (
    <div className={`app-shell ${sidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"}`}>
      <header className="navbar">
        <button
          className="menu-toggle"
          type="button"
          aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <span />
          <span />
          <span />
        </button>
        <Link to="/" className="brand">
          <span className="mark">{"</>"}</span>
          <strong>InterviewEdge</strong>
        </Link>

        <div className="auth-links">
        {user ? (
          <>
            <Link to="/dashboard" className="mono" style={{ fontSize: 13 }}>{user.name}</Link>
            <button className="btn small outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="btn small">Signup</Link>
          </>
        )}
        </div>
      </header>

      <div className={`sidebar-overlay ${sidebarOpen ? "visible" : ""}`} onClick={closeSidebar} />
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-label">Navigate</div>
        <Link to="/" onClick={closeSidebar}>Home</Link>
        {user && <Link to="/dashboard" onClick={closeSidebar}>Dashboard</Link>}
        <Link to="/tests" onClick={closeSidebar}>Tests</Link>
        <Link to="/resume" onClick={closeSidebar}>Resume Analyzer</Link>
        <Link to="/leaderboard" onClick={closeSidebar}>Leaderboard</Link>
        {user?.role === "admin" && <Link to="/admin" onClick={closeSidebar}>Admin</Link>}
      </aside>
    </div>
  );
}

export default Navbar;
