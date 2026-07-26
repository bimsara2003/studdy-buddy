import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/auth.routes.js";
import studyRoutes from "./src/routes/study.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// --------------- Middleware ---------------
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// --------------- Routes ---------------
app.get("/", (req, res) => {
  res.json({ message: "📚 Study Buddy API is running!" });
});

app.use("/api/auth", authRoutes);
app.use("/api/study", studyRoutes);

// --------------- Error Handler ---------------
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// --------------- Start Server ---------------
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
}).catch((err) => {
  console.error("Failed to start server:", err.message);
});
