import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import {
  explain,
  quiz,
  flashcards,
  fullAnalysis,
  getHistory,
  getSession,
} from "../controllers/study.controller.js";

const router = Router();

// Optional auth middleware — attaches req.user if token exists, but doesn't block
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }
  // If token is present, run the full auth middleware
  authMiddleware(req, res, next);
};

// Public AI endpoints (work without login, save if logged in)
router.post("/explain", aiLimiter, optionalAuth, explain);
router.post("/quiz", aiLimiter, optionalAuth, quiz);
router.post("/flashcards", aiLimiter, optionalAuth, flashcards);
router.post("/full", aiLimiter, optionalAuth, fullAnalysis);

// Protected endpoints (require login)
router.get("/history", authMiddleware, getHistory);
router.get("/session/:id", authMiddleware, getSession);

export default router;
