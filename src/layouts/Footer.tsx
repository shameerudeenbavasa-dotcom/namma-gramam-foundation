import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MapPin } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { TamilText } from '../components/TamilText';
import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';
import { FOOTER_EXTRA_ROUTES, NAV_ROUTES } from '../i18n/routes';

const linkClass = 'text-[#EEF0F7] hover:text-white hover:underline underline-offset-4 transition-colors';
const headingClass = 'text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE] mb-4';

export function Footer() {
  const { c } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <motion.footer
      initial={{ opacity: 0.9, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#111418] text-[#FAFAF8] border-t border-[#1B1F26]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block rounded-md focus-visible:outline-offset-4" aria-label={c.common.homeLabel}>
              <BrandLogo size="sm" framed />
            </Link>
            <div className="pt-1 space-y-1.5">
              <p className="text-base font-bold text-[#FAFAF8]">{c.brand.name}</p>
              <p className="text-sm text-[#D9D9D4]">{c.brand.tagline}</p>
              <p className="text-sm font-semibold text-[#B8C4EE]">
                <TamilText>{ORGANISATION_DATA.identityPhraseTamil}</TamilText>
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label={c.footer.quickLinks} className="lg:col-span-2">
            <h2 className={headingClass}>{c.footer.quickLinks}</h2>
            <ul className="space-y-2.5 text-sm">
              {NAV_ROUTES.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {c.nav[link.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Additional Links */}
          <nav aria-label={c.footer.additionalLinks} className="lg:col-span-2">
            <h2 className={headingClass}>{c.footer.additionalLinks}</h2>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_EXTRA_ROUTES.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {c.footer[link.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="lg:col-span-4 space-y-3.5 text-sm">
            <h2 className={headingClass}>{c.footer.contact}</h2>

            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 mt-1 shrink-0 text-[#B8C4EE]" aria-hidden="true" />
              <a
                href={`mailto:${ORGANISATION_DATA.contact.email}`}
                className="text-[13.5px] sm:text-sm break-words text-[#EEF0F7] hover:text-white hover:underline underline-offset-4"
              >
                {ORGANISATION_DATA.contact.email}
              </a>
            </div>

            <div className="flex items-start gap-2.5 text-[#D9D9D4]">
              <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#B8C4EE]" aria-hidden="true" />
              <address className="not-italic leading-relaxed">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#B8C4EE] mb-0.5">
                  {c.common.registeredOffice}
                </span>
                {ORGANISATION_DATA.contact.registeredOffice.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>

            {ORGANISATION_DATA.socialLinks.length > 0 && (
              <ul className="flex flex-wrap gap-3 pt-2">
                {ORGANISATION_DATA.socialLinks.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 text-xs text-[#B8C4EE]">
          <p>
            Copyright © {year} {c.brand.name}. {c.footer.rights}
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
