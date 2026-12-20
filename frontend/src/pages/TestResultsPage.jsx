import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  LayoutDashboard,
  ArrowRight,
  BookOpen,
  Calendar,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import Loader from '../components/Loader';

const TestResultsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [testResult, setTestResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/tests/${id}`);
        if (res.data && res.data.data) {
          setTestResult(res.data.data);
          // If score is high (>= 75%), fire confetti!
          if (res.data.data.percentage >= 75) {
            try {
              confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
              });
            } catch {
              // canvas-confetti fallback
            }
          }
        }
      } catch (err) {
        console.error('[Fetch test result error]:', err.message);
        setError('Could not retrieve this test attempt.');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [id]);

  if (loading) {
    return <Loader text="Calculating and preparing detailed results..." />;
  }

  if (error || !testResult) {
    return (
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '3rem',
          textAlign: 'center',
          border: '1px solid #e2e8f0',
        }}
      >
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
          {error || 'Test Results Not Found'}
        </h3>
        <p style={{ color: '#64748b', margin: '0.5rem 0 1.5rem' }}>
          We could not load the results for this test attempt.
        </p>
        <Link
          to="/dashboard"
          style={{
            padding: '0.65rem 1.25rem',
            borderRadius: '10px',
            background: '#4f46e5',
            color: '#ffffff',
            fontWeight: 600,
          }}
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const {
    subject,
    topic,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    score,
    percentage,
    performanceMessage,
    answers = [],
    createdAt,
  } = testResult;

  let badgeColor = '#10b981';
  let badgeBg = '#ecfdf5';
  let badgeText = 'Mastery Achieved';

  if (percentage < 50) {
    badgeColor = '#ef4444';
    badgeBg = '#fef2f2';
    badgeText = 'Needs Review';
  } else if (percentage < 75) {
    badgeColor = '#f59e0b';
    badgeBg = '#fffbeb';
    badgeText = 'Good Understanding';
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      {/* Performance Summary Banner */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '24px',
          padding: '2.5rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 1rem',
            borderRadius: '20px',
            background: badgeBg,
            color: badgeColor,
            fontWeight: 700,
            fontSize: '0.85rem',
            marginBottom: '1rem',
          }}
        >
          <Award size={18} /> {badgeText}
        </div>

        <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a' }}>
          {percentage}% Score
        </h2>
        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#475569', marginTop: '0.25rem' }}>
          {performanceMessage}
        </p>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.25rem' }}>
          {subject} • {topic} • {new Date(createdAt).toLocaleDateString()}
        </p>

        {/* 4 Score Metrics */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '1rem',
            marginTop: '2rem',
            textAlign: 'center',
          }}
        >
          <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Total Questions</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>
              {totalQuestions}
            </div>
          </div>
          <div style={{ background: '#ecfdf5', padding: '1rem', borderRadius: '14px', border: '1px solid #a7f3d0' }}>
            <span style={{ fontSize: '0.8rem', color: '#047857', fontWeight: 600 }}>Correct Answers</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#059669', marginTop: '0.2rem' }}>
              {correctAnswers}
            </div>
          </div>
          <div style={{ background: '#fef2f2', padding: '1rem', borderRadius: '14px', border: '1px solid #fecaca' }}>
            <span style={{ fontSize: '0.8rem', color: '#b91c1c', fontWeight: 600 }}>Wrong Answers</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#dc2626', marginTop: '0.2rem' }}>
              {wrongAnswers}
            </div>
          </div>
          <div style={{ background: '#eef2ff', padding: '1rem', borderRadius: '14px', border: '1px solid #c7d2fe' }}>
            <span style={{ fontSize: '0.8rem', color: '#4338ca', fontWeight: 600 }}>Total Marks</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#4f46e5', marginTop: '0.2rem' }}>
              {score} / {totalQuestions}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/practice')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(6, 182, 212, 0.3)',
            }}
          >
            <RotateCcw size={16} /> Retake Test
          </button>
          <Link
            to="/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              color: '#334155',
              fontWeight: 600,
              fontSize: '0.95rem',
            }}
          >
            <LayoutDashboard size={16} /> Dashboard
          </Link>
          <Link
            to="/flashcards"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              background: '#f1f5f9',
              color: '#4f46e5',
              fontWeight: 600,
              fontSize: '0.95rem',
            }}
          >
            <BookOpen size={16} /> Review Flashcards
          </Link>
        </div>
      </div>

      {/* Question by Question Review Header */}
      <div>
        <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
          Detailed Answer Review
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Check your selected responses against the verified correct answers and pedagogical explanations.
        </p>
      </div>

      {/* Question Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {answers.map((item, idx) => {
          const isCorrect = item.isCorrect;

          return (
            <div
              key={idx}
              style={{
                background: '#ffffff',
                borderRadius: '18px',
                padding: '1.75rem',
                border: isCorrect ? '1px solid #a7f3d0' : '1px solid #fecaca',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.02)',
              }}
            >
              {/* Question header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: isCorrect ? '#ecfdf5' : '#fef2f2',
                      color: isCorrect ? '#059669' : '#dc2626',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                    }}
                  >
                    {idx + 1}
                  </span>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                    {item.question}
                  </h4>
                </div>
                {isCorrect ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: '#ecfdf5',
                      color: '#059669',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      padding: '3px 10px',
                      borderRadius: '8px',
                      flexShrink: 0,
                    }}
                  >
                    <CheckCircle2 size={16} /> Correct
                  </span>
                ) : (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: '#fef2f2',
                      color: '#dc2626',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      padding: '3px 10px',
                      borderRadius: '8px',
                      flexShrink: 0,
                    }}
                  >
                    <XCircle size={16} /> Incorrect
                  </span>
                )}
              </div>

              {/* Selected vs Correct Comparison */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1rem',
                  marginTop: '1rem',
                }}
              >
                {/* Your answer */}
                <div
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    background: isCorrect ? '#ecfdf5' : '#fef2f2',
                    border: isCorrect ? '1px solid #a7f3d0' : '1px solid #fecaca',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: isCorrect ? '#065f46' : '#991b1b' }}>
                    Your Selection:
                  </span>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1e293b', marginTop: '0.2rem' }}>
                    {item.selectedAnswer || '(Unanswered)'}
                  </div>
                </div>

                {/* Correct answer */}
                <div
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#047857' }}>
                    Correct Answer:
                  </span>
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#065f46', marginTop: '0.2rem' }}>
                    {item.correctAnswer}
                  </div>
                </div>
              </div>

              {/* Explanation note */}
              {item.explanation && (
                <div
                  style={{
                    marginTop: '1rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    background: '#f8fafc',
                    borderLeft: '4px solid #3b82f6',
                    fontSize: '0.85rem',
                    color: '#475569',
                    lineHeight: 1.5,
                  }}
                >
                  <strong style={{ color: '#1e293b' }}>Explanation: </strong>
                  {item.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TestResultsPage;

