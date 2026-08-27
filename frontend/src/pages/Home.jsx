import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="page modern-page home-modern-page">
      <section className="hero">
        <div className="eyebrow">Practice test — no. 001</div>
        <h1>Master your<br />interview.</h1>
        <p>Prepare smarter. Practice better. Track every attempt like a real gradesheet.</p>
        <div className="tags">DSA · SQL · CS Fundamentals</div>
        <Link to="/questions?topic=DSA" className="btn">Start Practicing</Link>
      </section>

      <h2 style={{ fontSize: 22, marginBottom: 6 }}>What can you practice?</h2>
      <p style={{ color: "var(--ink-soft)", marginTop: 0 }}>Pick a subject and start attempting real questions.</p>

      <div className="grid-3">
        <Link to="/questions?topic=DSA" className="subject-card">
          <div className="tag">Coding</div>
          <h3>DSA Problems</h3>
          <p>Arrays, trees, graphs and more — solved in the built-in code editor.</p>
        </Link>
        <Link to="/questions?topic=SQL" className="subject-card">
          <div className="tag">Queries</div>
          <h3>SQL Practice</h3>
          <p>Write real queries against sample tables and get instant feedback.</p>
        </Link>
        <Link to="/questions?topic=CS%20Fundamentals" className="subject-card">
          <div className="tag">Theory</div>
          <h3>CS Fundamentals</h3>
          <p>Practice DBMS, OS, Networks, System Design, and OOP concepts.</p>
        </Link>
        <Link to="/questions?topic=DBMS" className="subject-card">
          <div className="tag">Database</div>
          <h3>DBMS</h3>
          <p>Practice SQL concepts, normalization, transactions and indexing.</p>
        </Link>
        <Link to="/questions?topic=OS" className="subject-card">
          <div className="tag">Theory</div>
          <h3>Operating Systems</h3>
          <p>Test your knowledge of processes, memory, scheduling and deadlocks.</p>
        </Link>
        <Link to="/questions?topic=Networks" className="subject-card">
          <div className="tag">Networking</div>
          <h3>Computer Networks</h3>
          <p>Explore protocols, layers, routing and networking fundamentals.</p>
        </Link>
        <Link to="/questions?topic=OOP" className="subject-card">
          <div className="tag">Programming</div>
          <h3>OOP</h3>
          <p>Strengthen classes, inheritance, polymorphism and design concepts.</p>
        </Link>
        <Link to="/questions?topic=System%20Design" className="subject-card">
          <div className="tag">Architecture</div>
          <h3>System Design</h3>
          <p>Practice designing scalable, reliable and production-ready systems.</p>
        </Link>
      </div>
    </div>
  );
}

export default Home;
