import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  lead: string;
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, lead, children }: PageHeaderProps) {
  return (
    <section className="relative bg-[#FFFFFF] border-b border-[#E6E6E1] overflow-hidden">
      <div className="bg-editorial-grid absolute inset-0 opacity-60 pointer-events-none" aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-22">
        <Reveal className="max-w-3xl min-w-0">
          <div className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#586BB0] mb-4">
            <span className="w-7 h-[2px] bg-[#CE272C]" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="text-[1.75rem] sm:text-4xl lg:text-[2.85rem] font-extrabold text-[#111418] leading-[1.16] tracking-tight break-words">
            {title}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#5E6470] leading-relaxed max-w-2xl">
            {lead}
          </p>
          {children && <div className="mt-7">{children}</div>}
        </Reveal>
      </div>
    </section>
  );
}
