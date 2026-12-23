import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { loadSiteContent } from './data/siteContent';
import './styles/fonts.css';
import './styles/index.css';

// Changed pictures and stories are read first, so visitors never see an old picture flash past.
void loadSiteContent().then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
