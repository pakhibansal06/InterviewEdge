import mongoose from "mongoose";
import dns from "dns";

// Fix Node.js DNS resolution issues on Windows for mongodb+srv://
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (e) {
  // fallback if custom DNS set fails
}

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/interview_platform";
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("Primary MongoDB connection error:", err.message);
    if (uri !== "mongodb://127.0.0.1:27017/interview_platform") {
      console.log("Attempting fallback to local MongoDB (mongodb://127.0.0.1:27017/interview_platform)...");
      try {
        await mongoose.connect("mongodb://127.0.0.1:27017/interview_platform");
        console.log("MongoDB connected to local instance");
        return;
      } catch (localErr) {
        console.error("Local MongoDB connection also failed:", localErr.message);
      }
    }
    process.exit(1);
  }
}
