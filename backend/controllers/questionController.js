import { generateId, readStore, updateStore } from '../utils/fileStore.js';

// @desc    Save selected questions to visitor's collection
// @route   POST /api/questions
// @access  Public
export const saveQuestions = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { questions, createFlashcards = true } = req.body;

    if (!questions || (!Array.isArray(questions) && typeof questions !== 'object')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide question(s) to save.',
      });
    }

    const itemsToProcess = Array.isArray(questions) ? questions : [questions];
    if (itemsToProcess.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No questions provided in list.',
      });
    }

    const savedQuestions = [];
    const duplicateQuestions = [];

    updateStore((store) => {
      const now = new Date().toISOString();

      for (const item of itemsToProcess) {
        if (!item?.question || !item?.correctAnswer) continue;
        const normalizedText = item.question.trim().toLowerCase();

        const existing = store.questions.find(
          (q) => q.clientId === clientId && q.question.trim().toLowerCase() === normalizedText
        );

        if (existing) {
          duplicateQuestions.push(item.question);
          continue;
        }

        const newQuestion = {
          _id: generateId(),
          clientId,
          subject: item.subject ? item.subject.trim() : 'General',
          topic: item.topic ? item.topic.trim() : 'General Knowledge',
          question: item.question.trim(),
          options: Array.isArray(item.options) ? item.options : [],
          correctAnswer: item.correctAnswer.trim(),
          explanation: item.explanation ? item.explanation.trim() : 'No explanation provided.',
          difficulty: ['Easy', 'Medium', 'Hard'].includes(item.difficulty)
            ? item.difficulty
            : 'Medium',
          source: item.source === 'Manual' ? 'Manual' : 'AI',
          createdAt: now,
          updatedAt: now,
        };

        store.questions.push(newQuestion);
        savedQuestions.push(newQuestion);

        if (createFlashcards) {
          store.flashcards.push({
            _id: generateId(),
            clientId,
            questionId: newQuestion._id,
            subject: newQuestion.subject,
            topic: newQuestion.topic,
            question: newQuestion.question,
            answer:
              newQuestion.correctAnswer +
              (newQuestion.explanation ? `\n\nExplanation: ${newQuestion.explanation}` : ''),
            isMastered: false,
            createdAt: now,
            updatedAt: now,
          });
        }
      }
    });

    res.status(201).json({
      success: true,
      message: `Successfully saved ${savedQuestions.length} question(s)${
        duplicateQuestions.length > 0 ? ` (${duplicateQuestions.length} duplicates skipped)` : ''
      }.`,
      savedCount: savedQuestions.length,
      duplicateCount: duplicateQuestions.length,
      data: savedQuestions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get visitor's saved questions
// @route   GET /api/questions
// @access  Public
export const getQuestions = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { subject, topic, difficulty, search } = req.query;
    const store = readStore();

    let questions = store.questions.filter((q) => q.clientId === clientId);

    if (subject && subject !== 'All') {
      const target = subject.trim().toLowerCase();
      questions = questions.filter((q) => (q.subject || '').toLowerCase() === target);
    }

    if (topic && topic !== 'All') {
      const target = topic.trim().toLowerCase();
      questions = questions.filter((q) => (q.topic || '').toLowerCase() === target);
    }

    if (difficulty && difficulty !== 'All') {
      questions = questions.filter((q) => q.difficulty === difficulty);
    }

    if (search && search.trim() !== '') {
      const term = search.trim().toLowerCase();
      questions = questions.filter(
        (q) =>
          (q.question || '').toLowerCase().includes(term) ||
          (q.topic || '').toLowerCase().includes(term) ||
          (q.subject || '').toLowerCase().includes(term)
      );
    }

    questions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a saved question
// @route   PUT /api/questions/:id
// @access  Public
export const updateQuestion = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { id } = req.params;
    const { subject, topic, question: qText, options, correctAnswer, explanation, difficulty } = req.body;

    const updated = updateStore((store) => {
      const question = store.questions.find((q) => q._id === id && q.clientId === clientId);
      if (!question) return null;

      if (subject) question.subject = subject.trim();
      if (topic) question.topic = topic.trim();
      if (qText) question.question = qText.trim();
      if (options && Array.isArray(options)) question.options = options;
      if (correctAnswer) question.correctAnswer = correctAnswer.trim();
      if (explanation) question.explanation = explanation.trim();
      if (difficulty && ['Easy', 'Medium', 'Hard'].includes(difficulty)) {
        question.difficulty = difficulty;
      }
      question.updatedAt = new Date().toISOString();

      const linkedCard = store.flashcards.find(
        (f) => f.questionId === question._id && f.clientId === clientId
      );
      if (linkedCard) {
        linkedCard.subject = question.subject;
        linkedCard.topic = question.topic;
        linkedCard.question = question.question;
        linkedCard.answer =
          question.correctAnswer +
          (question.explanation ? `\n\nExplanation: ${question.explanation}` : '');
        linkedCard.updatedAt = question.updatedAt;
      }

      return question;
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Question not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Question updated successfully!',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a saved question
// @route   DELETE /api/questions/:id
// @access  Public
export const deleteQuestion = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { id } = req.params;

    const removed = updateStore((store) => {
      const idx = store.questions.findIndex((q) => q._id === id && q.clientId === clientId);
      if (idx === -1) return false;
      store.questions.splice(idx, 1);
      store.flashcards = store.flashcards.filter(
        (f) => !(f.questionId === id && f.clientId === clientId)
      );
      return true;
    });

    if (!removed) {
      return res.status(404).json({
        success: false,
        message: 'Question not found or already deleted.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully!',
    });
  } catch (error) {
    next(error);
  }
};
