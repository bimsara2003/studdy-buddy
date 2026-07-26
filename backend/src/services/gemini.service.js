import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL = "gemini-2.5-flash";

/**
 * Generate a simplified explanation of the given text.
 */
export const generateExplanation = async (text) => {
  const prompt = `You are an expert tutor. A student has given you the following text and needs a clear, simple explanation.

Instructions:
- Break down the content into easy-to-understand language
- Use analogies and real-world examples where helpful
- Use bullet points and headings for structure
- Keep it concise but thorough
- Use markdown formatting

Text to explain:
"""
${text}
"""

Provide the simplified explanation:`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
  });

  return response.text;
};

/**
 * Generate quiz questions from the given text.
 * Returns a JSON array of question objects.
 */
export const generateQuiz = async (text, numQuestions = 5) => {
  const prompt = `You are an expert quiz creator. Generate exactly ${numQuestions} multiple-choice quiz questions based on the following text.

Instructions:
- Create questions that test understanding, not just memorization
- Each question should have exactly 4 options
- Include a brief explanation for each correct answer
- Return ONLY a valid JSON array, no other text

Required JSON format:
[
  {
    "question": "What is...?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Brief explanation of why this is correct"
  }
]

Text to create quiz from:
"""
${text}
"""

Return ONLY the JSON array:`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
  });

  const raw = response.text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(raw);
};

/**
 * Generate flashcards from the given text.
 * Returns a JSON array of {front, back} objects.
 */
export const generateFlashcards = async (text, numCards = 8) => {
  const prompt = `You are an expert flashcard creator. Generate exactly ${numCards} flashcards based on the following text.

Instructions:
- Front side: A key term, concept, or question
- Back side: A clear, concise definition or answer
- Cover the most important concepts from the text
- Return ONLY a valid JSON array, no other text

Required JSON format:
[
  {
    "front": "Term or question",
    "back": "Definition or answer"
  }
]

Text to create flashcards from:
"""
${text}
"""

Return ONLY the JSON array:`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
  });

  const raw = response.text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(raw);
};

/**
 * Generate a title/summary for the study session.
 */
export const generateTitle = async (text) => {
  const prompt = `Generate a short, descriptive title (max 8 words) for study material about the following text. Return ONLY the title, no quotes, no extra text.

Text:
"""
${text.substring(0, 500)}
"""`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
  });

  return response.text.trim();
};
