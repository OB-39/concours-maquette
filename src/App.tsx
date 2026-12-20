import { lazy, Suspense, useEffect } from 'react';
import { DemoBar } from './components/DemoBar';
import { PublicPortal } from './components/portals/PublicPortal';
import { Toasts } from './components/Toasts';
import { CONCOURS_ONLY } from './config';
import { AppProvider, useApp } from './context/AppContext';

const EntPortal = lazy(() =>
  import('./components/portals/EntPortal').then((m) => ({ default: m.EntPortal })),
);
const AdminPortal = lazy(() =>
  import('./components/portals/AdminPortal').then((m) => ({ default: m.AdminPortal })),
);
const VerifyPortal = lazy(() =>
  import('./components/portals/VerifyPortal').then((m) => ({ default: m.VerifyPortal })),
);

// Ensure sticky header and sidebars align at top:0 before first paint in Concours-only mode
if (CONCOURS_ONLY && typeof document !== 'undefined') {
  document.documentElement.style.setProperty('--enp-demobar-h', '0px');
}

function PortalFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white">
      <p className="text-xs font-mono uppercase tracking-[0.08em] text-[#506176]">
        Chargement de l’espace…
      </p>
    </div>
  );
}

function AppShell() {
  const { activePortal, setActivePortal } = useApp();

  useEffect(() => {
    if (CONCOURS_ONLY && activePortal !== 'public') {
      setActivePortal('public');
    }
  }, [activePortal, setActivePortal]);

  if (CONCOURS_ONLY) {
    return (
      <div className="min-h-screen flex flex-col bg-white text-[#0B2545]">
        <div className="flex-1">
          <PublicPortal />
        </div>
        <Toasts />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B2545]">
      <DemoBar />
      <div className="flex-1">
        {activePortal === 'public' && <PublicPortal />}
        {activePortal !== 'public' && (
          <Suspense fallback={<PortalFallback />}>
            {activePortal === 'ent' && <EntPortal />}
            {activePortal === 'admin' && <AdminPortal />}
            {activePortal === 'verify' && <VerifyPortal />}
          </Suspense>
        )}
      </div>
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
