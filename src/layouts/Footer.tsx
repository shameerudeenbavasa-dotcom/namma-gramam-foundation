import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { PrivacyModal } from '../components/PrivacyModal';
import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/our-work', label: t.nav.work },
    { to: '/get-involved', label: t.nav.getInvolved },
    { to: '/#contact', label: t.footer.contactLinkLabel },
  ];

  const focusLinks = t.home.pillars.items.map((p) => ({
    to: `/our-work#${p.id}`,
    label: `${p.number} · ${p.title}`,
  }));

  return (
    <motion.footer
      initial={{ opacity: 0.9, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#243A35] text-[#F4F1E9] border-t border-[#1B2D29]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" className="inline-block rounded-md focus-visible:outline-offset-4">
              <BrandLogo size="sm" framed />
            </Link>
            <div className="pt-1">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE]">
                {t.meta.identityPhrase}
              </p>
              <p className="mt-2 text-sm text-[#D6DDD9] leading-relaxed max-w-sm">
                {t.footer.description}
              </p>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE] mb-4">
              {t.footer.navHeading}
            </h2>
            <ul className="space-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#E6E9E1] hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Focus Areas */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE] mb-4">
              {t.footer.focusHeading}
            </h2>
            <ul className="space-y-2.5 text-sm">
              {focusLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#E6E9E1] hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Verified Channels */}
          <div className="lg:col-span-4 space-y-3.5 text-sm">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#B8C4EE] mb-4">
              {t.footer.contactHeading}
            </h2>

            <div className="flex items-start gap-2.5 text-[#E6E9E1]">
              <Mail className="w-4 h-4 mt-1 shrink-0 text-[#B8C4EE]" aria-hidden="true" />
              <a
                href={`mailto:${ORGANISATION_DATA.contact.email}`}
                className="text-[13.5px] sm:text-sm break-words hover:text-white hover:underline underline-offset-4"
              >
                {ORGANISATION_DATA.contact.email}
              </a>
            </div>

            <div className="flex items-start gap-2.5 text-[#D6DDD9]">
              <Phone className="w-4 h-4 mt-1 shrink-0 text-[#B8C4EE]" aria-hidden="true" />
              <div>
                <p className="text-[#E6E9E1] tabular-nums">
                  {ORGANISATION_DATA.contact.phonesPendingConfirmation.join(' / ')}
                </p>
                <p className="text-xs text-[#B8C4EE] mt-0.5">{t.common.pendingConfirmationBadge}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-[#D6DDD9]">
              <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#B8C4EE]" aria-hidden="true" />
              <span>{t.footer.locationLabel}</span>
            </div>

            <p className="pt-2 text-xs text-[#BFCAC5] leading-relaxed border-t border-white/10">
              {t.footer.channelsNote}
            </p>
          </div>
        </div>

        {/* Institutional Legal & Copyright Bar */}
        <div className="mt-12 pt-8 border-t border-white/15 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs text-[#D6DDD9]">
            <p className="font-medium text-[#F4F1E9]">{t.footer.legalLine}</p>
            <p className="inline-flex items-center gap-1.5 text-[#BFCAC5]">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-[#B8C4EE]" aria-hidden="true" />
              <span>{t.footer.taxStatusLine}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-white/10 text-xs text-[#BFCAC5]">
            <p>{t.footer.copyright}</p>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="self-start sm:self-auto text-[#E6E9E1] hover:text-white underline underline-offset-4 cursor-pointer"
            >
              {t.footer.privacyPolicy}
            </button>
          </div>
        </div>
      </div>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </motion.footer>
  );
}
