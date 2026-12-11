import { StrictMode, Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
const App = lazy(() => import('./App'));
import { Soundboard } from './soundboard/Soundboard';

function Root() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return hash.startsWith('#studio') ? (
    <Suspense fallback={<div style={{ padding: 40, fontFamily: 'sans-serif' }}>Studio khul raha hai...</div>}>
      <App />
    </Suspense>
  ) : (
    <Soundboard />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
