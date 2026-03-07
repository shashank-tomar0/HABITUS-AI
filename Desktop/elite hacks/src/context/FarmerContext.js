'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const FarmerContext = createContext();

export function FarmerProvider({ children }) {
  const [profile, setProfile] = useState(null); // null means not logged in
  const [isReady, setIsReady] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('krishisaathi_profile');
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse profile', e);
      }
    }
    setIsReady(true);
  }, []);

  const login = (data) => {
    setProfile(data);
    localStorage.setItem('krishisaathi_profile', JSON.stringify(data));
  };

  const logout = () => {
    setProfile(null);
    localStorage.removeItem('krishisaathi_profile');
  };

  return (
    <FarmerContext.Provider value={{ profile, login, logout, isReady }}>
      {children}
    </FarmerContext.Provider>
  );
}

export function useFarmer() {
  return useContext(FarmerContext);
}
