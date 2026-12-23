import { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Button } from './Button';

function Message() {
  const { c } = useLanguage();
  const e = c.common.loadError;
  return (
    <section role="alert" className="py-24 sm:py-32 bg-[#FAFAF8]">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#111418] leading-tight">{e.title}</h1>
        <p className="mt-4 mb-8 text-base sm:text-lg text-[#5E6470]">{e.text}</p>
        <Button variant="primary" size="lg" onClick={() => window.location.reload()}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{e.button}</span>
        </Button>
      </div>
    </section>
  );
}

/** When a page cannot be loaded, for example because the connection dropped, shows a message instead of an empty screen. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Message /> : this.props.children;
  }
}
