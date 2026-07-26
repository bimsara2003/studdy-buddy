import { z } from "zod/v4";
import StudySession from "../models/StudySession.js";
import {
  generateExplanation,
  generateQuiz,
  generateFlashcards,
  generateTitle,
} from "../services/gemini.service.js";

// Validation schema for text input
const textSchema = z.object({
  text: z
    .string()
    .min(20, "Text must be at least 20 characters")
    .max(50000, "Text must be under 50,000 characters"),
});

/**
 * POST /api/study/explain
 * Paste text → get simplified explanation
 */
export const explain = async (req, res) => {
  try {
    const { text } = textSchema.parse(req.body);
    const explanation = await generateExplanation(text);

    res.json({
      success: true,
      explanation,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues[0].message,
      });
    }
    console.error("Explain error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate explanation. Please try again.",
    });
  }
};

/**
 * POST /api/study/quiz
 * Paste text → get quiz questions
 */
export const quiz = async (req, res) => {
  try {
    const { text } = textSchema.parse(req.body);
    const quizQuestions = await generateQuiz(text);

    res.json({
      success: true,
      quizQuestions,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues[0].message,
      });
    }
    console.error("Quiz error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate quiz. Please try again.",
    });
  }
};

/**
 * POST /api/study/flashcards
 * Paste text → get flashcards
 */
export const flashcards = async (req, res) => {
  try {
    const { text } = textSchema.parse(req.body);
    const cards = await generateFlashcards(text);

    res.json({
      success: true,
      flashcards: cards,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues[0].message,
      });
    }
    console.error("Flashcards error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate flashcards. Please try again.",
    });
  }
};

/**
 * POST /api/study/full
 * Paste text → get explanation + quiz + flashcards + save to DB
 */
export const fullAnalysis = async (req, res) => {
  try {
    const { text } = textSchema.parse(req.body);

    // Run all AI calls in parallel for speed
    const [explanation, quizQuestions, cards, title] = await Promise.all([
      generateExplanation(text),
      generateQuiz(text),
      generateFlashcards(text),
      generateTitle(text),
    ]);

    // Save to DB if user is authenticated
    let sessionId = null;
    if (req.user) {
      const session = await StudySession.create({
        userId: req.user.id,
        title,
        originalText: text,
        explanation,
        quizQuestions,
        flashcards: cards,
      });
      sessionId = session._id;
    }

    res.json({
      success: true,
      sessionId,
      title,
      explanation,
      quizQuestions,
      flashcards: cards,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues[0].message,
      });
    }
    console.error("Full analysis error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to analyze text. Please try again.",
    });
  }
};

/**
 * GET /api/study/history
 * Get user's past study sessions (requires auth)
 */
export const getHistory = async (req, res) => {
  try {
    const sessions = await StudySession.find({ userId: req.user.id })
      .select("title createdAt quizQuestions flashcards")
      .sort({ createdAt: -1 })
      .limit(20);

    // Add counts for a cleaner response
    const history = sessions.map((s) => ({
      id: s._id,
      title: s.title,
      createdAt: s.createdAt,
      quizCount: s.quizQuestions.length,
      flashcardCount: s.flashcards.length,
    }));

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("History error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch history.",
    });
  }
};

/**
 * GET /api/study/session/:id
 * Get a single study session by ID (requires auth)
 */
export const getSession = async (req, res) => {
  try {
    const session = await StudySession.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found.",
      });
    }

    res.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error("Get session error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch session.",
    });
  }
};
