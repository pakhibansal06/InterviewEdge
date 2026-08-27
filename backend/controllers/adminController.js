import User from "../models/User.js";
import Question from "../models/Question.js";
import Submission from "../models/Submission.js";
import { seedDatabase } from "../seed.js";

export async function getAdminStats(req, res) {
  const [users, questions, submissions] = await Promise.all([
    User.countDocuments(),
    Question.countDocuments(),
    Submission.countDocuments()
  ]);

  res.json({ users, questions, submissions, tests: 0 });
}

export async function triggerSeed(req, res) {
  try {
    await seedDatabase();
    res.json({ message: "Database successfully seeded with Striver's DSA, SQL, and CS Fundamentals questions!" });
  } catch (err) {
    res.status(500).json({ message: "Failed to seed database: " + err.message });
  }
}

