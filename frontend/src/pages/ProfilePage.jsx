import React, { useState, useEffect } from 'react';
import {
  User,
  Layers,
  Sparkles,
  GraduationCap,
  Save,
  Trash2,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import Loader from '../components/Loader';
import Modal from '../components/Modal';

const ProfilePage = () => {
  const {
    profile,
    refreshProfile,
    updateProfile,
    resetMyData,
  } = useLearner();
  const { addToast } = useToast();

  const [name, setName] = useState(profile?.name || 'Learner');
  const [dailyGoal, setDailyGoal] = useState(profile?.dailyGoal || 10);
  const [stats, setStats] = useState({ flashcardCount: 0, questionCount: 0, testCount: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get('/profile');
        if (res.data) {
          if (res.data.profile) {
            setName(res.data.profile.name || 'Learner');
            setDailyGoal(res.data.profile.dailyGoal || 10);
          }
          if (res.data.stats) setStats(res.data.stats);
        }
      } catch (err) {
        console.error('[Profile load error]:', err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile({ name: name.trim() || 'Learner', dailyGoal: Number(dailyGoal) || 10 });
      addToast({
        type: 'success',
        title: 'Preferences Saved',
        message: 'Your display name and daily goal are updated.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetData = async () => {
    try {
      setResetting(true);
      await resetMyData();
      setConfirmResetOpen(false);
      setStats({ flashcardCount: 0, questionCount: 0, testCount: 0 });
      await refreshProfile();
      addToast({
        type: 'success',
        title: 'Data Cleared',
        message: 'All of your saved flashcards, questions, and test results have been cleared.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Reset Failed',
        message: err.message,
      });
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return <Loader text="Loading preferences..." />;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h2 style={{ fontSize: 'clamp(1.35rem, 3.5vw, 1.75rem)', fontWeight: 800, color: '#0f172a' }}>
          Learner Preferences
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.92rem', marginTop: '0.2rem' }}>
          Open access — no account, email, or password required.
        </p>
      </div>

      {/* Main Preferences Card */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '22px',
          padding: 'clamp(1.25rem, 4vw, 2rem)',
          border: '1px solid #e2e8f0',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              fontWeight: 800,
              boxShadow: '0 8px 20px rgba(79, 70, 229, 0.3)',
              flexShrink: 0,
            }}
          >
            {name ? name.charAt(0).toUpperCase() : 'L'}
          </div>
          <div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>{name || 'Learner'}</h3>
            <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
              Saved locally in JSON file storage • Private to this browser/device
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Display Name (optional)
            </label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Learner"
                maxLength={60}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Daily Flashcard Goal
            </label>
            <input
              type="number"
              min={1}
              max={200}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.75rem 1.4rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.92rem',
            }}
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        {/* Stats */}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.85rem' }}>
            Your Progress on This Device
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.8rem' }}>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4f46e5', fontSize: '0.75rem', fontWeight: 700 }}>
                <Layers size={15} /> CARDS
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>{stats.flashcardCount}</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#8b5cf6', fontSize: '0.75rem', fontWeight: 700 }}>
                <Sparkles size={15} /> QUESTIONS
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>{stats.questionCount}</div>
            </div>
            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#06b6d4', fontSize: '0.75rem', fontWeight: 700 }}>
                <GraduationCap size={15} /> TESTS
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginTop: '0.2rem' }}>{stats.testCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Clear Device Data Card */}
      <div
        style={{
          background: '#fef2f2',
          borderRadius: '20px',
          padding: '1.35rem 1.5rem',
          border: '1px solid #fecaca',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: '#991b1b' }}>Reset My Saved Data</div>
          <div style={{ fontSize: '0.83rem', color: '#b91c1c' }}>
            Deletes only this device&apos;s saved flashcards, questions, and test history.
          </div>
        </div>
        <button
          onClick={() => setConfirmResetOpen(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.65rem 1.15rem',
            borderRadius: '10px',
            background: '#ef4444',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '0.88rem',
          }}
        >
          <Trash2 size={16} /> Reset Data
        </button>
      </div>

      <Modal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Saved Data"
        maxWidth="440px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ fontSize: '0.93rem', color: '#475569', lineHeight: 1.5 }}>
            Are you sure you want to permanently clear all flashcards, questions, and test history stored for this device?
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              onClick={() => setConfirmResetOpen(false)}
              style={{ padding: '0.65rem 1.2rem', borderRadius: '10px', background: '#f1f5f9', color: '#475569', fontWeight: 600 }}
            >
              Cancel
            </button>
            <button
              onClick={handleResetData}
              disabled={resetting}
              style={{ padding: '0.65rem 1.35rem', borderRadius: '10px', background: '#ef4444', color: '#ffffff', fontWeight: 700 }}
            >
              {resetting ? 'Clearing...' : 'Yes, Reset Data'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProfilePage;
