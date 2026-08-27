import Question from "../models/Question.js";
import User from "../models/User.js";

export async function getRandomTest(req, res) {
  const count = Number(req.query.count) || 10;
  const category = req.query.category || req.query.topic;

  function getBaseTitle(title) {
    return title.replace(/\s*\(Variant\s+\d+\)/gi, "").trim();
  }

  function getUniqueSample(pool, targetCount) {
    const shuffledPool = [...pool].sort(() => 0.5 - Math.random());
    const result = [];
    const seenTitles = new Set();
    for (const q of shuffledPool) {
      const baseTitle = getBaseTitle(q.title || "");
      if (!seenTitles.has(baseTitle)) {
        seenTitles.add(baseTitle);
        result.push(q);
      }
      if (result.length >= targetCount) break;
    }
    return result;
  }

  const isAll = !category || category === "All" || category === "All Subjects";

  if (isAll) {
    const dsaPool = await Question.find({ topic: /^dsa$/i });
    const sqlPool = await Question.find({ topic: /^sql$/i });
    const theoryPool = await Question.find({ topic: { $nin: [/^dsa$/i, /^sql$/i] } });

    const dsaQuota = Math.ceil(count / 3);
    const sqlQuota = Math.floor(count / 3);
    const theoryQuota = count - dsaQuota - sqlQuota;

    const selectedDsa = getUniqueSample(dsaPool, dsaQuota);
    const selectedSql = getUniqueSample(sqlPool, sqlQuota);
    const selectedTheory = getUniqueSample(theoryPool, theoryQuota);

    const combined = [...selectedDsa, ...selectedSql, ...selectedTheory].sort(() => 0.5 - Math.random());
    return res.json(combined);
  }

  // Single category selection
  const regex = new RegExp(`^${category}$`, "i");
  const matchStage = {
    $or: [{ topic: regex }, { category: regex }]
  };

  const allMatched = await Question.find(matchStage);
  const selected = getUniqueSample(allMatched, count);
  res.json(selected);
}

export async function submitTest(req, res) {
  const { answers, questionIds } = req.body;
  const questions = await Question.find({ _id: { $in: questionIds } });

  let correctCount = 0;
  questions.forEach((q, i) => {
    if (q.options && q.options.length > 0) {
      // MCQ Question
      if (answers[i] === q.correctOptionId) correctCount++;
    } else {
      // Coding / SQL Question
      const ans = answers[i];
      if (ans && (ans.correct === true || ans === "correct")) {
        correctCount++;
      }
    }
  });

  const accuracy = questions.length ? Math.round((correctCount / questions.length) * 100) : 0;

  if (req.user) {
    req.user.score += correctCount * 5;
    await req.user.save();
  }

  res.json({ correctCount, total: questions.length, accuracy });
}
