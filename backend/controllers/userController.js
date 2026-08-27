import Submission from "../models/Submission.js";
import User from "../models/User.js";
import Question from "../models/Question.js";

const PROGRESS_TOPICS = [
  "DSA",
  "SQL",
  "DBMS",
  "OS",
  "Networks",
  "OOP",
  "System Design",
  "CS Fundamentals"
];

function getFunctionNames(starterCode) {
  const names = new Set();
  for (const source of Object.values(starterCode || {})) {
    const matches = [
      ...source.matchAll(/(?:var|let|const|function|def)\s+([A-Za-z_$][\w$]*)/g),
      ...source.matchAll(/\b([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g)
    ];
    matches.forEach((match) => names.add(match[1]));
  }
  return [...names].filter((name) => !["if", "for", "while", "switch"].includes(name));
}

async function repairLegacySubmissions(submissions, user) {
  const orphaned = submissions.filter((submission) => !submission.question && submission.code);
  if (orphaned.length === 0) return;

  const questions = await Question.find()
    .select("title topic difficulty starterCode")
    .lean();

  for (const submission of orphaned) {
    const match = questions.find((question) =>
      getFunctionNames(question.starterCode).some((name) =>
        new RegExp(`\\b${name}\\s*\\(`).test(submission.code)
      )
    );
    if (!match) continue;

    submission.question = match;
    submission.questionTitle = match.title;
    await Submission.updateOne(
      { _id: submission._id },
      { $set: { question: match._id, questionTitle: match.title } }
    );

    if (submission.correct && !user.solvedQuestions.some((id) => id.equals(match._id))) {
      user.solvedQuestions.push(match._id);
    }
  }
  if (user.isModified("solvedQuestions")) await user.save();
}

export async function getMyStats(req, res) {
  const allSubmissions = await Submission.find({ user: req.user._id }).populate("question");
  await repairLegacySubmissions(allSubmissions, req.user);
  const submissions = allSubmissions
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 10);

  const byTopic = Object.fromEntries(
    PROGRESS_TOPICS.map((topic) => [topic, { solved: 0, total: 0 }])
  );
  allSubmissions.forEach((s) => {
    if (!s.question) return;
    const t = byTopic[s.question.topic];
    if (!t) return;
    t.total += 1;
    if (s.correct) t.solved += 1;
  });

  const progress = {};
  Object.entries(byTopic).forEach(([topic, { solved, total }]) => {
    progress[topic] = total ? Math.round((solved / total) * 100) : 0;
  });

  const correctCount = allSubmissions.filter((s) => s.correct).length;
  const accuracy = allSubmissions.length ? Math.round((correctCount / allSubmissions.length) * 100) : 0;

  res.json({
    solved: req.user.solvedQuestions.length,
    testsTaken: 0,
    accuracy,
    progress,
    recent: submissions.map((s) => ({
      id: s._id,
      title: s.question?.title || s.questionTitle || "Untitled Question",
      questionId: s.question?._id,
      topic: s.question?.topic || "DSA",
      correct: s.correct,
      code: s.code || "",
      language: s.language || "javascript",
      createdAt: s.createdAt
    }))
  });
}

export async function getLeaderboard(req, res) {
  const users = await User.find().sort({ score: -1 }).limit(50).select("name score");
  res.json(users);
}
