import React, { createContext, useContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';

// Simple in-memory store (use AsyncStorage for persistence in production)
interface Settings {
  claudeApiKey: string;
  setClaudeApiKey: (key: string) => void;
}

const SettingsContext = createContext<Settings>({
  claudeApiKey: '',
  setClaudeApiKey: () => {},
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [claudeApiKey, setClaudeApiKey] = useState('');

  return (
    <SettingsContext.Provider value={{ claudeApiKey, setClaudeApiKey }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
