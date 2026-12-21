import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

// Secondary pages are code-split so the home page loads with a smaller bundle.
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const OurWorkPage = lazy(() => import('./pages/OurWorkPage').then((m) => ({ default: m.OurWorkPage })));
const GetInvolvedPage = lazy(() =>
  import('./pages/GetInvolvedPage').then((m) => ({ default: m.GetInvolvedPage }))
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        {/* basename keeps routes working when the site is served from a sub-path such as /namma-gramam-foundation/ */}
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <MainLayout>
            <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/our-work" element={<OurWorkPage />} />
                <Route path="/get-involved" element={<GetInvolvedPage />} />
                {/* Legacy redirects to keep bookmarks working seamlessly */}
                <Route path="/our-focus" element={<Navigate to="/our-work#pillars" replace />} />
                <Route path="/contact" element={<Navigate to="/#contact" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </MainLayout>
        </BrowserRouter>
      </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
