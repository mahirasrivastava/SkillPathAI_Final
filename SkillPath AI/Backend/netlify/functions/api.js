import express from "express";
import serverless from "serverless-http";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import userRoutes from "../../routes/userRoutes.js";
import profileRoutes from "../../routes/profileRoutes.js";
import aiRoutes from "../../routes/aiRoutes.js";
import roadmapRoutes from "../../routes/roadmapRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Serverless functions are stateless between cold starts, but a warm
// function instance can be reused across requests. Cache the connection
// promise so we don't reconnect to MongoDB on every single request.
let connectionPromise = null;
function ensureDbConnected() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  return connectionPromise;
}

app.use(async (req, res, next) => {
  try {
    await ensureDbConnected();
    next();
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.use("/api/users", userRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/roadmap", roadmapRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "SkillPath AI API is running",
  });
});

export const handler = serverless(app);
