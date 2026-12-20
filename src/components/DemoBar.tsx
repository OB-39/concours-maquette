import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Globe,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Tag,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PortalId } from '../types';

const PORTALS: {
  id: PortalId;
  label: string;
  shortLabel: string;
  domain: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'public', label: 'Portail Concours', shortLabel: 'Concours', domain: 'concours.enp.tg', icon: Globe },
  { id: 'ent', label: 'ENT Étudiant', shortLabel: 'ENT', domain: 'ent.enp.tg', icon: GraduationCap },
  { id: 'admin', label: 'Back-office Agent', shortLabel: 'Admin', domain: 'admin.enp.tg', icon: Building2 },
];

export function DemoBar() {
  const {
    state,
    activePortal,
    setActivePortal,
    toggleOfflineMode,
    toggleShowCdcRefs,
    resetDemo,
  } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const barRef = useRef<HTMLDivElement | null>(null);

  // Dynamically sync --enp-demobar-h so sticky headers/sidebars never overlap on any viewport
  useEffect(() => {
    const root = document.documentElement;
    if (collapsed || !barRef.current) {
      root.style.setProperty('--enp-demobar-h', '0px');
      return;
    }
    const updateHeight = () => {
      if (barRef.current) {
        const h = Math.ceil(barRef.current.getBoundingClientRect().height);
        root.style.setProperty('--enp-demobar-h', `${h}px`);
      }
    };
    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(barRef.current);
    window.addEventListener('resize', updateHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, [collapsed]);

  if (collapsed) {
    return (
      <div className="no-print fixed bottom-3 right-3 z-50">
        <button
          onClick={() => setCollapsed(false)}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0B2545] text-white text-[11px] font-mono uppercase tracking-[0.06em] border border-white/20 hover:bg-[#071A32] cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#14A09C]" />
          <span>Barre démo Lot 1</span>
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div ref={barRef} className="no-print sticky top-0 z-50 bg-[#071A32] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 min-h-[40px] py-1.5 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
        {/* Left: simulated multi-portal switcher */}
        <div className="flex items-center gap-1 sm:gap-1.5 no-scrollbar overflow-x-auto">
          <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9FB3C8] pr-2.5 shrink-0">
            <span className="w-1.5 h-1.5 bg-[#14A09C]" />
            Accès portails
          </span>
          {PORTALS.map((p) => {
            const Icon = p.icon;
            const active = activePortal === p.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setActivePortal(p.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'bg-[#008080] text-white border-[#14A09C]'
                    : 'text-[#CBD5E1] border-transparent hover:bg-white/10 hover:text-white'
                }`}
                title={`Simuler le sous-domaine ${p.domain}`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="sm:hidden">{p.shortLabel}</span>
                <span className="hidden sm:inline">{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: simulation controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={toggleOfflineMode}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer border ${
              state.offlineMode
                ? 'bg-rose-500/20 text-rose-200 border-rose-400/50'
                : 'bg-white/5 text-[#CBD5E1] border-white/15 hover:bg-white/10'
            }`}
            title="Simuler une coupure réseau (TEC-08 / faible connectivité)"
          >
            {state.offlineMode ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3 text-[#14A09C]" />}
            <span className="hidden sm:inline">{state.offlineMode ? 'Hors ligne' : 'Réseau OK'}</span>
          </button>

          <button
            onClick={toggleShowCdcRefs}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer border ${
              state.showCdcRefs
                ? 'bg-[#14A09C]/20 text-[#99E6E4] border-[#14A09C]/50'
                : 'bg-white/5 text-[#9FB3C8] border-white/15 hover:bg-white/10'
            }`}
            title="Afficher / masquer les références d'exigences du Cahier des charges v02"
          >
            <Tag className="w-3 h-3" />
            <span className="hidden sm:inline">Réf. CdC</span>
          </button>

          <button
            onClick={resetDemo}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] hover:bg-white/10 border border-white/15 cursor-pointer"
            title="Réinitialiser les données factices de la démonstration"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden md:inline">Réinit.</span>
          </button>

          <button
            onClick={() => setCollapsed(true)}
            className="p-1 text-[#9FB3C8] hover:bg-white/10 hover:text-white cursor-pointer"
            title="Masquer la barre de démonstration"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      {/* Institutional color split rule echoing the ENP logo */}
      <div className="h-[3px] w-full enp-accent-bar" />
    </div>
  );
}
