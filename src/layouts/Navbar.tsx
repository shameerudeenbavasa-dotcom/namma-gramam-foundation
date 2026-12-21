import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { NAV_ROUTES, PARTNER_ROUTE } from '../i18n/routes';

export function Navbar() {
  const { language, c } = useLanguage();
  const isTamil = language === 'ta';
  const desktopShow = 'hidden xl:flex';
  const desktopHide = 'xl:hidden';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const desktopLinks = (
    <>
      {NAV_ROUTES.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            [
              'relative isolate px-3 py-2 font-medium rounded-md transition-colors duration-200 whitespace-nowrap',
              isTamil ? 'text-[13.5px]' : 'text-[14.5px]',
              // Logo violet box: filled on the current page, and on hover/keyboard focus for the others
              isActive
                ? 'text-white font-semibold'
                : 'text-[#111418] hover:bg-[#586BB0] hover:text-white focus-visible:bg-[#586BB0] focus-visible:text-white',
            ].join(' ')
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="ngf-nav-active-box"
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-md bg-[#586BB0] shadow-sm"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span>{c.nav[item.key]}</span>
            </>
          )}
        </NavLink>
      ))}
    </>
  );

  return (
    <header
      className={[
        'sticky top-0 z-40 w-full bg-white transition-shadow duration-200 border-b border-[#E6E6E1]',
        scrolled ? 'shadow-sm' : '',
      ].join(' ')}
    >
      <div className="max-w-7xl mx-auto px-3 min-[360px]:px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 h-[72px] sm:h-[82px]">
          <Link
            to="/"
            className="inline-flex items-center rounded-md focus-visible:outline-offset-4 shrink-0"
            aria-label={c.common.homeLabel}
          >
            <BrandLogo size="sm" />
          </Link>

          {/* Desktop Navigation (English: inline; Tamil: its own row below, as the labels are longer) */}
          {!isTamil && (
            <nav aria-label={c.common.primaryNavLabel} className={`${desktopShow} items-center gap-0.5 min-w-0`}>
              {desktopLinks}
            </nav>
          )}

          {/* Desktop Language + Partner Button */}
          <div className={`${desktopShow} items-center gap-3 shrink-0`}>
            <LanguageSwitcher />
            <Link
              to={PARTNER_ROUTE}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-[#586BB0] text-white text-sm font-semibold hover:bg-[#435494] transition-colors shadow-xs whitespace-nowrap"
            >
              <span>{c.common.partnerCta}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className={`flex ${desktopHide} items-center gap-1.5 min-[360px]:gap-2 shrink-0`}>
            <LanguageSwitcher />
            <Link
              to={PARTNER_ROUTE}
              className="hidden md:inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-md bg-[#586BB0] text-white text-sm font-semibold hover:bg-[#435494] transition-colors shadow-xs whitespace-nowrap"
            >
              <span>{c.common.partnerCta}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? c.common.menuClose : c.common.menuOpen}
              className="inline-flex items-center justify-center w-10 h-10 min-[360px]:w-11 min-[360px]:h-11 rounded-md border border-[#E6E6E1] bg-[#FFFFFF] text-[#111418] hover:bg-[#EFEFEC] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {isTamil && (
        <nav aria-label={c.common.primaryNavLabel} className="hidden xl:block border-t border-[#EEF0F7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-1 h-12">{desktopLinks}</div>
        </nav>
      )}

      {/* Draft notice shown only while the Tamil translation awaits NGF approval */}
      {c.common.draftNoticeBadge && (
        <div className="bg-[#EEF0F7] border-t border-[#D9D9D4] px-4 py-1.5 text-center">
          <p className="max-w-7xl mx-auto text-[11.5px] sm:text-xs font-medium text-[#111418]">
            <span className="font-bold text-[#586BB0] mr-1.5">[{c.common.draftNoticeBadge}]</span>
            <span>{c.common.draftNoticeText}</span>
          </p>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`${desktopHide} overflow-hidden border-t border-[#E6E6E1] bg-[#FFFFFF]`}
          >
            <nav aria-label={c.common.mobileNavLabel} className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-1.5">
              {NAV_ROUTES.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      'flex items-center justify-between min-h-[48px] px-4 py-3 rounded-md text-base font-medium transition-colors',
                      isActive
                        ? 'bg-[#586BB0] text-white font-semibold'
                        : 'text-[#111418] hover:bg-[#586BB0] hover:text-white',
                    ].join(' ')
                  }
                >
                  <span>{c.nav[item.key]}</span>
                </NavLink>
              ))}

              <div className="pt-3 mt-2 border-t border-[#E6E6E1]">
                <Link
                  to={PARTNER_ROUTE}
                  className="flex items-center justify-center gap-2 w-full min-h-[48px] px-5 py-3 rounded-md bg-[#586BB0] text-white text-base font-semibold hover:bg-[#435494] transition-colors"
                >
                  <span>{c.common.partnerCta}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
