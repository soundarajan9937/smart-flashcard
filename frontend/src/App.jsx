import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LearnerProvider } from './context/LearnerContext';
import { ToastProvider } from './context/ToastContext';
import DashboardLayout from './layouts/DashboardLayout';

// Pages (all open to anyone, zero login required)
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import AIQuizGeneratorPage from './pages/AIQuizGeneratorPage';
import MyFlashcardsPage from './pages/MyFlashcardsPage';
import PracticeTestPage from './pages/PracticeTestPage';
import TestResultsPage from './pages/TestResultsPage';
import TestHistoryPage from './pages/TestHistoryPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <ToastProvider>
      <LearnerProvider>
        <Routes>
          {/* Public Welcome Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Redirect legacy auth URLs straight into the open app */}
          <Route path="/login" element={<Navigate to="/dashboard" replace />} />
          <Route path="/register" element={<Navigate to="/dashboard" replace />} />

          {/* Open Learning App Routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/generator" element={<AIQuizGeneratorPage />} />
            <Route path="/flashcards" element={<MyFlashcardsPage />} />
            <Route path="/practice" element={<PracticeTestPage />} />
            <Route path="/results/:id" element={<TestResultsPage />} />
            <Route path="/history" element={<TestHistoryPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </LearnerProvider>
    </ToastProvider>
  );
}

export default App;
