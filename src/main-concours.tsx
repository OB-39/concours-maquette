import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PublicPortal } from './components/portals/PublicPortal';
import { Toasts } from './components/Toasts';
import { AppProvider } from './context/AppContext';
import './index.css';

// No DemoBar in Concours-only preview: align sticky header & sidebars to top:0 immediately
document.documentElement.style.setProperty('--enp-demobar-h', '0px');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#0B2545]">
        <div className="flex-1">
          <PublicPortal />
        </div>
        <Toasts />
      </div>
    </AppProvider>
  </StrictMode>,
);
