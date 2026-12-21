import type { ReactNode } from 'react';
import { Clock3 } from 'lucide-react';

interface PendingNoteProps {
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}

/** Clearly marks content that NGF has not yet confirmed, so nothing unverified is presented as final. */
export function PendingNote({ children, tone = 'light', className = '' }: PendingNoteProps) {
  const isDark = tone === 'dark';
  return (
    <div
      className={[
        'flex items-start gap-2.5 rounded-md border-2 border-dashed p-4 text-sm leading-relaxed',
        isDark
          ? 'border-white/25 bg-white/5 text-[#D3D9EC]'
          : 'border-[#586BB0]/35 bg-[#EEF0F7]/70 text-[#1E2548]',
        className,
      ].join(' ')}
    >
      <Clock3 className={`w-4 h-4 mt-0.5 shrink-0 ${isDark ? 'text-[#B8C4EE]' : 'text-[#586BB0]'}`} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
