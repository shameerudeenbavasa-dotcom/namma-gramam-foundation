import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorScreen } from './components/ErrorScreen';
import { isShown } from './data/siteContent';
import { LanguageProvider } from './i18n/LanguageContext';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Secondary pages are code-split so the home page loads with a smaller bundle.
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const InitiativesPage = lazy(() => import('./pages/InitiativesPage').then((m) => ({ default: m.InitiativesPage })));
const ApproachPage = lazy(() => import('./pages/ApproachPage').then((m) => ({ default: m.ApproachPage })));
const ChangePage = lazy(() => import('./pages/ChangePage').then((m) => ({ default: m.ChangePage })));
const VolunteerPage = lazy(() => import('./pages/VolunteerPage').then((m) => ({ default: m.VolunteerPage })));
const StoriesPage = lazy(() => import('./pages/StoriesPage').then((m) => ({ default: m.StoriesPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const ImpactPage = lazy(() => import('./pages/ImpactPage').then((m) => ({ default: m.ImpactPage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })));
const PartnersPage = lazy(() => import('./pages/PartnersPage').then((m) => ({ default: m.PartnersPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        {/* basename keeps routes working when the site is served from a sub-path such as /namma-gramam-foundation/ */}
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <MainLayout>
            <ErrorScreen>
              <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/initiatives" element={<InitiativesPage />} />
                  <Route path="/approach" element={<ApproachPage />} />
                  <Route path="/be-a-part-of-change" element={<ChangePage />} />
                  <Route path="/volunteer" element={<VolunteerPage />} />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/partners" element={isShown('partners') ? <PartnersPage /> : <NotFoundPage />} />
                  <Route path="/stories" element={<StoriesPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/impact-and-transparency" element={<ImpactPage />} />
                  <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
                  <Route path="/terms-and-conditions" element={<LegalPage kind="terms" />} />
                  {/* Old addresses from the previous site keep working */}
                  <Route path="/our-work" element={<Navigate to="/initiatives" replace />} />
                  <Route path="/our-focus" element={<Navigate to="/initiatives" replace />} />
                  <Route path="/get-involved" element={<Navigate to="/be-a-part-of-change" replace />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorScreen>
          </MainLayout>
        </BrowserRouter>
      </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
