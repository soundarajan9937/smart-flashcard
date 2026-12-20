import { readStore, updateStore, getOrCreateProfile } from '../utils/fileStore.js';

// @desc    Get visitor profile & learning summary (no login required)
// @route   GET /api/profile
// @access  Public
export const getProfile = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const profile = getOrCreateProfile(clientId);
    const store = readStore();

    const flashcardCount = store.flashcards.filter((f) => f.clientId === clientId).length;
    const questionCount = store.questions.filter((q) => q.clientId === clientId).length;
    const testCount = store.testAttempts.filter((t) => t.clientId === clientId).length;

    res.status(200).json({
      success: true,
      profile,
      stats: {
        flashcardCount,
        questionCount,
        testCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update visitor display name & daily study goal
// @route   PUT /api/profile
// @access  Public
export const updateProfile = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { name, dailyGoal } = req.body;

    const updated = updateStore((store) => {
      const current = store.profiles[clientId] || {
        clientId,
        name: 'Learner',
        dailyGoal: 10,
        createdAt: new Date().toISOString(),
      };

      if (typeof name === 'string' && name.trim().length > 0) {
        current.name = name.trim().slice(0, 60);
      }
      if (dailyGoal !== undefined) {
        const parsed = parseInt(dailyGoal, 10);
        if (!Number.isNaN(parsed)) {
          current.dailyGoal = Math.min(Math.max(parsed, 1), 200);
        }
      }
      current.updatedAt = new Date().toISOString();
      store.profiles[clientId] = current;
      return current;
    });

    res.status(200).json({
      success: true,
      message: 'Preferences saved!',
      profile: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear only this visitor's saved flashcards, questions, and history
// @route   DELETE /api/profile/reset-data
// @access  Public
export const resetMyData = (req, res, next) => {
  try {
    const clientId = req.clientId;

    updateStore((store) => {
      store.questions = store.questions.filter((q) => q.clientId !== clientId);
      store.flashcards = store.flashcards.filter((f) => f.clientId !== clientId);
      store.testAttempts = store.testAttempts.filter((t) => t.clientId !== clientId);
    });

    res.status(200).json({
      success: true,
      message: 'Your saved flashcards, questions, and test history have been cleared.',
    });
  } catch (error) {
    next(error);
  }
};
