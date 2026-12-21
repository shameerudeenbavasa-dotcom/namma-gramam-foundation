import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';
import { TamilText } from './TamilText';

/** NGF's motto in the visitor's language: Tamil script on Tamil pages, the English spelling on English pages. */
export function IdentityPhrase({ className = '' }: { className?: string }) {
  const { language } = useLanguage();
  return language === 'ta' ? (
    <TamilText className={className}>{ORGANISATION_DATA.identityPhraseTamil}</TamilText>
  ) : (
    <span className={className}>{ORGANISATION_DATA.identityPhraseEnglish}</span>
  );
}
