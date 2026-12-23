import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { menuTopics, NAV_ROUTES, PARTNER_ROUTE } from '../i18n/routes';

type NavItem = (typeof NAV_ROUTES)[number];

/** A main title with its topics in a box below. Opens on hover, or with the arrow button by touch and keyboard. */
function DesktopItem({ item, open, setOpen }: { item: NavItem; open: boolean; setOpen: (open: boolean) => void }) {
  const { language, c } = useLanguage();
  const { pathname, hash } = useLocation();
  const toggle = useRef<HTMLButtonElement>(null);
  const byMouse = useRef(false);
  const topics = menuTopics(item.key, c);
  const isActive = pathname === item.to;
  const listId = `menu-${item.key}`;

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return;
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <div
      data-menu-item
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      <div
        className={[
          'relative isolate flex items-center rounded-md transition-colors duration-200',
          // Logo violet box: filled on the current page, and on hover/keyboard focus for the others
          isActive ? 'text-white' : `text-[#111418] hover:bg-[#586BB0] hover:text-white has-focus-visible:bg-[#586BB0] has-focus-visible:text-white ${open ? 'bg-[#586BB0] text-white!' : ''}`,
        ].join(' ')}
      >
        {isActive && (
          <motion.span
            layoutId="ngf-nav-active-box"
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-md bg-[#586BB0] shadow-sm"
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          />
        )}
        <NavLink
          to={item.to}
          className={`py-2 rounded-md whitespace-nowrap ${topics.length ? 'pl-2.5 pr-0.5' : 'px-3'} ${language === 'ta' ? 'text-[13.5px]' : 'text-[14.5px]'} ${isActive ? 'font-semibold' : 'font-medium'}`}
        >
          {c.nav[item.key]}
        </NavLink>
        {topics.length > 0 && (
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={`${c.nav[item.key]}: ${c.common.topicsLabel}`}
            onPointerDown={(e) => {
              byMouse.current = e.pointerType === 'mouse';
            }}
            // A mouse has already opened the box by hovering, so its click must not close it. Touch and keyboard (detail 0) switch it.
            onClick={(e) => setOpen(e.detail > 0 && byMouse.current ? true : !open)}
            className="self-stretch inline-flex items-center justify-center w-5 mr-1 rounded cursor-pointer"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {topics.length > 0 && open && (
        <div id={listId} className="absolute left-0 top-full z-10 pt-2">
          <ul className="w-max min-w-56 max-w-72 max-h-[calc(100dvh-var(--site-header-h)-1rem)] overflow-y-auto py-2 rounded-md bg-white border border-[#E6E6E1] border-t-[3px] border-t-[#586BB0] shadow-lg">
            {topics.map((t) => {
              const current = `${pathname}${hash}` === t.to;
              return (
                <li key={t.to}>
                  <Link
                    to={t.to}
                    aria-current={current ? 'location' : undefined}
                    className={`block px-4 py-2 text-sm leading-snug wrap-anywhere transition-colors hover:bg-[#EEF0F7] hover:text-[#435494] focus-visible:-outline-offset-2 ${current ? 'font-semibold text-[#586BB0]' : 'font-medium text-[#111418]'}`}
                  >
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/** The same in the phone and tablet menu, where the topics unfold under their title. */
function MobileItem({ item, open, onToggle }: { item: NavItem; open: boolean; onToggle: () => void }) {
  const { c } = useLanguage();
  const { pathname, hash } = useLocation();
  const topics = menuTopics(item.key, c);
  const isActive = pathname === item.to;
  const listId = `mobile-menu-${item.key}`;
  return (
    <div>
      <div className={`flex items-stretch rounded-md transition-colors ${isActive ? 'bg-[#586BB0] text-white' : 'text-[#111418] hover:bg-[#586BB0] hover:text-white'}`}>
        <NavLink to={item.to} className={`flex-1 flex items-center min-h-[48px] px-4 py-3 rounded-md text-base ${isActive ? 'font-semibold' : 'font-medium'}`}>
          {c.nav[item.key]}
        </NavLink>
        {topics.length > 0 && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={`${c.nav[item.key]}: ${c.common.topicsLabel}`}
            onClick={onToggle}
            className="inline-flex items-center justify-center w-13 shrink-0 rounded-md border-l border-current/15 cursor-pointer"
          >
            <ChevronDown className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {topics.length > 0 && open && (
        <ul id={listId} className="my-1.5 ml-4 border-l-2 border-[#586BB0]/30">
          {topics.map((t) => {
            const current = `${pathname}${hash}` === t.to;
            return (
              <li key={t.to}>
                <Link
                  to={t.to}
                  aria-current={current ? 'location' : undefined}
                  className={`flex items-center min-h-[44px] px-4 py-2 text-[15px] wrap-anywhere rounded-r-md hover:bg-[#EEF0F7] ${current ? 'font-semibold text-[#586BB0]' : 'font-medium text-[#111418]'}`}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Navbar() {
  const { language, c } = useLanguage();
  const isTamil = language === 'ta';
  const desktopShow = 'hidden xl:flex';
  const desktopHide = 'xl:hidden';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openTopics, setOpenTopics] = useState<NavItem['key'] | null>(null);
  /** The one desktop title whose topics are showing. */
  const [openMenu, setOpenMenu] = useState<NavItem['key'] | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const location = useLocation();

  // The menu's height differs by language and screen; topics stop right below it (see index.css).
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const observer = new ResizeObserver(() => document.documentElement.style.setProperty('--site-header-h', `${el.offsetHeight + 1}px`));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenTopics(null);
    setOpenMenu(null);
    // Plain #links on a page change only the hash; choosing the same menu topic again changes only the key.
  }, [location.pathname, location.hash, location.key]);

  // Pressing anywhere outside closes what is open: a tap on the page does not move focus, so blur is not enough.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const at = e.target as Element;
      if (!at.closest('[data-menu-item]')) setOpenMenu(null);
      if (!header.current?.contains(at)) setMobileOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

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

  const desktopLinks = NAV_ROUTES.map((item) => (
    <DesktopItem
      key={item.to}
      item={item}
      open={openMenu === item.key}
      setOpen={(open) => setOpenMenu((now) => (open ? item.key : now === item.key ? null : now))}
    />
  ));

  return (
    <header
      ref={header}
      className={[
        'sticky top-0 z-40 w-full bg-white transition-shadow duration-200 border-b border-[#E6E6E1]',
        scrolled ? 'shadow-sm' : '',
      ].join(' ')}
    >
      <div ref={bar}>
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

      </div>

      {/* Mobile Navigation Drawer: lies over the page, so closing it does not move the topic just chosen */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`${desktopHide} absolute inset-x-0 top-full overflow-hidden border-y border-[#E6E6E1] bg-[#FFFFFF] shadow-lg`}
          >
            <nav aria-label={c.common.mobileNavLabel} className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-1.5 max-h-[calc(100dvh-var(--site-header-h))] overflow-y-auto overscroll-contain">
              {NAV_ROUTES.map((item) => (
                <MobileItem key={item.to} item={item} open={openTopics === item.key} onToggle={() => setOpenTopics((k) => (k === item.key ? null : item.key))} />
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
