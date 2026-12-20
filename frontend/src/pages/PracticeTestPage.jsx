import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Play,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Layers,
  Send,
  RotateCcw
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import Modal from '../components/Modal';

const PracticeTestPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  // Test setup states
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [questionCount, setQuestionCount] = useState(5);

  // Active Test states
  const [testActive, setTestActive] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState({}); // { [qId]: selectedOption }
  const [revealedExplanations, setRevealedExplanations] = useState({}); // { [qId]: boolean }
  
  // Loading & Submitting
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isConfirmSubmitOpen, setIsConfirmSubmitOpen] = useState(false);

  // Fetch filter options from saved flashcards/questions
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await api.get('/flashcards/filters');
        if (res.data) {
          setSubjects(res.data.subjects || []);
          setTopics(res.data.topics || []);
        }
      } catch (err) {
        console.error('[Fetch filter options error]:', err.message);
      }
    };
    fetchOptions();
  }, []);

  // Start Test
  const handleStartTest = async (e) => {
    if (e) e.preventDefault();

    try {
      setLoading(true);
      const params = { count: questionCount };
      if (selectedSubject !== 'All') params.subject = selectedSubject;
      if (selectedTopic !== 'All') params.topic = selectedTopic;

      const res = await api.get('/tests/practice-questions', { params });
      if (res.data && res.data.data && res.data.data.length > 0) {
        setQuestions(res.data.data);
        setCurrentIndex(0);
        setStudentAnswers({});
        setRevealedExplanations({});
        setTestActive(true);
      } else {
        addToast({
          type: 'warning',
          title: 'No Questions Found',
          message: 'No saved questions match your selection. Generate questions with AI first.',
        });
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error Starting Test',
        message: err.message || 'Could not retrieve practice questions.',
      });
    } finally {
      setLoading(false);
    }
  };

  // Select Option on current question
  const handleSelectOption = (qId, option) => {
    // Save selected answer and automatically reveal immediate feedback as required
    setStudentAnswers((prev) => ({ ...prev, [qId]: option }));
    setRevealedExplanations((prev) => ({ ...prev, [qId]: true }));
  };

  // Navigation
  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex - 1 >= 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // Submit Test to backend for strict DB evaluation
  const handleFinalSubmit = async () => {
    setIsConfirmSubmitOpen(false);

    try {
      setSubmitting(true);
      const payload = {
        subject: selectedSubject !== 'All' ? selectedSubject : 'General Knowledge',
        topic: selectedTopic !== 'All' ? selectedTopic : 'Practice Quiz',
        answers: questions.map((q) => ({
          questionId: q._id,
          selectedAnswer: studentAnswers[q._id] || '',
        })),
      };

      const res = await api.post('/tests/submit', payload);

      if (res.data && res.data.data) {
        addToast({
          type: 'success',
          title: 'Test Completed!',
          message: `Your score: ${res.data.data.score}/${res.data.data.totalQuestions} (${res.data.data.percentage}%)`,
        });
        navigate(`/results/${res.data.data._id}`);
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Could not submit your test. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(studentAnswers).length;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
          Interactive Practice Test
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Evaluate your retention with database-verified multiple choice testing and instant answer feedback.
        </p>
      </div>

      {!testActive ? (
        /* ==================== TEST SETUP MODE ==================== */
        <div
          style={{
            maxWidth: '680px',
            background: '#ffffff',
            borderRadius: '24px',
            padding: '2.5rem',
            border: '1px solid #e2e8f0',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <GraduationCap size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                Configure Your Practice Session
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Questions will be drawn directly from your saved questions & flashcard decks
              </p>
            </div>
          </div>

          <form onSubmit={handleStartTest} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Subject Dropdown */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  outline: 'none',
                  fontSize: '0.95rem',
                  background: '#ffffff',
                }}
              >
                <option value="All">All Saved Subjects</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Dropdown */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                Select Topic
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  outline: 'none',
                  fontSize: '0.95rem',
                  background: '#ffffff',
                }}
              >
                <option value="All">All Saved Topics</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Number of Questions */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                Number of Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  outline: 'none',
                  fontSize: '0.95rem',
                  background: '#ffffff',
                }}
              >
                <option value={3}>3 Questions (Quick Sprint)</option>
                <option value={5}>5 Questions (Standard Practice)</option>
                <option value={10}>10 Questions (Comprehensive Test)</option>
                <option value={15}>15 Questions (Deep Review)</option>
              </select>
            </div>

            {/* Start Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '1rem',
                padding: '0.9rem',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(6, 182, 212, 0.35)',
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              <Play size={18} />
              {loading ? 'Preparing Test...' : 'Start Practice Test'}
            </button>
          </form>
        </div>
      ) : (
        /* ==================== ACTIVE TEST RUNNER ==================== */
        <div style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Progress & Top Bar */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '1.25rem 1.5rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
              }}
            >
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#06b6d4', textTransform: 'uppercase' }}>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#64748b', marginLeft: '0.75rem' }}>
                  ({answeredCount} of {questions.length} answered)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsConfirmSubmitOpen(true)}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: '8px',
                  background: '#10b981',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  cursor: 'pointer',
                }}
              >
                <Send size={14} /> Submit Test
              </button>
            </div>

            {/* Visual Progress Bar */}
            <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${((currentIndex + 1) / questions.length) * 100}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 100%)',
                  borderRadius: '4px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* Current Question Card */}
          {questions[currentIndex] && (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '24px',
                padding: '2rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
              }}
            >
              {/* Question metadata badge */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span
                  style={{
                    background: '#e0f2fe',
                    color: '#0369a1',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    padding: '3px 10px',
                    borderRadius: '8px',
                    textTransform: 'uppercase',
                  }}
                >
                  {questions[currentIndex].subject}
                </span>
                <span
                  style={{
                    background: '#f1f5f9',
                    color: '#475569',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    padding: '3px 10px',
                    borderRadius: '8px',
                  }}
                >
                  {questions[currentIndex].topic}
                </span>
              </div>

              {/* Question Text */}
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                {questions[currentIndex].question}
              </h3>

              {/* 4 Interactive Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {questions[currentIndex].options.map((option, optIdx) => {
                  const qId = questions[currentIndex]._id;
                  const selected = studentAnswers[qId] === option;
                  const isRevealed = revealedExplanations[qId];
                  const isCorrect =
                    option.trim().toLowerCase() ===
                    (questions[currentIndex].correctAnswer || '').trim().toLowerCase();

                  let border = '1px solid #cbd5e1';
                  let bg = '#ffffff';
                  let textColor = '#1e293b';

                  if (isRevealed) {
                    if (isCorrect) {
                      border = '2px solid #10b981';
                      bg = '#ecfdf5';
                      textColor = '#065f46';
                    } else if (selected && !isCorrect) {
                      border = '2px solid #ef4444';
                      bg = '#fef2f2';
                      textColor = '#991b1b';
                    }
                  } else if (selected) {
                    border = '2px solid #3b82f6';
                    bg = '#eff6ff';
                  }

                  const optionLetters = ['A', 'B', 'C', 'D'];

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(qId, option)}
                      style={{
                        padding: '1rem 1.25rem',
                        borderRadius: '12px',
                        border,
                        background: bg,
                        color: textColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            background: isRevealed && isCorrect ? '#10b981' : '#f1f5f9',
                            color: isRevealed && isCorrect ? '#ffffff' : '#475569',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                          }}
                        >
                          {optionLetters[optIdx]}
                        </span>
                        <span style={{ fontSize: '0.95rem', fontWeight: selected ? 600 : 400 }}>
                          {option}
                        </span>
                      </div>

                      {/* Instant validation badge icon */}
                      {isRevealed && isCorrect && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: 600, fontSize: '0.8rem' }}>
                          <CheckCircle2 size={18} /> Correct
                        </div>
                      )}
                      {isRevealed && selected && !isCorrect && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontWeight: 600, fontSize: '0.8rem' }}>
                          <XCircle size={18} /> Incorrect
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation Box (Feature 3 Requirement) */}
              {revealedExplanations[questions[currentIndex]._id] && (
                <div
                  className="animate-slide-down"
                  style={{
                    background: '#f8fafc',
                    borderRadius: '14px',
                    padding: '1.25rem',
                    borderLeft: '4px solid #10b981',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#065f46', marginBottom: '0.35rem' }}>
                    Correct Answer: {questions[currentIndex].correctAnswer}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
                    <strong>Explanation: </strong>
                    {questions[currentIndex].explanation ||
                      'The answer shown above corresponds to your verified curriculum notes.'}
                  </div>
                </div>
              )}

              {/* Prev / Next Question Navigation */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '1rem',
                  borderTop: '1px solid #e2e8f0',
                }}
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.65rem 1.25rem',
                    borderRadius: '10px',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#334155',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                    opacity: currentIndex === 0 ? 0.5 : 1,
                  }}
                >
                  <ChevronLeft size={18} /> Previous Question
                </button>

                {currentIndex + 1 < questions.length ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.65rem 1.25rem',
                      borderRadius: '10px',
                      background: '#3b82f6',
                      color: '#ffffff',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    Next Question <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsConfirmSubmitOpen(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.65rem 1.5rem',
                      borderRadius: '10px',
                      background: '#10b981',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    Finish & Submit Test <CheckCircle2 size={18} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Submit Confirmation Modal */}
      <Modal
        isOpen={isConfirmSubmitOpen}
        onClose={() => setIsConfirmSubmitOpen(false)}
        title="Submit Practice Test"
        maxWidth="460px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.5 }}>
            You have answered <strong>{answeredCount}</strong> of{' '}
            <strong>{questions.length}</strong> questions. Are you ready to submit your test for official evaluation?
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setIsConfirmSubmitOpen(false)}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: '#f1f5f9',
                color: '#475569',
                fontWeight: 600,
              }}
            >
              Continue Test
            </button>
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={submitting}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: '10px',
                background: '#10b981',
                color: '#ffffff',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Evaluating...' : 'Yes, Submit Test'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PracticeTestPage;

