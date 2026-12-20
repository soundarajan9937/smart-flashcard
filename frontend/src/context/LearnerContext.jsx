import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { getClientId } from '../services/api';

const LearnerContext = createContext(null);

const PROFILE_STORAGE_KEY = 'cognispark_learner_profile';

export const LearnerProvider = ({ children }) => {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return {
      clientId: getClientId(),
      name: 'Learner',
      dailyGoal: 10,
    };
  });

  const [loading, setLoading] = useState(false);

  const refreshProfile = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/profile');
      if (res.data && res.data.profile) {
        setProfile(res.data.profile);
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(res.data.profile));
        return res.data;
      }
    } catch (err) {
      console.warn('[Profile sync skipped]:', err.message);
    } finally {
      setLoading(false);
    }
    return null;
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const updateProfile = async ({ name, dailyGoal }) => {
    const res = await api.put('/profile', { name, dailyGoal });
    if (res.data && res.data.profile) {
      setProfile(res.data.profile);
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(res.data.profile));
      return res.data.profile;
    }
    throw new Error('Could not save preferences.');
  };

  const resetMyData = async () => {
    const res = await api.delete('/profile/reset-data');
    return res.data;
  };

  return (
    <LearnerContext.Provider
      value={{
        profile,
        loading,
        refreshProfile,
        updateProfile,
        resetMyData,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
};

export const useLearner = () => {
  const context = useContext(LearnerContext);
  if (!context) {
    throw new Error('useLearner must be used within a LearnerProvider');
  }
  return context;
};
