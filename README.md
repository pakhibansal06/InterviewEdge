# InterviewEdge — Full Stack Interview Preparation Platform

React + Vite frontend, Node/Express + MongoDB backend. Auth (JWT), question bank with
filters, Monaco code editor for DSA, SQL editor, MCQ tests, dashboard with progress
charts, leaderboard, and an admin panel to manage questions.

## Folder structure

```
interview-platform/
├── frontend/     → React app (Vite)
└── backend/      → Express API + MongoDB models
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

`.env` file kholo aur values check karo:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/interview_platform
JWT_SECRET=change_this_to_a_long_random_string
CLIENT_URL=http://localhost:5173
```

Agar local MongoDB nahi hai, [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) pe free
cluster bana lo aur uska connection string `MONGO_URI` mein daal do.

Sample questions aur ek admin account seed karne ke liye:

```bash
npm run seed
```

Isse ek admin login ban jayega:

```
email: admin@interviewprep.com
password: admin123
```

Server start karo:

```bash
npm run dev
```

Backend `http://localhost:5000` pe chalega. Check karo: `http://localhost:5000/api/health`

## 2. Frontend setup

Naye terminal mein:

```bash
cd frontend
npm install
npm run dev
```

Browser mein jo URL milega (usually `http://localhost:5173`) usko kholo.

## 3. Try karo

1. `/signup` se ek account banao (ya `admin@interviewprep.com` / `admin123` se login karo).
2. `/questions?topic=DSA` pe jao, ek question kholo, code likho, **Run** / **Submit** karo.
3. `/tests` pe MCQ test do.
4. `/dashboard` pe apna progress dekho.
5. `/leaderboard` pe rank dekho.
6. Admin account se `/admin` pe jao aur questions add/edit/delete karo.

## Important notes / what's still a placeholder

- **Code execution**: `POST /api/questions/:id/run` and `/submit` don't actually compile
  or run your C++/JS/Python code yet — real execution needs a sandboxed runner like
  [Judge0](https://judge0.com/) or a Docker-based worker. Right now `submit` marks any
  non-empty answer as "correct" so you can see the full flow (score, progress, leaderboard)
  working end-to-end. Swap the logic inside `controllers/questionController.js` once you
  wire up a real judge.
- **SQL execution** works the same way — you'd point it at a sandboxed SQL sandbox (e.g.
  a disposable SQLite/Postgres instance per question) rather than running raw queries
  against your real database.
- **Tests taken counter** on the dashboard isn't persisted yet — you'd add a `TestAttempt`
  model similar to `Submission` if you want that tracked over time.

Everything else (auth, question CRUD, filters, dashboard stats, leaderboard scoring,
admin panel) is fully wired to MongoDB and works today.

## Next steps (Phase-wise, agar aur features chahiye)

- Judge0 (or similar) integrate karke real code execution.
- Password reset / email verification.
- Pagination on the question list once you have 100+ questions.
- Per-test history so "Tests Taken" and past attempts show up on the dashboard.
