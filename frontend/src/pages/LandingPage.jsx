import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  GraduationCap,
  ArrowRight,
  CheckCircle,
  BookOpen,
  Smartphone,
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div style={{ minHeight: '100dvh', background: '#f8fafc', color: '#0f172a' }}>
      {/* Top Navbar */}
      <header
        style={{
          borderBottom: '1px solid #e2e8f0',
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          padding: 'calc(0.85rem + env(safe-area-inset-top)) 1.25rem 0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
            }}
          >
            <BookOpen size={19} />
          </div>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            CogniSpark
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Link
            to="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.6rem 1.15rem',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.88rem',
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
            }}
          >
            Open App <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section
        style={{
          padding: 'clamp(2.5rem, 6vw, 5rem) 1.25rem',
          maxWidth: '1200px',
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.4rem 0.95rem',
            borderRadius: '999px',
            background: 'rgba(99, 102, 241, 0.1)',
            color: '#4f46e5',
            fontSize: '0.82rem',
            fontWeight: 700,
            marginBottom: '1.25rem',
            border: '1px solid rgba(99, 102, 241, 0.2)',
          }}
        >
          <Smartphone size={15} /> Open Mobile App • No Login Required
        </div>

        <h1
          style={{
            fontSize: 'clamp(2rem, 5.5vw, 3.6rem)',
            fontWeight: 800,
            color: '#0f172a',
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            maxWidth: '880px',
            margin: '0 auto 1.25rem',
          }}
        >
          Learn Smarter with{' '}
          <span
            style={{
              background: 'linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            AI Flashcards
          </span>{' '}
          & Instant Quizzes
        </h1>

        <p
          style={{
            fontSize: 'clamp(0.98rem, 2vw, 1.15rem)',
            color: '#475569',
            maxWidth: '680px',
            margin: '0 auto 2.25rem',
            lineHeight: 1.6,
          }}
        >
          Anyone can jump right in — zero signup, zero database setup. Generate AI multiple-choice questions, swipe through 3D flip flashcards, and take practice tests right on your phone or laptop.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <Link
            to="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
              padding: '0.9rem 1.75rem',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '1rem',
              minHeight: '50px',
              boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.4)',
            }}
          >
            Start Learning Now <ArrowRight size={18} />
          </Link>
          <Link
            to="/generator"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
              padding: '0.9rem 1.65rem',
              borderRadius: '14px',
              background: '#ffffff',
              color: '#1e293b',
              fontWeight: 700,
              fontSize: '1rem',
              minHeight: '50px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            }}
          >
            <Sparkles size={18} color="#6366f1" /> Generate AI Quiz
          </Link>
        </div>

        {/* Feature Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '1.25rem',
            marginTop: '3.5rem',
            textAlign: 'left',
          }}
        >
          <Link
            to="/generator"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.75rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
              display: 'block',
              color: 'inherit',
            }}
          >
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                marginBottom: '1.1rem',
              }}
            >
              <Sparkles size={23} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.45rem', color: '#0f172a' }}>
              1. AI Quiz Generator
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '0.9rem' }}>
              Pick any subject and topic to generate MCQs with four options, correct answers, and simple explanations via Google Gemini AI.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4f46e5', fontWeight: 700, fontSize: '0.85rem' }}>
              <CheckCircle size={15} /> Open Generator
            </div>
          </Link>

          <Link
            to="/flashcards"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.75rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
              display: 'block',
              color: 'inherit',
            }}
          >
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                marginBottom: '1.1rem',
              }}
            >
              <Layers size={23} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.45rem', color: '#0f172a' }}>
              2. Swipeable 3D Flashcards
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '0.9rem' }}>
              Tap to flip cards in 3D, swipe left or right on mobile, organize by subject & topic, and add or edit custom cards anytime.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#8b5cf6', fontWeight: 700, fontSize: '0.85rem' }}>
              <CheckCircle size={15} /> Study Flashcards
            </div>
          </Link>

          <Link
            to="/practice"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '1.75rem',
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
              display: 'block',
              color: 'inherit',
            }}
          >
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                marginBottom: '1.1rem',
              }}
            >
              <GraduationCap size={23} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.45rem', color: '#0f172a' }}>
              3. Practice Tests & Results
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '0.9rem' }}>
              Quiz yourself using your saved collection with instant answer feedback, server-side scoring, and full answer breakdowns.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#06b6d4', fontWeight: 700, fontSize: '0.85rem' }}>
              <CheckCircle size={15} /> Take a Test
            </div>
          </Link>
        </div>
      </section>

      <footer
        style={{
          borderTop: '1px solid #e2e8f0',
          padding: '2rem 1.25rem',
          textAlign: 'center',
          color: '#64748b',
          fontSize: '0.85rem',
          background: '#ffffff',
        }}
      >
        <p>© 2026 CogniSpark • Open-Access AI Flashcard & Quiz Mobile App</p>
      </footer>
    </div>
  );
};

export default LandingPage;
