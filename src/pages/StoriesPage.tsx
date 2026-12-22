import { ArrowRight, BookOpenText, Megaphone, MessagesSquare, PenLine } from 'lucide-react';
import { LinkButton } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { PendingNote } from '../components/PendingNote';
import { Reveal } from '../components/Reveal';
import { StoryList } from '../components/StoryList';
import { storiesIn } from '../data/siteContent';
import { usePageTitle } from '../hooks/usePageTitle';
import { useLanguage } from '../i18n/LanguageContext';
import { contactLink } from '../i18n/routes';

const ICONS = [BookOpenText, MessagesSquare, PenLine, Megaphone];
const ACCENTS = ['#CE272C', '#586BB0', '#111418', '#586BB0'];

export function StoriesPage() {
  const { c } = useLanguage();
  usePageTitle(c.pageTitles.stories);
  const st = c.stories;

  return (
    <>
      <PageHeader eyebrow={st.header.eyebrow} title={st.header.title} lead={st.header.lead}>
        <div className="space-y-3 max-w-2xl">
          {st.intro.map((p) => (
            <p key={p} className="text-base text-[#5E6470] leading-relaxed">
              {p}
            </p>
          ))}
        </div>
        <nav aria-label={st.header.eyebrow} className="mt-6 flex flex-wrap gap-2.5">
          {st.sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="px-3.5 py-2 rounded-full bg-white border border-[#E6E6E1] text-sm font-semibold text-[#111418] hover:border-[#586BB0] hover:text-[#586BB0] transition-colors"
            >
              {s.title}
            </a>
          ))}
        </nav>
      </PageHeader>

      <section className="py-14 sm:py-18 lg:py-22 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {st.sections.map((s, idx) => {
            const Icon = ICONS[idx] ?? BookOpenText;
            const accent = ACCENTS[idx] ?? '#586BB0';
            const stories = storiesIn(s.id);
            const featured = idx === 0 && !stories.length;
            const wide = idx === 0 || stories.length > 0;
            return (
              <Reveal key={s.id} delay={(idx % 2) * 0.06} className={`flex ${wide ? 'md:col-span-2' : ''}`}>
                <article
                  id={s.id}
                  className="scroll-mt-28 relative w-full overflow-hidden rounded-lg bg-white border border-[#E6E6E1] p-6 sm:p-8 lg:p-10"
                  style={{ borderTop: `4px solid ${accent}` }}
                >
                  <div className={featured ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' : ''}>
                    <div className={featured ? 'lg:col-span-7' : ''}>
                      <span
                        className="inline-flex items-center justify-center w-12 h-12 rounded-full text-white"
                        style={{ backgroundColor: accent }}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h2 className={`mt-5 font-bold text-[#111418] ${featured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>{s.title}</h2>
                      <p className="mt-2.5 text-[15px] sm:text-base text-[#5E6470] leading-relaxed">{s.description}</p>
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {s.topics.map((t) => (
                          <li key={t} className="px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#E6E6E1] text-xs sm:text-[13px] font-medium text-[#111418]">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={featured ? 'lg:col-span-5' : 'mt-6'}>
                      {stories.length ? <StoryList stories={stories} /> : <PendingNote>{st.emptyNote}</PendingNote>}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[#586BB0] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal className="space-y-5">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">{st.share.title}</h2>
            <p className="text-base sm:text-lg text-white/85">{st.share.text}</p>
            <LinkButton to={contactLink('story')} variant="light" size="lg">
              <span>{st.share.button}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
          </Reveal>
        </div>
      </section>
    </>
  );
}
