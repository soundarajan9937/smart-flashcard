import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Layers,
  Plus,
  Search,
  Filter,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  BookOpen,
  Sparkles,
  CheckCircle,
  HelpCircle,
  Folder,
  LayoutGrid,
  Play
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import Loader from '../components/Loader';

const MyFlashcardsPage = () => {
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterSubjects, setFilterSubjects] = useState([]);
  const [filterTopics, setFilterTopics] = useState([]);
  
  // Filters
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Mode: 'study' (interactive 3D flip cards) vs 'manage' (deck grid with edit/delete)
  const [viewMode, setViewMode] = useState('study');

  // Study Mode State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const didSwipe = useRef(false);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);

  // Form states for Add/Edit
  const [formSubject, setFormSubject] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { addToast } = useToast();

  const fetchFilters = async () => {
    try {
      const res = await api.get('/flashcards/filters');
      if (res.data) {
        setFilterSubjects(res.data.subjects || []);
        setFilterTopics(res.data.topics || []);
      }
    } catch (err) {
      console.error('[Fetch filters error]:', err.message);
    }
  };

  const fetchFlashcards = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedSubject !== 'All') params.subject = selectedSubject;
      if (selectedTopic !== 'All') params.topic = selectedTopic;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/flashcards', { params });
      if (res.data && res.data.data) {
        setFlashcards(res.data.data);
        setCurrentIndex(0);
        setIsFlipped(false);
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error Loading Flashcards',
        message: err.message || 'Could not load your flashcards.',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedSubject, selectedTopic, searchQuery, addToast]);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchFlashcards();
  }, [fetchFlashcards]);

  // Keyboard navigation for Study Mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (viewMode !== 'study' || flashcards.length === 0) return;
      if (isAddModalOpen || isEditModalOpen || isDeleteModalOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, flashcards.length, isFlipped, isAddModalOpen, isEditModalOpen, isDeleteModalOpen]);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1 < flashcards.length ? prev + 1 : 0));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 >= 0 ? prev - 1 : flashcards.length - 1));
  };

  // Touch swipe handlers for mobile flashcard gestures
  const handleTouchStart = (e) => {
    const touch = e.changedTouches[0];
    touchStartX.current = touch.clientX;
    touchStartY.current = touch.clientY;
    didSwipe.current = false;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX.current;
    const dy = touch.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      didSwipe.current = true;
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  // Open Add Modal
  const openAddModal = () => {
    setFormSubject(selectedSubject !== 'All' ? selectedSubject : '');
    setFormTopic(selectedTopic !== 'All' ? selectedTopic : '');
    setFormQuestion('');
    setFormAnswer('');
    setIsAddModalOpen(true);
  };

  // Handle Add Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formSubject || !formTopic || !formQuestion || !formAnswer) {
      addToast({
        type: 'warning',
        title: 'Fields Incomplete',
        message: 'Please fill in all flashcard fields.',
      });
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/flashcards', {
        subject: formSubject,
        topic: formTopic,
        question: formQuestion,
        answer: formAnswer,
      });

      addToast({
        type: 'success',
        title: 'Flashcard Saved!',
        message: 'New flashcard added to your collection.',
      });

      setIsAddModalOpen(false);
      fetchFilters();
      fetchFlashcards();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to Save',
        message: err.message || 'Could not save flashcard.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (card) => {
    setSelectedCard(card);
    setFormSubject(card.subject);
    setFormTopic(card.topic);
    setFormQuestion(card.question);
    setFormAnswer(card.answer);
    setIsEditModalOpen(true);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCard) return;

    try {
      setSubmitting(true);
      await api.put(`/flashcards/${selectedCard._id}`, {
        subject: formSubject,
        topic: formTopic,
        question: formQuestion,
        answer: formAnswer,
      });

      addToast({
        type: 'success',
        title: 'Flashcard Updated',
        message: 'Changes saved to your collection.',
      });

      setIsEditModalOpen(false);
      setSelectedCard(null);
      fetchFlashcards();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Could not update flashcard.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Open Delete Modal
  const openDeleteModal = (card) => {
    setSelectedCard(card);
    setIsDeleteModalOpen(true);
  };

  // Handle Delete Confirm
  const handleDeleteConfirm = async () => {
    if (!selectedCard) return;

    try {
      setSubmitting(true);
      await api.delete(`/flashcards/${selectedCard._id}`);
      addToast({
        type: 'success',
        title: 'Flashcard Deleted',
        message: 'Card removed from your deck.',
      });

      setIsDeleteModalOpen(false);
      setSelectedCard(null);
      fetchFlashcards();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.message || 'Could not delete flashcard.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const currentCard = flashcards[currentIndex];
  const progressPercent =
    flashcards.length > 0 ? Math.round(((currentIndex + 1) / flashcards.length) * 100) : 0;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header with Title and Add Button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
              My Flashcards
            </h2>
            <span
              style={{
                background: '#eef2ff',
                color: '#4f46e5',
                fontSize: '0.85rem',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '20px',
              }}
            >
              {flashcards.length} Total Cards
            </span>
          </div>
          <p style={{ color: '#64748b', fontSize: '0.92rem', marginTop: '0.25rem' }}>
            Memorize key concepts with smooth 3D flip study cards and manage personal decks.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Mode Switcher */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              padding: '3px',
              display: 'flex',
            }}
          >
            <button
              onClick={() => setViewMode('study')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                background: viewMode === 'study' ? '#4f46e5' : 'transparent',
                color: viewMode === 'study' ? '#ffffff' : '#64748b',
              }}
            >
              <Play size={14} /> Interactive Study
            </button>
            <button
              onClick={() => setViewMode('manage')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                background: viewMode === 'manage' ? '#4f46e5' : 'transparent',
                color: viewMode === 'manage' ? '#ffffff' : '#64748b',
              }}
            >
              <LayoutGrid size={14} /> Manage Deck
            </button>
          </div>

          {/* Add Flashcard Button */}
          <button
            onClick={openAddModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.25rem',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.9rem',
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
              cursor: 'pointer',
            }}
          >
            <Plus size={18} /> Add Flashcard
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '16px',
          padding: '1.25rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
        }}
      >
        {/* Search */}
        <div style={{ flex: '1 1 260px', position: 'relative' }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions or answers..."
            style={{
              width: '100%',
              padding: '0.65rem 1rem 0.65rem 2.6rem',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              outline: 'none',
              fontSize: '0.9rem',
            }}
          />
        </div>

        {/* Filter Subject */}
        <div style={{ flex: '0 1 200px' }}>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 1rem',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              outline: 'none',
              fontSize: '0.9rem',
              background: '#ffffff',
              cursor: 'pointer',
            }}
          >
            <option value="All">All Subjects</option>
            {filterSubjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Filter Topic */}
        <div style={{ flex: '0 1 200px' }}>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 1rem',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              outline: 'none',
              fontSize: '0.9rem',
              background: '#ffffff',
              cursor: 'pointer',
            }}
          >
            <option value="All">All Topics</option>
            {filterTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loader text="Loading your flashcards..." />
      ) : flashcards.length === 0 ? (
        /* Empty State */
        <div
          style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '4rem 2rem',
            textAlign: 'center',
            border: '1px dashed #cbd5e1',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: '#eef2ff',
              color: '#4f46e5',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <Layers size={32} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
            No Flashcards Found
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.92rem', maxWidth: '420px', margin: '0.5rem auto 1.5rem' }}>
            You haven't added any flashcards matching your criteria yet. Generate questions using AI or add one manually!
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
            <Link
              to="/generator"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              <Sparkles size={16} /> Generate with AI
            </Link>
            <button
              onClick={openAddModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: '#ffffff',
                color: '#334155',
                border: '1px solid #cbd5e1',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              <Plus size={16} /> Add Manually
            </button>
          </div>
        </div>
      ) : viewMode === 'study' ? (
        /* ==================== INTERACTIVE STUDY MODE (3D FLIP) ==================== */
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
          {/* Progress Header */}
          <div style={{ width: '100%', maxWidth: '680px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.5rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: '#475569',
              }}
            >
              <span>
                Card {currentIndex + 1} of {flashcards.length}
              </span>
              <span>{progressPercent}% Complete</span>
            </div>
            {/* Progress Bar */}
            <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${progressPercent}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #4f46e5 0%, #8b5cf6 100%)',
                  borderRadius: '4px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          {/* 3D Flashcard Container (Tap to flip, Swipe left/right on mobile) */}
          <div
            className="perspective-1000"
            style={{
              width: '100%',
              maxWidth: '680px',
              height: 'clamp(300px, 52vh, 400px)',
              cursor: 'pointer',
              touchAction: 'pan-y',
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => {
              if (didSwipe.current) {
                didSwipe.current = false;
                return;
              }
              setIsFlipped(!isFlipped);
            }}
          >
            <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
              {/* FRONT FACE (Question) */}
              <div className="flashcard-face">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      background: '#eef2ff',
                      color: '#4f46e5',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {currentCard.subject} • {currentCard.topic}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <RotateCw size={14} /> Click to Flip
                  </span>
                </div>

                <div style={{ margin: 'auto 0' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                    Question
                  </div>
                  <h3
                    style={{
                      fontSize: '1.45rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      lineHeight: 1.45,
                    }}
                  >
                    {currentCard.question}
                  </h3>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    Tap to flip • Swipe left/right
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#4f46e5',
                    }}
                  >
                    <Eye size={16} /> Show Answer
                  </span>
                </div>
              </div>

              {/* BACK FACE (Answer) */}
              <div className="flashcard-face flashcard-back">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      background: '#ecfdf5',
                      color: '#059669',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Answer Verified
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <RotateCw size={14} /> Click to Flip Back
                  </span>
                </div>

                <div style={{ margin: 'auto 0', textAlign: 'left' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                    Correct Answer & Explanation
                  </div>
                  <div
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 600,
                      color: '#0f172a',
                      lineHeight: 1.5,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {currentCard.answer}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {currentCard.subject} / {currentCard.topic}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#64748b',
                    }}
                  >
                    <EyeOff size={16} /> Hide Answer
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              width: '100%',
              maxWidth: '680px',
              marginTop: '0.25rem',
            }}
          >
            <button
              onClick={handlePrev}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
                padding: '0.75rem 1.2rem',
                minHeight: '46px',
                borderRadius: '12px',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#1e293b',
                fontWeight: 600,
                fontSize: '0.9rem',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                cursor: 'pointer',
                flex: '1 1 110px',
              }}
            >
              <ChevronLeft size={19} /> Prev
            </button>

            <button
              onClick={() => setIsFlipped(!isFlipped)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                padding: '0.75rem 1.4rem',
                minHeight: '46px',
                borderRadius: '12px',
                background: isFlipped ? '#f1f5f9' : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: isFlipped ? '#1e293b' : '#ffffff',
                border: isFlipped ? '1px solid #cbd5e1' : 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                boxShadow: isFlipped ? 'none' : '0 4px 14px rgba(79, 70, 229, 0.3)',
                cursor: 'pointer',
                flex: '2 1 150px',
              }}
            >
              <RotateCw size={17} />
              {isFlipped ? 'Hide Answer' : 'Show Answer'}
            </button>

            <button
              onClick={handleNext}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
                padding: '0.75rem 1.2rem',
                minHeight: '46px',
                borderRadius: '12px',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                color: '#1e293b',
                fontWeight: 600,
                fontSize: '0.9rem',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
                cursor: 'pointer',
                flex: '1 1 110px',
              }}
            >
              Next <ChevronRight size={19} />
            </button>
          </div>
        </div>
      ) : (
        /* ==================== MANAGE DECK GRID VIEW ==================== */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {flashcards.map((card) => (
            <div
              key={card._id}
              style={{
                background: '#ffffff',
                borderRadius: '18px',
                padding: '1.5rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                  }}
                >
                  <span
                    style={{
                      background: '#eef2ff',
                      color: '#4f46e5',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    {card.subject}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {card.topic}
                  </span>
                </div>

                <h4
                  style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: '#0f172a',
                    marginBottom: '0.75rem',
                    lineHeight: 1.4,
                  }}
                >
                  {card.question}
                </h4>

                <div
                  style={{
                    background: '#f8fafc',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    borderLeft: '3px solid #10b981',
                    fontSize: '0.85rem',
                    color: '#334155',
                    lineHeight: 1.4,
                    whiteSpace: 'pre-wrap',
                    maxHeight: '120px',
                    overflowY: 'auto',
                  }}
                >
                  {card.answer}
                </div>
              </div>

              {/* Actions Footer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '0.5rem',
                  marginTop: '1.25rem',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <button
                  onClick={() => openEditModal(card)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '8px',
                    background: '#f1f5f9',
                    color: '#475569',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={() => openDeleteModal(card)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== ADD FLASHCARD MODAL ==================== */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Flashcard"
      >
        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Subject
            </label>
            <input
              type="text"
              value={formSubject}
              onChange={(e) => setFormSubject(e.target.value)}
              placeholder="e.g. Computer Science"
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Topic
            </label>
            <input
              type="text"
              value={formTopic}
              onChange={(e) => setFormTopic(e.target.value)}
              placeholder="e.g. Object-Oriented Principles"
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Question (Front of Card)
            </label>
            <textarea
              rows={3}
              value={formQuestion}
              onChange={(e) => setFormQuestion(e.target.value)}
              placeholder="Enter the question or concept to test..."
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Answer (Back of Card)
            </label>
            <textarea
              rows={4}
              value={formAnswer}
              onChange={(e) => setFormAnswer(e.target.value)}
              placeholder="Enter the correct answer and explanation..."
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: '#f1f5f9',
                color: '#475569',
                fontWeight: 600,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: '10px',
                background: '#4f46e5',
                color: '#ffffff',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Saving...' : 'Save Flashcard'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================== EDIT FLASHCARD MODAL ==================== */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Flashcard"
      >
        <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Subject
            </label>
            <input
              type="text"
              value={formSubject}
              onChange={(e) => setFormSubject(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Topic
            </label>
            <input
              type="text"
              value={formTopic}
              onChange={(e) => setFormTopic(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Question
            </label>
            <textarea
              rows={3}
              value={formQuestion}
              onChange={(e) => setFormQuestion(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
              Answer
            </label>
            <textarea
              rows={4}
              value={formAnswer}
              onChange={(e) => setFormAnswer(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: '#f1f5f9',
                color: '#475569',
                fontWeight: 600,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: '10px',
                background: '#4f46e5',
                color: '#ffffff',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ==================== DELETE CONFIRMATION MODAL ==================== */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
        maxWidth="450px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.5 }}>
            Are you sure you want to delete this flashcard? This action is permanent and cannot be undone.
          </p>
          {selectedCard && (
            <div
              style={{
                background: '#f8fafc',
                padding: '1rem',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                fontSize: '0.85rem',
                color: '#1e293b',
              }}
            >
              <strong>Question: </strong> {selectedCard.question}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                background: '#f1f5f9',
                color: '#475569',
                fontWeight: 600,
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDeleteConfirm}
              disabled={submitting}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: '10px',
                background: '#ef4444',
                color: '#ffffff',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Deleting...' : 'Delete Flashcard'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MyFlashcardsPage;

