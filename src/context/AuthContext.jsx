import React, { createContext, useContext, useState } from 'react';
import { CURRENT_USER } from '../data/mockData.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(CURRENT_USER);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const isAdmin = user.role === 'ADMIN';

  const setRole = (role) => {
    setUser((prev) => ({ ...prev, role }));
  };

  const updateProfile = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const addSavedPassenger = (passenger) => {
    const newPassenger = {
      ...passenger,
      id: `PSG-${Date.now().toString().slice(-4)}`
    };
    setUser((prev) => ({
      ...prev,
      savedPassengers: [...prev.savedPassengers, newPassenger]
    }));
  };

  const removeSavedPassenger = (id) => {
    setUser((prev) => ({
      ...prev,
      savedPassengers: prev.savedPassengers.filter((p) => p.id !== id)
    }));
  };

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAdmin,
        setRole,
        updateProfile,
        addSavedPassenger,
        removeSavedPassenger,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
