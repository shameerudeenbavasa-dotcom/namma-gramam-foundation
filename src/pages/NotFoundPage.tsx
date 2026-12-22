import { LinkButton } from '../components/Button';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';

export function NotFoundPage() {
  const { c } = useLanguage();
  const n = c.common.notFound;
  usePageTitle(`${n.title} — ${c.brand.name}`);

  return (
    <section className="py-24 sm:py-32 bg-[#FAFAF8]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-5">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#111418] leading-tight">{n.title}</h1>
        <p className="text-base sm:text-lg text-[#5E6470] leading-relaxed">{n.text}</p>
        <LinkButton to="/" variant="primary" size="md">
          {n.button}
        </LinkButton>
      </div>
    </section>
  );
}
