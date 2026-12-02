import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language, ThemeMode } from '../types/panchayat';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  toast: string | null;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(
    () => (localStorage.getItem('gp_lang') as Language) || 'te'
  );
  const [theme, setTheme] = useState<ThemeMode>(
    () => (localStorage.getItem('gp_theme') as ThemeMode) || 'light'
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('gp_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('gp_theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage: setLanguageState,
        theme,
        toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
        toast,
        showToast
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 shadow-xl md:bottom-8"
        >
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};