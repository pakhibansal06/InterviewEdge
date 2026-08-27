import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
  { id: String, text: String },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  { input: String, expectedOutput: String },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    topic: { type: String, required: true },
    category: { type: String, default: "" },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Easy" },
    description: { type: String, default: "" },
    answer: { type: String, default: "" },
    example: { type: String, default: "" },

    // DSA-specific
    starterCode: {
      cpp: { type: String, default: "" },
      javascript: { type: String, default: "" },
      python: { type: String, default: "" }
    },
    testCases: [testCaseSchema],
    hiddenTestCases: { type: [testCaseSchema], select: false },
    expectedOutput: { type: String, default: "" },

    // SQL-specific
    schema: { type: String, default: "" },
    expectedQueryResult: { type: String, default: "" },

    // MCQ-specific (CS Fundamentals)
    prompt: { type: String, default: "" },
    options: [optionSchema],
    correctOptionId: { type: String, default: "" },

    points: { type: Number, default: 10 }
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);
