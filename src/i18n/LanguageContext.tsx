import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { en, type SiteContent } from './content.en';
import { ta } from './content.ta';
import { previewLanguage } from '../data/siteContent';

export type Language = 'en' | 'ta';

const CONTENT: Record<Language, SiteContent> = { en, ta };
const STORAGE_KEY = 'ngf-preferred-language';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  /** All website copy in the current language. */
  c: SiteContent;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function readSavedLanguage(): Language {
  if (previewLanguage) return previewLanguage;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'ta' ? 'ta' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readSavedLanguage);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Storage unavailable (e.g. private mode): the choice still applies for this visit.
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, c: CONTENT[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
}
