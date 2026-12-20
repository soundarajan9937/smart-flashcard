import { generateId, readStore, updateStore } from '../utils/fileStore.js';

// @desc    Get questions for Practice Test
// @route   GET /api/tests/practice-questions
// @access  Public
export const getPracticeQuestions = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { subject, topic, count = 10 } = req.query;
    const store = readStore();

    const matchesFilter = (item) => {
      if (item.clientId !== clientId) return false;
      if (subject && subject !== 'All' && (item.subject || '').toLowerCase() !== subject.trim().toLowerCase()) {
        return false;
      }
      if (topic && topic !== 'All' && (item.topic || '').toLowerCase() !== topic.trim().toLowerCase()) {
        return false;
      }
      return true;
    };

    const maxQuestions = Math.max(parseInt(count, 10) || 10, 1);

    let questions = store.questions.filter(matchesFilter);

    if (questions.length === 0) {
      const flashcards = store.flashcards.filter(matchesFilter);
      if (flashcards.length > 0) {
        questions = flashcards.map((f) => ({
          _id: f._id,
          subject: f.subject,
          topic: f.topic,
          question: f.question,
          options: [
            f.answer,
            'None of the mentioned statements',
            'Opposing statement or inverse logic',
            'Alternative concept',
          ],
          correctAnswer: f.answer,
          explanation: `Direct answer from your flashcards: ${f.answer}`,
          difficulty: 'Medium',
        }));
      }
    }

    if (questions.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          'No saved questions or flashcards found for this selection. Please generate questions or add flashcards first.',
      });
    }

    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, maxQuestions);

    res.status(200).json({
      success: true,
      count: selected.length,
      data: selected,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit Practice Test & evaluate strictly against saved records
// @route   POST /api/tests/submit
// @access  Public
export const submitTest = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { subject = 'General', topic = 'General', answers } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No answers provided for evaluation.',
      });
    }

    const store = readStore();
    let correctCount = 0;
    const detailedAnswers = [];

    for (const item of answers) {
      const { questionId, selectedAnswer } = item;

      let saved = store.questions.find((q) => q._id === questionId && q.clientId === clientId);
      if (!saved) {
        saved = store.flashcards.find((f) => f._id === questionId && f.clientId === clientId);
      }

      if (saved) {
        const correct = saved.correctAnswer || saved.answer || '';
        const explanation = saved.explanation || `The correct answer is: ${correct}`;
        const isCorrect =
          typeof selectedAnswer === 'string' &&
          selectedAnswer.trim().toLowerCase() === correct.trim().toLowerCase();

        if (isCorrect) correctCount++;

        detailedAnswers.push({
          questionId: saved._id,
          question: saved.question,
          options: saved.options || [correct],
          selectedAnswer: selectedAnswer || '',
          correctAnswer: correct,
          isCorrect,
          explanation,
        });
      } else {
        detailedAnswers.push({
          questionId,
          question: item.question || 'Question',
          options: item.options || [],
          selectedAnswer: selectedAnswer || '',
          correctAnswer: item.correctAnswer || 'Unknown',
          isCorrect: false,
          explanation: item.explanation || 'Question details unavailable.',
        });
      }
    }

    const totalQuestions = detailedAnswers.length;
    const wrongCount = totalQuestions - correctCount;
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    let performanceMessage = 'Great effort!';
    if (percentage >= 90) {
      performanceMessage = 'Outstanding Mastery! You demonstrated exceptional understanding of the material!';
    } else if (percentage >= 75) {
      performanceMessage = 'Great Job! You have a solid grasp of this topic with high proficiency.';
    } else if (percentage >= 50) {
      performanceMessage = 'Good Attempt! Review the flashcards and explanations to solidify your knowledge.';
    } else {
      performanceMessage = 'Keep Practicing! Read the detailed explanations below and retake the test to improve.';
    }

    const now = new Date().toISOString();
    const testAttempt = {
      _id: generateId(),
      clientId,
      subject,
      topic,
      totalQuestions,
      correctAnswers: correctCount,
      wrongAnswers: wrongCount,
      score: correctCount,
      percentage,
      performanceMessage,
      answers: detailedAnswers,
      createdAt: now,
      updatedAt: now,
    };

    updateStore((s) => {
      s.testAttempts.push(testAttempt);
    });

    res.status(201).json({
      success: true,
      message: 'Test submitted and evaluated successfully!',
      data: testAttempt,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get visitor test history
// @route   GET /api/tests/history
// @access  Public
export const getTestHistory = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const store = readStore();

    const tests = store.testAttempts
      .filter((t) => t.clientId === clientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(({ answers, ...rest }) => rest);

    res.status(200).json({
      success: true,
      count: tests.length,
      data: tests,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get specific test attempt by ID
// @route   GET /api/tests/:id
// @access  Public
export const getTestById = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { id } = req.params;
    const store = readStore();

    const test = store.testAttempts.find((t) => t._id === id && t.clientId === clientId);
    if (!test) {
      return res.status(404).json({
        success: false,
        message: 'Test results not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: test,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Dashboard statistics
// @route   GET /api/tests/dashboard-stats
// @access  Public
export const getDashboardStats = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const store = readStore();

    const totalFlashcards = store.flashcards.filter((f) => f.clientId === clientId).length;
    const totalQuestions = store.questions.filter((q) => q.clientId === clientId).length;
    const userTests = store.testAttempts
      .filter((t) => t.clientId === clientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const totalTests = userTests.length;
    const recentTests = userTests.slice(0, 5).map(({ answers, ...rest }) => rest);
    const averageScore =
      totalTests > 0
        ? Math.round(userTests.reduce((acc, curr) => acc + (curr.percentage || 0), 0) / totalTests)
        : 0;

    res.status(200).json({
      success: true,
      data: {
        totalFlashcards,
        totalQuestions,
        totalTests,
        averageScore,
        recentTests,
      },
    });
  } catch (error) {
    next(error);
  }
};
