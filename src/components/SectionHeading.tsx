import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  theme?: 'light' | 'dark';
  accentColor?: 'blue' | 'red';
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  theme = 'light',
  accentColor = 'blue',
  action,
  className = '',
}: SectionHeadingProps) {
  const isCenter = align === 'center';
  const isDark = theme === 'dark';

  const eyebrowText = isDark ? 'text-[#B8C4EE]' : accentColor === 'red' ? 'text-[#CE272C]' : 'text-[#586BB0]';
  const markerBg = accentColor === 'red' ? 'bg-[#CE272C]' : isDark ? 'bg-[#B8C4EE]' : 'bg-[#586BB0]';
  const titleText = isDark ? 'text-[#FAFAF8]' : 'text-[#111418]';
  const subtitleText = isDark ? 'text-[#D9D9D4]' : 'text-[#5E6470]';

  return (
    <div
      className={[
        'flex flex-col gap-3',
        isCenter ? 'items-center text-center max-w-3xl mx-auto' : 'items-start text-left',
        className,
      ].join(' ')}
    >
      <div className={`inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] ${eyebrowText}`}>
        <span className={`w-6 h-[2px] ${markerBg}`} aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>

      <h2 className={`text-2xl sm:text-3xl lg:text-[2.35rem] font-bold leading-[1.18] ${titleText}`}>
        {title}
      </h2>

      {subtitle && (
        <p className={`text-base sm:text-[17px] leading-relaxed max-w-2xl ${subtitleText}`}>
          {subtitle}
        </p>
      )}

      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
