import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/newsreader/latin-400.css';
import '@fontsource/newsreader/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import App from './App';
import './index.css';

// Register subdirectory-scoped offline PWA service worker in production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL || '/lab/retoma/';
    const normalized = base.endsWith('/') ? base : `${base}/`;
    navigator.serviceWorker
      .register(`${normalized}sw.js`, { scope: normalized })
      .catch(() => {
        // Non-fatal: app remains functional with IndexedDB even if SW is blocked
      });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
