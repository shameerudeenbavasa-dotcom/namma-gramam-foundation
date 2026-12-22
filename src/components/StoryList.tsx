import { useState } from 'react';
import { photoUrl, pick, type Story } from '../data/siteContent';
import { useLanguage } from '../i18n/LanguageContext';

const SHORT = 260;

function StoryCard({ story }: { story: Story }) {
  const { c, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const title = pick(story.title, language);
  const body = pick(story.body, language);
  const alt = story.photo ? pick(story.photo.alt, language) : null;
  const long = body.text.length > SHORT;
  const shown = open || !long ? body.text : `${body.text.slice(0, SHORT).replace(/\s+\S*$/, '')}…`;
  const date = new Date(`${story.date}T00:00:00`).toLocaleDateString(language === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <li id={`story-${story.id}`} className="scroll-mt-28 flex flex-col overflow-hidden rounded-md border border-[#E6E6E1] bg-[#FAFAF8]">
      {story.photo ? (
        <img src={photoUrl(story.photo)} alt={alt?.text ?? ''} lang={alt?.lang} width={story.photo.w} height={story.photo.h} loading="lazy" className="w-full aspect-[4/3] object-cover block" />
      ) : null}
      <div className="p-5 sm:p-6">
        <time dateTime={story.date} className="text-[13px] text-[#5E6470]">
          {date}
        </time>
        <h3 lang={title.lang} className="mt-1.5 text-lg sm:text-xl font-bold text-[#111418] leading-snug break-words">
          {title.text}
        </h3>
        <div lang={body.lang} className="mt-2.5 space-y-3 text-[15px] text-[#5E6470] leading-relaxed break-words">
          {shown.split(/\n\s*\n/).map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
        {long ? (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-3 min-h-11 text-sm font-semibold text-[#586BB0] underline underline-offset-4">
            {open ? c.stories.readLess : c.stories.readMore}
          </button>
        ) : null}
      </div>
    </li>
  );
}

export function StoryList({ stories }: { stories: Story[] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
      {stories.map((s) => (
        <StoryCard key={s.id} story={s} />
      ))}
    </ul>
  );
}
