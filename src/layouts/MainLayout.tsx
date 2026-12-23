import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

/** The topic named in the address. A badly copied link can hold a stray %, which cannot be decoded. */
function topicId(hash: string) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return hash.slice(1);
  }
}

export function MainLayout({ children }: { children: ReactNode }) {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = topicId(hash);
      let check = 0;
      // Text and pictures that finish loading during the scroll can move the topic, so go there once more at the end.
      const settle = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const goTo = () => {
        const target = document.getElementById(id);
        if (!target) return false;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Move focus too, so keyboard and screen reader users continue from the topic they chose.
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
        window.addEventListener('scrollend', settle, { once: true });
        // Already there: nothing scrolls, so a later scroll is the visitor's own and must not be pulled back.
        const from = window.scrollY;
        check = window.setTimeout(() => {
          if (window.scrollY === from) window.removeEventListener('scrollend', settle);
        }, 200);
        return true;
      };
      // Pages are lazy-loaded, so on a slow connection the target can take a while: wait at the top until it is there,
      // or until the visitor starts moving around the page.
      const events = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
      const stop = () => {
        observer.disconnect();
        window.removeEventListener('scrollend', settle);
        events.forEach((e) => window.removeEventListener(e, stop));
      };
      const observer = new MutationObserver(() => {
        if (goTo()) observer.disconnect();
      });
      const timer = window.setTimeout(() => {
        events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
        if (goTo()) return;
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        observer.observe(document.body, { childList: true, subtree: true });
      }, 60);
      return () => {
        window.clearTimeout(timer);
        window.clearTimeout(check);
        stop();
      };
    }
    // A new page: keyboard and screen reader users start at its beginning. Not on the first load, which the browser handles itself.
    if (key !== 'default') document.getElementById('main-content')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    // key: choosing the same topic again goes back to it.
  }, [pathname, hash, key]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#111418]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#586BB0] focus:text-white focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar />

      <motion.main
        id="main-content"
        tabIndex={-1}
        key={pathname}
        initial={{ opacity: 0.92 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        {children}
      </motion.main>

      <Footer />
      <p id="page-name" aria-live="polite" className="sr-only" />
    </div>
  );
}
