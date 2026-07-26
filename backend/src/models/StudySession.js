import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (v) => v.length >= 2 && v.length <= 6,
        message: "Quiz must have between 2 and 6 options",
      },
    },
    correctAnswer: {
      type: Number,
      required: true,
    },
    explanation: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const flashcardSchema = new mongoose.Schema(
  {
    front: {
      type: String,
      required: true,
    },
    back: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const studySessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    originalText: {
      type: String,
      required: true,
    },
    explanation: {
      type: String,
      default: "",
    },
    quizQuestions: {
      type: [quizQuestionSchema],
      default: [],
    },
    flashcards: {
      type: [flashcardSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for fast history queries (user's sessions sorted by date)
studySessionSchema.index({ userId: 1, createdAt: -1 });

const StudySession = mongoose.model("StudySession", studySessionSchema);

export default StudySession;
