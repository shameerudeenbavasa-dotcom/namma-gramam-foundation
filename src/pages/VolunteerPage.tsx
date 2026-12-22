import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { VolunteerForm } from '../sections/VolunteerForm';

export function VolunteerPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.volunteer);
  const { header } = c.volunteer;

  return (
    <>
      <PageHeader eyebrow={header.eyebrow} title={header.title} lead={header.lead} />
      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <VolunteerForm />
        </div>
      </section>
    </>
  );
}
