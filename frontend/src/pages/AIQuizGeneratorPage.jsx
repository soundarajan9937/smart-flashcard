import React, { useState } from 'react';
import {
  Sparkles,
  CheckSquare,
  Square,
  Save,
  CheckCircle2,
  HelpCircle,
  AlertCircle,
  BookOpen,
  Sliders,
  ChevronDown,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const AIQuizGeneratorPage = () => {
  const [subject, setSubject] = useState('Computer Science');
  const [topic, setTopic] = useState('Java Inheritance');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questionCount, setQuestionCount] = useState(5);
  
  const [generating, setGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState(new Set());
  
  const [saving, setSaving] = useState(false);
  const [savedSuccessInfo, setSavedSuccessInfo] = useState(null);

  const { addToast } = useToast();

  const commonSubjects = [
    'Computer Science',
    'Mathematics',
    'Biology',
    'Physics',
    'Chemistry',
    'World History',
    'Literature',
    'Economics',
  ];

  const presets = [
    { subject: 'Computer Science', topic: 'Java Inheritance', difficulty: 'Easy', count: 5 },
    { subject: 'Computer Science', topic: 'Binary Search Trees', difficulty: 'Medium', count: 5 },
    { subject: 'Biology', topic: 'Photosynthesis & Cellular Respiration', difficulty: 'Medium', count: 5 },
    { subject: 'Physics', topic: 'Newton\'s Laws of Motion', difficulty: 'Easy', count: 5 },
  ];

  const handlePresetClick = (preset) => {
    setSubject(preset.subject);
    setTopic(preset.topic);
    setDifficulty(preset.difficulty);
    setQuestionCount(preset.count);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!subject.trim() || !topic.trim()) {
      addToast({
        type: 'warning',
        title: 'Input Missing',
        message: 'Please provide both a subject and a topic.',
      });
      return;
    }

    try {
      setGenerating(true);
      setSavedSuccessInfo(null);
      const res = await api.post('/ai/generate', {
        subject: subject.trim(),
        topic: topic.trim(),
        difficulty,
        count: questionCount,
      });

      if (res.data && res.data.data) {
        setGeneratedQuestions(res.data.data);
        // By default, select all questions for saving
        setSelectedIndices(new Set(res.data.data.map((_, i) => i)));
        addToast({
          type: 'success',
          title: 'Questions Generated!',
          message: `Generated ${res.data.data.length} questions for "${topic}".`,
        });
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Generation Failed',
        message: err.message || 'Could not generate questions. Please try again.',
      });
    } finally {
      setGenerating(false);
    }
  };

  const toggleSelectIndex = (idx) => {
    setSelectedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIndices.size === generatedQuestions.length) {
      setSelectedIndices(new Set());
    } else {
      setSelectedIndices(new Set(generatedQuestions.map((_, i) => i)));
    }
  };

  const handleSaveSelected = async () => {
    if (selectedIndices.size === 0) {
      addToast({
        type: 'warning',
        title: 'No Questions Selected',
        message: 'Please select at least one question to save.',
      });
      return;
    }

    const questionsToSave = Array.from(selectedIndices).map(
      (idx) => generatedQuestions[idx]
    );

    try {
      setSaving(true);
      const res = await api.post('/questions', {
        questions: questionsToSave,
        createFlashcards: true,
      });

      if (res.data) {
        setSavedSuccessInfo({
          savedCount: res.data.savedCount,
          duplicateCount: res.data.duplicateCount,
        });

        addToast({
          type: 'success',
          title: 'Saved Successfully!',
          message: res.data.message || 'Questions saved to your collection and flashcards.',
        });
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save Error',
        message: err.message || 'Failed to save questions to your collection.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
          AI Quiz Question Generator
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Harness the Google Gemini API to produce curriculum-accurate multiple choice questions, explanations, and flashcards.
        </p>
      </div>

      {/* Generator Configuration Card */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '2rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
        }}
      >
        {/* Preset quick pills */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Quick Starters:
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePresetClick(p)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: '20px',
                  background: '#f1f5f9',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  color: '#334155',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease',
                }}
                onMouseOver={(e) => (e.currentTarget.style.background = '#e2e8f0')}
                onMouseOut={(e) => (e.currentTarget.style.background = '#f1f5f9')}
              >
                {p.subject}: {p.topic} ({p.difficulty})
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleGenerate}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem',
              marginBottom: '1.5rem',
            }}
          >
            {/* Subject */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Computer Science"
                list="subject-suggestions"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  outline: 'none',
                  fontSize: '0.95rem',
                }}
              />
              <datalist id="subject-suggestions">
                {commonSubjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            {/* Topic */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                Specific Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Java Inheritance, Photosynthesis..."
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  outline: 'none',
                  fontSize: '0.95rem',
                }}
              />
            </div>

            {/* Difficulty */}
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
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
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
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
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
              </select>
            </div>
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            disabled={generating}
            style={{
              padding: '0.85rem 1.75rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              boxShadow: '0 4px 14px rgba(79, 70, 229, 0.3)',
              cursor: generating ? 'not-allowed' : 'pointer',
              opacity: generating ? 0.7 : 1,
            }}
          >
            <Sparkles size={18} />
            {generating ? 'Consulting Gemini AI...' : 'Generate Questions with AI'}
          </button>
        </form>
      </div>

      {/* Loading state indicator */}
      {generating && (
        <Loader
          text={`Generating high-quality ${difficulty.toLowerCase()} questions for "${topic}" using Gemini AI...`}
        />
      )}

      {/* Success Notification Banner after saving */}
      {savedSuccessInfo && (
        <div
          className="animate-slide-down"
          style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            borderRadius: '16px',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CheckCircle2 size={24} color="#059669" />
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#065f46' }}>
                Questions Successfully Saved!
              </h4>
              <p style={{ fontSize: '0.85rem', color: '#047857' }}>
                Saved {savedSuccessInfo.savedCount} question(s) to your collection and synchronized them with My Flashcards.
                {savedSuccessInfo.duplicateCount > 0 && ` (${savedSuccessInfo.duplicateCount} duplicate questions skipped)`}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link
              to="/flashcards"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                background: '#059669',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              <Layers size={14} /> Open My Flashcards
            </Link>
            <Link
              to="/practice"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                background: '#ffffff',
                color: '#065f46',
                border: '1px solid #a7f3d0',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              Take Practice Test <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}

      {/* Generated Questions Section */}
      {generatedQuestions.length > 0 && !generating && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Top Bar for selection and action */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              background: '#ffffff',
              padding: '1rem 1.5rem',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                type="button"
                onClick={handleSelectAll}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#4f46e5',
                  cursor: 'pointer',
                }}
              >
                {selectedIndices.size === generatedQuestions.length ? (
                  <>
                    <CheckSquare size={18} /> Deselect All
                  </>
                ) : (
                  <>
                    <Square size={18} /> Select All ({selectedIndices.size}/{generatedQuestions.length})
                  </>
                )}
              </button>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Select questions you want to preserve in your study deck.
              </span>
            </div>

            <button
              type="button"
              onClick={handleSaveSelected}
              disabled={saving || selectedIndices.size === 0}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: selectedIndices.size > 0 ? '#10b981' : '#cbd5e1',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: selectedIndices.size > 0 && !saving ? 'pointer' : 'not-allowed',
                boxShadow: selectedIndices.size > 0 ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none',
              }}
            >
              <Save size={16} />
              {saving ? 'Saving to Database...' : `Save Selected Questions (${selectedIndices.size})`}
            </button>
          </div>

          {/* Question Cards Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {generatedQuestions.map((q, idx) => {
              const isSelected = selectedIndices.has(idx);
              const optionLetters = ['A', 'B', 'C', 'D'];

              return (
                <div
                  key={idx}
                  style={{
                    background: '#ffffff',
                    borderRadius: '18px',
                    padding: '1.5rem',
                    border: isSelected ? '2px solid #6366f1' : '1px solid #e2e8f0',
                    boxShadow: isSelected
                      ? '0 8px 24px rgba(99, 102, 241, 0.12)'
                      : '0 2px 8px rgba(0, 0, 0, 0.03)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {/* Card Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={() => toggleSelectIndex(idx)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: isSelected ? '#4f46e5' : '#94a3b8',
                          marginTop: '2px',
                        }}
                      >
                        {isSelected ? <CheckSquare size={22} /> : <Square size={22} />}
                      </button>
                      <div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.35rem' }}>
                          <span
                            style={{
                              background: '#eef2ff',
                              color: '#4f46e5',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              textTransform: 'uppercase',
                            }}
                          >
                            Q{idx + 1} • {q.difficulty || difficulty}
                          </span>
                          <span
                            style={{
                              background: '#f1f5f9',
                              color: '#475569',
                              fontWeight: 600,
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              borderRadius: '6px',
                            }}
                          >
                            {q.subject} / {q.topic}
                          </span>
                        </div>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                          {q.question}
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Options List */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                      gap: '0.75rem',
                      marginTop: '1rem',
                    }}
                  >
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = opt.trim() === q.correctAnswer.trim();
                      return (
                        <div
                          key={optIdx}
                          style={{
                            padding: '0.75rem 1rem',
                            borderRadius: '10px',
                            border: isCorrect ? '1.5px solid #10b981' : '1px solid #e2e8f0',
                            background: isCorrect ? '#ecfdf5' : '#f8fafc',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            fontSize: '0.9rem',
                            color: isCorrect ? '#065f46' : '#1e293b',
                            fontWeight: isCorrect ? 600 : 400,
                          }}
                        >
                          <span
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '6px',
                              background: isCorrect ? '#10b981' : '#e2e8f0',
                              color: isCorrect ? '#ffffff' : '#475569',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {optionLetters[optIdx]}
                          </span>
                          <span>{opt}</span>
                          {isCorrect && (
                            <CheckCircle2
                              size={16}
                              color="#10b981"
                              style={{ marginLeft: 'auto', flexShrink: 0 }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation Footer */}
                  {q.explanation && (
                    <div
                      style={{
                        marginTop: '1rem',
                        padding: '0.85rem 1rem',
                        borderRadius: '10px',
                        background: '#f8fafc',
                        borderLeft: '4px solid #4f46e5',
                        fontSize: '0.85rem',
                        color: '#475569',
                        lineHeight: 1.5,
                      }}
                    >
                      <strong style={{ color: '#1e293b' }}>Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIQuizGeneratorPage;

