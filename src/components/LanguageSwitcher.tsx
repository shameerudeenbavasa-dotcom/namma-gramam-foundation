import { useLanguage, type Language } from '../i18n/LanguageContext';

const OPTIONS: { lang: Language; label: string }[] = [
  { lang: 'en', label: 'EN' },
  { lang: 'ta', label: 'தமிழ்' },
];

/** English / Tamil toggle. The selected option uses the logo blue. */
export function LanguageSwitcher() {
  const { language, setLanguage, c } = useLanguage();
  return (
    <div
      role="group"
      aria-label={c.common.languageLabel}
      className="inline-flex items-center rounded-md border border-[#E6E6E1] bg-[#FFFFFF] p-0.5 text-xs"
    >
      {OPTIONS.map(({ lang, label }) => {
        const active = language === lang;
        return (
          <button
            key={lang}
            type="button"
            lang={lang}
            onClick={() => setLanguage(lang)}
            aria-pressed={active}
            className={[
              'min-h-[32px] px-2 min-[360px]:px-2.5 py-1 rounded-[4px] font-semibold transition-colors cursor-pointer',
              active ? 'bg-[#586BB0] text-white shadow-xs' : 'text-[#5E6470] hover:text-[#586BB0]',
            ].join(' ')}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
