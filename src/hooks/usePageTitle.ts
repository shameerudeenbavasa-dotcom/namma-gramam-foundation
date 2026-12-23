import { useEffect } from 'react';

/** Names the browser tab, and tells screen reader users when another page has opened. */
export function usePageTitle(title: string) {
  useEffect(() => {
    const opened = document.title !== title;
    document.title = title;
    const spoken = document.getElementById('page-name');
    if (opened && spoken) spoken.textContent = title;
  }, [title]);
}
