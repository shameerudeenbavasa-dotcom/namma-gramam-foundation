import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useLanguage } from '../i18n/LanguageContext';

export function MainLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // Pages are lazy-loaded, so the target may not exist yet: retry briefly.
      let attempts = 0;
      let timer = 0;
      const tryScroll = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (attempts++ < 30) {
          timer = window.setTimeout(tryScroll, 50);
        }
      };
      timer = window.setTimeout(tryScroll, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1E9] text-[#243A35]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#586BB0] focus:text-white focus:font-semibold focus:shadow-lg"
      >
        {t.nav.skipToContent}
      </a>

      <Navbar />

      <motion.main
        id="main-content"
        key={pathname}
        initial={{ opacity: 0.92 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        {children}
      </motion.main>

      <Footer />
    </div>
  );
}
