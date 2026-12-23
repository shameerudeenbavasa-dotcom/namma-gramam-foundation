import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Mail } from 'lucide-react';
import { ORGANISATION_DATA } from '../data/organisation';
import { useLanguage } from '../i18n/LanguageContext';
import { Button, ExternalLinkButton } from './Button';

/** The box is much shorter than the form it replaces, so it is brought into view and receives the focus. */
const show = (box: HTMLDivElement | null) => {
  if (!box) return;
  box.scrollIntoView({ block: box.offsetHeight > window.innerHeight * 0.7 ? 'start' : 'center' });
  box.focus({ preventScroll: true });
};

/** Takes the place of a form after sending. */
export function FormResult({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <div
      ref={show}
      role="status"
      tabIndex={-1}
      className="scroll-mt-28 rounded-lg bg-white border border-[#E6E6E1] border-t-4 border-t-[#586BB0] p-6 sm:p-8 space-y-5 shadow-xs outline-none"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-7 h-7 text-[#586BB0] shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#111418]">{title}</h2>
          <p className="mt-2 text-sm sm:text-base text-[#5E6470] leading-relaxed">{text}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function CopyButton({ text, label, variant }: { text: string; label: string; variant: 'primary' | 'secondary' }) {
  const { c } = useLanguage();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: the words are on the page and can be selected by hand.
    }
  };
  return (
    <Button variant={variant} size="md" onClick={copy}>
      {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
      <span>{copied ? c.contact.form.copied : label}</span>
    </Button>
  );
}

/** Shown when the visitor's own email app is used. The whole message stays on the page, in case no email app opens. */
export function EmailFallback({ href, message, onBack }: { href: string; message: string; onBack: () => void }) {
  const { c } = useLanguage();
  const f = c.contact.form;
  return (
    <FormResult
      title={f.sentTitle}
      text={
        <>
          {f.sentBody}{' '}
          <a href={`mailto:${ORGANISATION_DATA.contact.email}`} className="font-semibold text-[#586BB0] underline underline-offset-4 break-all">
            {ORGANISATION_DATA.contact.email}
          </a>
        </>
      }
    >
      <p className="max-h-72 overflow-y-auto whitespace-pre-line break-words rounded-md border border-[#E6E6E1] p-4 text-sm text-[#111418]" tabIndex={0}>
        {message}
      </p>
      <div className="flex flex-wrap gap-3">
        <CopyButton text={message} label={f.copyMessage} variant="primary" />
        <CopyButton text={ORGANISATION_DATA.contact.email} label={f.copyEmail} variant="secondary" />
        <ExternalLinkButton href={href} variant="secondary" size="md">
          <Mail className="w-4 h-4" aria-hidden="true" />
          <span>{f.openAgain}</span>
        </ExternalLinkButton>
        <Button variant="ghost" size="md" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{f.backToForm}</span>
        </Button>
      </div>
    </FormResult>
  );
}
