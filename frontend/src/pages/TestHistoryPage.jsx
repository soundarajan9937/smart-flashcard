import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { History, GraduationCap, ArrowRight } from 'lucide-react';
import api from '../services/api';
import Loader from '../components/Loader';

const TestHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await api.get('/tests/history');
        if (res.data && res.data.data) {
          setHistory(res.data.data);
        }
      } catch (err) {
        console.error('[Fetch history error]:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <Loader text="Loading your test history..." />;
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 'clamp(1.35rem, 3.5vw, 1.75rem)', fontWeight: 800, color: '#0f172a' }}>
            Test Results & History
          </h2>
          <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.8rem', fontWeight: 700, padding: '4px 10px', borderRadius: '999px' }}>
            {history.length} Attempts
          </span>
        </div>
        <p style={{ color: '#64748b', fontSize: '0.92rem', marginTop: '0.25rem' }}>
          Track your progress and review past quiz breakdowns.
        </p>
      </div>

      {history.length === 0 ? (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '3.5rem 1.5rem',
            textAlign: 'center',
            border: '1px dashed #cbd5e1',
          }}
        >
          <div style={{ width: '60px', height: '60px', borderRadius: '18px', background: '#ecfeff', color: '#06b6d4', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.9rem' }}>
            <History size={30} />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
            No Test Attempts Yet
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', maxWidth: '380px', margin: '0.45rem auto 1.35rem' }}>
            Complete a practice test to see your scores and explanations saved here.
          </p>
          <Link
            to="/practice"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.7rem 1.3rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            <GraduationCap size={16} /> Start Practice Test
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div
            className="desktop-only"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.25rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
              overflowX: 'auto',
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Subject & Topic</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Score</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Percentage</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Performance</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Date</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Review</th>
                </tr>
              </thead>
              <tbody>
                {history.map((t) => {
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
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{t.subject}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{t.topic}</div>
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 600 }}>{t.score} / {t.totalQuestions}</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ background: badgeBg, color: badgeColor, fontWeight: 700, padding: '4px 10px', borderRadius: '8px', fontSize: '0.82rem' }}>
                          {t.percentage}%
                        </span>
                      </td>
                      <td style={{ padding: '1rem', fontSize: '0.84rem', color: '#475569', maxWidth: '240px' }}>
                        {t.performanceMessage || 'Completed'}
                      </td>
                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.84rem' }}>
                        {new Date(t.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <Link
                          to={`/results/${t._id}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.45rem 0.85rem', borderRadius: '8px', background: '#f1f5f9', color: '#4f46e5', fontWeight: 600, fontSize: '0.8rem', border: '1px solid #cbd5e1' }}
                        >
                          View <ArrowRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="mobile-only" style={{ display: 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {history.map((t) => {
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
                      flexDirection: 'column',
                      gap: '0.55rem',
                      padding: '1.1rem',
                      borderRadius: '16px',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
                      color: 'inherit',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem' }}>{t.subject}</div>
                        <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{t.topic}</div>
                      </div>
                      <span style={{ background: badgeBg, color: badgeColor, fontWeight: 800, padding: '4px 10px', borderRadius: '8px', fontSize: '0.85rem', flexShrink: 0 }}>
                        {t.percentage}%
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#64748b', paddingTop: '0.45rem', borderTop: '1px solid #f1f5f9' }}>
                      <span>Score: <strong>{t.score}/{t.totalQuestions}</strong> • {new Date(t.createdAt).toLocaleDateString()}</span>
                      <span style={{ color: '#4f46e5', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        Review <ArrowRight size={13} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TestHistoryPage;
