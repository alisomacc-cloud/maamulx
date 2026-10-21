import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'so' | 'en' | 'am';
type Theme = 'dark' | 'light';

interface AppContextType {
  darkMode: boolean;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Theme state (default dark)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('app_theme');
    return saved ? saved === 'dark' : true;
  });

  // Language state (default 'so')
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('app_lang');
    return (saved as Language) || 'so';
  });

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const nextTheme = !prev;
      localStorage.setItem('app_theme', nextTheme ? 'dark' : 'light');
      return nextTheme;
    });
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_lang', lang);
  };

  return (
    <AppContext.Provider value={{ darkMode, toggleTheme, language, setLanguage }}>
      <div className={darkMode ? 'dark bg-[#0B1120] text-white' : 'light bg-slate-50 text-slate-900'}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};