import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    questionTitle: { type: String, default: "" },
    code: { type: String, default: "" },
    language: { type: String, default: "" },
    correct: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Submission", submissionSchema);
