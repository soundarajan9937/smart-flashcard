import React from 'react';
import { Menu, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useLearner } from '../context/LearnerContext';

const Navbar = ({ onToggleSidebar }) => {
  const { profile } = useLearner();
  const location = useLocation();

  const getPageTitle = (path) => {
    if (path.startsWith('/results/')) return 'Test Breakdown';
    switch (path) {
      case '/dashboard':
        return 'CogniSpark';
      case '/generator':
        return 'AI Quiz Generator';
      case '/flashcards':
        return 'My Flashcards';
      case '/practice':
        return 'Practice Test';
      case '/history':
        return 'Test Results';
      case '/profile':
        return 'Preferences';
      default:
        return 'Learning App';
    }
  };

  return (
    <header
      style={{
        minHeight: '64px',
        paddingTop: 'env(safe-area-inset-top)',
        background: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: '1rem',
        paddingRight: '1rem',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
        <button
          onClick={onToggleSidebar}
          className="mobile-toggle-btn"
          aria-label="Open Menu"
          style={{
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            width: '40px',
            height: '40px',
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Menu size={20} />
        </button>

        <h1
          style={{
            fontSize: '1.15rem',
            fontWeight: 800,
            color: '#0f172a',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {getPageTitle(location.pathname)}
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
        <Link
          to="/generator"
          className="hidden-sm"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.5rem 0.95rem',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            color: '#ffffff',
            fontSize: '0.85rem',
            fontWeight: 600,
            boxShadow: '0 2px 8px rgba(79, 70, 229, 0.28)',
          }}
        >
          <Sparkles size={15} />
          <span>AI Quiz</span>
        </Link>

        <Link
          to="/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.35rem 0.65rem 0.35rem 0.35rem',
            borderRadius: '999px',
            background: '#f1f5f9',
            border: '1px solid #e2e8f0',
            color: '#1e293b',
          }}
        >
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.78rem',
            }}
          >
            {profile?.name ? profile.name.charAt(0).toUpperCase() : 'L'}
          </div>
          <span className="hidden-sm" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
            {profile?.name || 'Learner'}
          </span>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
