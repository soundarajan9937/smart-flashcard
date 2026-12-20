import { generateQuestionsWithGemini } from '../services/geminiService.js';

// @desc    Generate AI-powered questions
// @route   POST /api/ai/generate
// @access  Public
export const generateQuestions = async (req, res, next) => {
  try {
    const { subject, topic, difficulty = 'Medium', count = 5 } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({
        success: false,
        message: 'Subject and topic are required to generate questions.',
      });
    }

    const questionCount = Math.min(Math.max(parseInt(count, 10) || 5, 1), 20);

    const questions = await generateQuestionsWithGemini({
      subject: subject.trim(),
      topic: topic.trim(),
      difficulty,
      count: questionCount,
    });

    res.status(200).json({
      success: true,
      message: `Successfully generated ${questions.length} questions.`,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};
