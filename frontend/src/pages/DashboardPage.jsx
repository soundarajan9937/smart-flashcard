import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  GraduationCap,
  Award,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { useLearner } from '../context/LearnerContext';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';

const DashboardPage = () => {
  const { profile } = useLearner();
  const [stats, setStats] = useState({
    totalFlashcards: 0,
    totalQuestions: 0,
    totalTests: 0,
    averageScore: 0,
    recentTests: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const res = await api.get('/tests/dashboard-stats');
        if (res.data && res.data.data) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('[Dashboard fetch error]:', err.message);
        setError('Could not reach the backend server right now. Please make sure the backend is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader text="Loading your learning dashboard..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #312e81 0%, #4338ca 60%, #6366f1 100%)',
          borderRadius: '22px',
          padding: 'clamp(1.4rem, 4vw, 2.25rem)',
          color: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 10px 25px -5px rgba(67, 56, 202, 0.38)',
        }}
      >
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '640px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.32rem 0.75rem',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.16)',
              fontSize: '0.76rem',
              fontWeight: 600,
              marginBottom: '0.65rem',
            }}
          >
            <Sparkles size={13} color="#fcd34d" /> Open Learning Space
          </div>
          <h2 style={{ fontSize: 'clamp(1.35rem, 4vw, 2.1rem)', fontWeight: 800, lineHeight: 1.2, color: '#ffffff' }}>
            Welcome, {profile?.name || 'Learner'}!
          </h2>
          <p style={{ marginTop: '0.45rem', color: '#e0e7ff', fontSize: '0.92rem', lineHeight: 1.5 }}>
            No login needed — generate AI questions, flip 3D flashcards, and take practice tests anytime on mobile or desktop.
          </p>
        </div>

        <div
          style={{
            position: 'absolute',
            right: '-45px',
            bottom: '-45px',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {error && (
        <div
          style={{
            padding: '0.9rem 1rem',
            borderRadius: '12px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem',
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Key Statistics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.9rem',
        }}
      >
        <StatCard
          title="Flashcards"
          value={stats.totalFlashcards}
          icon={Layers}
          color="purple"
          subtitle="Study cards"
        />
        <StatCard
          title="Questions"
          value={stats.totalQuestions}
          icon={Sparkles}
          color="indigo"
          subtitle="AI & manual"
        />
        <StatCard
          title="Tests"
          value={stats.totalTests}
          icon={GraduationCap}
          color="cyan"
          subtitle="Completed"
        />
        <StatCard
          title="Avg Score"
          value={`${stats.averageScore}%`}
          icon={Award}
          color="emerald"
          subtitle="Mastery"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem' }}>
          Quick Actions
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1rem',
          }}
        >
          <Link
            to="/generator"
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '1.35rem',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
              color: 'inherit',
            }}
          >
            <div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <Sparkles size={21} />
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                AI Quiz Generator
              </h4>
              <p style={{ fontSize: '0.86rem', color: '#64748b', lineHeight: 1.45 }}>
                Generate MCQs on any subject and save them to your cards.
              </p>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#4f46e5', fontWeight: 700, fontSize: '0.86rem' }}>
              Generate Questions <ArrowRight size={15} />
            </div>
          </Link>

          <Link
            to="/flashcards"
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '1.35rem',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
              color: 'inherit',
            }}
          >
            <div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <Layers size={21} />
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                My Flashcards
              </h4>
              <p style={{ fontSize: '0.86rem', color: '#64748b', lineHeight: 1.45 }}>
                Swipe through interactive 3D flip cards and edit your deck.
              </p>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#8b5cf6', fontWeight: 700, fontSize: '0.86rem' }}>
              Study Flashcards <ArrowRight size={15} />
            </div>
          </Link>

          <Link
            to="/practice"
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '1.35rem',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
              color: 'inherit',
            }}
          >
            <div>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <GraduationCap size={21} />
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                Practice Test
              </h4>
              <p style={{ fontSize: '0.86rem', color: '#64748b', lineHeight: 1.45 }}>
                Quiz yourself with instant feedback and full explanations.
              </p>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#06b6d4', fontWeight: 700, fontSize: '0.86rem' }}>
              Start Test <ArrowRight size={15} />
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Test Results */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: 'clamp(1.1rem, 3vw, 1.75rem)',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
              Recent Practice Tests
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Review your latest scores and breakdowns
            </p>
          </div>
          <Link
            to="/history"
            style={{ fontSize: '0.85rem', fontWeight: 600, color: '#4f46e5', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
          >
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {stats.recentTests && stats.recentTests.length > 0 ? (
          <>
            {/* Desktop Table */}
            <div className="desktop-only" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Subject & Topic</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Score</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Percentage</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Date</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentTests.map((t) => {
                    let badgeBg = '#ecfdf5';
                    let badgeColor = '#059669';
                    if (t.percentage < 50) {
                      badgeBg = '#fef2f2';
                      badgeColor = '#dc2626';
                    } else if (t.percentage < 75) {
                      badgeBg = '#fffbeb';
                      badgeColor = '#d97706';
                    }
                    return (
                      <tr key={t._id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' }}>
                        <td style={{ padding: '0.9rem 1rem' }}>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{t.subject}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{t.topic}</div>
                        </td>
                        <td style={{ padding: '0.9rem 1rem', fontWeight: 600 }}>{t.score} / {t.totalQuestions}</td>
                        <td style={{ padding: '0.9rem 1rem' }}>
                          <span style={{ background: badgeBg, color: badgeColor, fontWeight: 700, padding: '4px 9px', borderRadius: '6px', fontSize: '0.8rem' }}>
                            {t.percentage}%
                          </span>
                        </td>
                        <td style={{ padding: '0.9rem 1rem', color: '#64748b', fontSize: '0.84rem' }}>
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>
                          <Link
                            to={`/results/${t._id}`}
                            style={{ padding: '0.4rem 0.85rem', borderRadius: '8px', background: '#f1f5f9', color: '#4f46e5', fontWeight: 600, fontSize: '0.8rem', border: '1px solid #cbd5e1' }}
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="mobile-only" style={{ display: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {stats.recentTests.map((t) => {
                  let badgeBg = '#ecfdf5';
                  let badgeColor = '#059669';
                  if (t.percentage < 50) {
                    badgeBg = '#fef2f2';
                    badgeColor = '#dc2626';
                  } else if (t.percentage < 75) {
                    badgeBg = '#fffbeb';
                    badgeColor = '#d97706';
                  }
                  return (
                    <Link
                      key={t._id}
                      to={`/results/${t._id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        padding: '0.9rem 1rem',
                        borderRadius: '14px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        color: 'inherit',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {t.subject}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {t.topic} • {new Date(t.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span style={{ background: badgeBg, color: badgeColor, fontWeight: 800, padding: '3px 9px', borderRadius: '8px', fontSize: '0.82rem' }}>
                          {t.percentage}%
                        </span>
                        <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.2rem' }}>
                          {t.score}/{t.totalQuestions}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div
            style={{
              padding: '2.5rem 1rem',
              textAlign: 'center',
              background: '#f8fafc',
              borderRadius: '14px',
              border: '1px dashed #cbd5e1',
            }}
          >
            <GraduationCap size={34} color="#94a3b8" style={{ margin: '0 auto 0.65rem' }} />
            <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#334155' }}>
              No practice tests yet
            </h4>
            <p style={{ fontSize: '0.84rem', color: '#64748b', maxWidth: '360px', margin: '0.25rem auto 1rem' }}>
              Generate AI questions or add flashcards, then start your first practice test!
            </p>
            <Link
              to="/generator"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1.15rem',
                borderRadius: '10px',
                background: '#4f46e5',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.86rem',
              }}
            >
              <Sparkles size={14} /> Generate Questions
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
