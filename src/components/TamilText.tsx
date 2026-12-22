import type { ReactNode } from 'react';

const TAMIL_FONT = { fontFamily: '"Hind Madurai", "Inter", system-ui, sans-serif' };

/** Marks Tamil-script text so screen readers and fonts treat it correctly. */
export function TamilText({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span lang="ta" className={className} style={TAMIL_FONT}>
      {children}
    </span>
  );
}
