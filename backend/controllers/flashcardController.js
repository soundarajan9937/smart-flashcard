import { generateId, readStore, updateStore } from '../utils/fileStore.js';

// @desc    Create a new flashcard manually
// @route   POST /api/flashcards
// @access  Public
export const createFlashcard = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { subject, topic, question, answer } = req.body;

    if (!subject || !topic || !question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Please provide subject, topic, question, and answer.',
      });
    }

    const flashcard = updateStore((store) => {
      const now = new Date().toISOString();
      const questionId = generateId();

      const newQuestion = {
        _id: questionId,
        clientId,
        subject: subject.trim(),
        topic: topic.trim(),
        question: question.trim(),
        options: [
          answer.trim(),
          'None of the mentioned statements',
          'Inverse or opposing condition',
          'Alternative perspective',
        ],
        correctAnswer: answer.trim(),
        explanation: `Correct answer according to your flashcard notes: ${answer.trim()}`,
        difficulty: 'Medium',
        source: 'Manual',
        createdAt: now,
        updatedAt: now,
      };
      store.questions.push(newQuestion);

      const card = {
        _id: generateId(),
        clientId,
        questionId,
        subject: subject.trim(),
        topic: topic.trim(),
        question: question.trim(),
        answer: answer.trim(),
        isMastered: false,
        createdAt: now,
        updatedAt: now,
      };
      store.flashcards.push(card);
      return card;
    });

    res.status(201).json({
      success: true,
      message: 'Flashcard created successfully!',
      data: flashcard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all flashcards for the visitor
// @route   GET /api/flashcards
// @access  Public
export const getFlashcards = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { subject, topic, search } = req.query;
    const store = readStore();

    let flashcards = store.flashcards.filter((f) => f.clientId === clientId);

    if (subject && subject !== 'All') {
      const target = subject.trim().toLowerCase();
      flashcards = flashcards.filter((f) => (f.subject || '').toLowerCase() === target);
    }

    if (topic && topic !== 'All') {
      const target = topic.trim().toLowerCase();
      flashcards = flashcards.filter((f) => (f.topic || '').toLowerCase() === target);
    }

    if (search && search.trim() !== '') {
      const term = search.trim().toLowerCase();
      flashcards = flashcards.filter(
        (f) =>
          (f.question || '').toLowerCase().includes(term) ||
          (f.answer || '').toLowerCase().includes(term) ||
          (f.topic || '').toLowerCase().includes(term) ||
          (f.subject || '').toLowerCase().includes(term)
      );
    }

    flashcards.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      count: flashcards.length,
      data: flashcards,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single flashcard by ID
// @route   GET /api/flashcards/:id
// @access  Public
export const getFlashcardById = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { id } = req.params;
    const store = readStore();

    const flashcard = store.flashcards.find((f) => f._id === id && f.clientId === clientId);
    if (!flashcard) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: flashcard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a flashcard
// @route   PUT /api/flashcards/:id
// @access  Public
export const updateFlashcard = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { id } = req.params;
    const { subject, topic, question, answer, isMastered } = req.body;

    const updated = updateStore((store) => {
      const flashcard = store.flashcards.find((f) => f._id === id && f.clientId === clientId);
      if (!flashcard) return null;

      if (subject) flashcard.subject = subject.trim();
      if (topic) flashcard.topic = topic.trim();
      if (question) flashcard.question = question.trim();
      if (answer) flashcard.answer = answer.trim();
      if (typeof isMastered === 'boolean') flashcard.isMastered = isMastered;
      flashcard.updatedAt = new Date().toISOString();

      if (flashcard.questionId) {
        const linkedQ = store.questions.find(
          (q) => q._id === flashcard.questionId && q.clientId === clientId
        );
        if (linkedQ) {
          linkedQ.subject = flashcard.subject;
          linkedQ.topic = flashcard.topic;
          linkedQ.question = flashcard.question;
          linkedQ.correctAnswer = flashcard.answer;
          linkedQ.updatedAt = flashcard.updatedAt;
        }
      }

      return flashcard;
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Flashcard updated successfully!',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a flashcard
// @route   DELETE /api/flashcards/:id
// @access  Public
export const deleteFlashcard = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const { id } = req.params;

    const deleted = updateStore((store) => {
      const idx = store.flashcards.findIndex((f) => f._id === id && f.clientId === clientId);
      if (idx === -1) return null;
      const [removed] = store.flashcards.splice(idx, 1);
      if (removed.questionId) {
        store.questions = store.questions.filter(
          (q) => !(q._id === removed.questionId && q.clientId === clientId)
        );
      }
      return removed;
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Flashcard not found or already deleted.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Flashcard deleted successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get distinct subjects and topics for visitor's collection
// @route   GET /api/flashcards/filters
// @access  Public
export const getFilterOptions = (req, res, next) => {
  try {
    const clientId = req.clientId;
    const store = readStore();

    const userCards = store.flashcards.filter((f) => f.clientId === clientId);
    const userQuestions = store.questions.filter((q) => q.clientId === clientId);

    const subjectSet = new Set();
    const topicSet = new Set();

    for (const item of [...userCards, ...userQuestions]) {
      if (item.subject) subjectSet.add(item.subject);
      if (item.topic) topicSet.add(item.topic);
    }

    res.status(200).json({
      success: true,
      subjects: Array.from(subjectSet).sort(),
      topics: Array.from(topicSet).sort(),
    });
  } catch (error) {
    next(error);
  }
};
