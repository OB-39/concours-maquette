import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  FileCheck2,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  WifiOff,
  X,
} from 'lucide-react';
import { CONCOURS_ONLY } from '../../config';
import { useApp } from '../../context/AppContext';
import { CAMPUSES, CONTEST_SESSIONS, DOC_TYPES, PROGRAMME_OFFERS } from '../../data/seed';
import type { AdmissionWay, CampusId, CycleId } from '../../types';
import { formatDateFr } from '../../utils/format';
import { Badge, Button, CdcRef } from '../ui/Primitives';
import { CampusHorizontalSlider, OdometerNumber, Reveal } from '../ui/Motion';
import { ApplicationTracking } from './public/ApplicationTracking';
import { ApplicationWizard } from './public/ApplicationWizard';

const WAY_LABEL: Record<AdmissionWay, string> = {
  concours_bacheliers: 'Concours bacheliers',
  admission_titre: 'Admission sur titre',
  passerelle: 'Passerelle (Bac+2 / Bac+3)',
};

export function PublicPortal() {
  const {
    state,
    publicView,
    setPublicView,
    authMode,
    setAuthMode,
    authReason,
    openAuthFor,
    startApplication,
    loginCandidate,
    registerCandidate,
    logoutCandidate,
    resetDemo,
  } = useApp();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [campusFilter, setCampusFilter] = useState<'all' | CampusId>('all');
  const [cycleFilter, setCycleFilter] = useState<'all' | CycleId>('all');
  const [showAllOffers, setShowAllOffers] = useState(false);
  const [docTab, setDocTab] = useState<'bacheliers' | 'passerelle'>('bacheliers');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const activeApp = state.applications.find((a) => a.reference === state.activeAppRef) || state.applications[0];
  const earliestOpenSession = CONTEST_SESSIONS.filter((s) => s.status === 'ouverte').sort((a, b) =>
    a.closesAt.localeCompare(b.closesAt),
  )[0];

  const isFiltered = campusFilter !== 'all' || cycleFilter !== 'all';
  const filteredOffers = PROGRAMME_OFFERS.filter((o) => {
    if (campusFilter !== 'all' && o.campus !== campusFilter) return false;
    if (cycleFilter !== 'all' && o.cycle !== cycleFilter) return false;
    return true;
  });
  const visibleOffers =
    isFiltered || showAllOffers ? filteredOffers : filteredOffers.slice(0, 8);

  const selectedDocSession =
    CONTEST_SESSIONS.find((s) => s.id === (docTab === 'passerelle' ? 'sess-pass-2026' : 'sess-ing-2026')) ||
    CONTEST_SESSIONS[0];
  const displayedDocs = DOC_TYPES.filter((d) => selectedDocSession.requiredDocTypes.includes(d.code));

  const heroCtaLabel = state.currentUserLoggedIn
    ? activeApp?.status === 'brouillon'
      ? 'Reprendre ma candidature'
      : 'Suivre mon dossier'
    : 'Déposer une candidature';

  const handleHeroPrimary = () => {
    if (!state.currentUserLoggedIn) {
      startApplication('sess-ing-2026');
      return;
    }
    setPublicView(activeApp?.status === 'brouillon' ? 'apply' : 'tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    if (publicView !== 'home') {
      setPublicView('home');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openApply = () => {
    if (!state.currentUserLoggedIn) {
      openAuthFor('apply', state.selectedSessionId);
      return;
    }
    setPublicView('apply');
  };

  const openTracking = () => {
    if (!state.currentUserLoggedIn) {
      openAuthFor('tracking');
      return;
    }
    setPublicView('tracking');
  };

  const jumpToCampusOffers = (c: CampusId) => {
    setCampusFilter(c);
    setCycleFilter('all');
    document.getElementById('formations')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-[calc(100vh-44px)] flex flex-col bg-white">
      {/* Main Header */}
      <header className="sticky top-[var(--enp-demobar-h,43px)] z-30 bg-white border-b border-[#DDE3EA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-[72px] sm:h-[80px] flex items-center justify-between gap-4">
          <button
            onClick={() => {
              setPublicView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3.5 text-left cursor-pointer shrink-0"
          >
            <img
              src="./assets/enp-logo-light-sm.png"
              alt="École Nationale Polytechnique"
              className="h-10 sm:h-12 w-auto object-contain"
            />
          </button>

          <nav className="hidden lg:flex items-center h-full gap-8">
            <button
              onClick={() => scrollToSection('campus')}
              className="h-full inline-flex items-center text-[14px] font-medium text-[#0B2545] hover:border-[#0B2545] border-b-2 border-transparent -mb-px cursor-pointer"
            >
              Campus
            </button>
            <button
              onClick={() => scrollToSection('admissions')}
              className="h-full inline-flex items-center text-[14px] font-medium text-[#0B2545] hover:border-[#0B2545] border-b-2 border-transparent -mb-px cursor-pointer"
            >
              Admissions
            </button>
            <button
              onClick={() => scrollToSection('formations')}
              className="h-full inline-flex items-center text-[14px] font-medium text-[#0B2545] hover:border-[#0B2545] border-b-2 border-transparent -mb-px cursor-pointer"
            >
              Formations
            </button>
            <button
              onClick={openApply}
              className={`h-full inline-flex items-center text-[14px] font-medium cursor-pointer border-b-2 -mb-px ${
                publicView === 'apply'
                  ? 'border-[#008080] text-[#006666]'
                  : 'border-transparent text-[#0B2545] hover:border-[#0B2545]'
              }`}
            >
              Ma candidature
            </button>
            <button
              onClick={openTracking}
              className={`h-full inline-flex items-center text-[14px] font-medium cursor-pointer border-b-2 -mb-px ${
                publicView === 'tracking'
                  ? 'border-[#008080] text-[#006666]'
                  : 'border-transparent text-[#0B2545] hover:border-[#0B2545]'
              }`}
            >
              Suivi de dossier
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {state.currentUserLoggedIn ? (
              <>
                <button
                  onClick={() => setPublicView('tracking')}
                  className="text-right pr-3 cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#0B2545] leading-tight">
                    {activeApp?.person.firstName} {activeApp?.person.lastName}
                  </p>
                  <p className="text-[11px] font-mono text-[#008080] leading-tight mt-0.5">
                    {activeApp?.reference}
                  </p>
                </button>
                <Button variant="outline" size="sm" onClick={logoutCandidate}>
                  <LogOut className="w-3.5 h-3.5" />
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => openAuthFor('tracking')}>
                  <LogIn className="w-4 h-4" />
                  Se connecter
                </Button>
                <Button variant="teal" size="md" onClick={() => startApplication('sess-ing-2026')}>
                  Candidater
                </Button>
              </>
            )}
          </div>

          <button
            className="lg:hidden p-2 border border-[#C5D0DC] text-[#0B2545] cursor-pointer"
            onClick={() => setMobileMenu((v) => !v)}
            aria-label="Menu"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="lg:hidden border-t border-[#DDE3EA] bg-white px-4 py-3 space-y-1">
            <button
              onClick={() => {
                scrollToSection('campus');
                setMobileMenu(false);
              }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0B2545]"
            >
              Campus
            </button>
            <button
              onClick={() => {
                scrollToSection('admissions');
                setMobileMenu(false);
              }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0B2545]"
            >
              Admissions
            </button>
            <button
              onClick={() => {
                scrollToSection('formations');
                setMobileMenu(false);
              }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0B2545]"
            >
              Formations
            </button>
            <button
              onClick={() => {
                openApply();
                setMobileMenu(false);
              }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0B2545]"
            >
              Ma candidature
            </button>
            <button
              onClick={() => {
                openTracking();
                setMobileMenu(false);
              }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#0B2545]"
            >
              Suivi de dossier
            </button>
            <div className="pt-3 mt-2 border-t border-[#DDE3EA] flex gap-2">
              {state.currentUserLoggedIn ? (
                <Button variant="outline" size="sm" className="w-full" onClick={logoutCandidate}>
                  Déconnexion
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      openAuthFor('tracking');
                      setMobileMenu(false);
                    }}
                  >
                    Se connecter
                  </Button>
                  <Button
                    variant="teal"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      startApplication('sess-ing-2026');
                      setMobileMenu(false);
                    }}
                  >
                    Candidater
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Offline banner */}
      {state.offlineMode && (
        <div className="bg-[#FCF7EC] border-b border-[#F3D79B] px-4 py-2.5 text-xs text-[#92400E]">
          <div className="max-w-[1360px] mx-auto flex items-center gap-2.5 font-medium">
            <WifiOff className="w-4 h-4 text-[#B45309] shrink-0" />
            Connexion instable ou hors ligne. Vos saisies sont enregistrées dans ce navigateur.
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {(publicView === 'auth' ||
          ((publicView === 'apply' || publicView === 'tracking') && !state.currentUserLoggedIn)) && (
          <AuthView
            mode={authMode}
            onModeChange={setAuthMode}
            reason={authReason || (publicView === 'tracking' ? 'tracking' : 'apply')}
            onLogin={loginCandidate}
            onRegister={registerCandidate}
            onBack={() => setPublicView('home')}
          />
        )}

        {publicView === 'apply' && state.currentUserLoggedIn && <ApplicationWizard />}

        {publicView === 'tracking' && state.currentUserLoggedIn && <ApplicationTracking />}

        {publicView === 'home' && (
          <>
            {/* 1. Hero Photograph with subtle slow zoom & smooth entrance */}
            <section className="relative bg-[#0B2545] overflow-hidden">
              <img
                src="./assets/hero-campus.jpg"
                alt="École Nationale Polytechnique"
                className="enp-hero-img w-full h-[460px] sm:h-[520px] lg:h-[560px] object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(7, 26, 50, 0.90) 0%, rgba(11, 37, 69, 0.70) 44%, rgba(11, 37, 69, 0.06) 100%)',
                }}
              />

              <div className="absolute inset-0 flex items-center">
                <div className="max-w-[1360px] mx-auto px-4 sm:px-8 w-full">
                  <div className="max-w-2xl space-y-6 text-white">
                    <p className="enp-hero-stagger-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#99E6E4]">
                      Admissions 2026-2027
                    </p>

                    <h1 className="enp-hero-stagger-1 text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.025em] leading-[1.09] text-white">
                      Formation d’ingénieurs et de techniciens supérieurs au Togo.
                    </h1>

                    <p className="enp-hero-stagger-2 text-base sm:text-lg text-[#E2E8F0] leading-relaxed max-w-xl font-normal">
                      Portail officiel de scolarité pour déposer votre dossier de concours, suivre son instruction et
                      procéder à votre inscription.
                    </p>

                    <div className="enp-hero-stagger-3 space-y-3.5 pt-2">
                      <div className="flex flex-wrap items-center gap-3.5">
                        <Button variant="teal" size="lg" onClick={handleHeroPrimary}>
                          {heroCtaLabel}
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                        <button
                          onClick={() => scrollToSection('formations')}
                          className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white border border-white/75 hover:bg-white hover:text-[#0B2545] transition-colors cursor-pointer"
                        >
                          Voir les spécialités
                        </button>
                      </div>
                      {earliestOpenSession && (
                        <p className="text-xs text-[#CBD5E1]">
                          Prochaine clôture :{' '}
                          <span className="font-medium text-white">
                            {formatDateFr(earliestOpenSession.closesAt)}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. FIRST SECTION: Chiffres clés with odometer roulette animation (zero vertical lines!) */}
            <section className="bg-[#0B2545] text-white border-t border-white/10">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                {[
                  { num: '500', label: 'Étudiants inscrits', sub: 'Promotion 2026-2027' },
                  { num: '2 500', label: 'Capacité cible', sub: 'Horizon cinq ans' },
                  { num: '21', label: 'Parcours ouverts', sub: 'Cycles Ingénieur & TS' },
                  { num: '7', label: 'Guichets régionaux', sub: 'Lomé, Kara et 5 DRE' },
                ].map((k, idx) => (
                  <Reveal key={k.label} delayMs={idx * 80} className="space-y-1.5">
                    <div className="w-8 h-[2px] bg-[#14A09C] mb-3" />
                    <p className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-white">
                      <OdometerNumber value={k.num} />
                    </p>
                    <p className="text-sm font-semibold text-[#99E6E4] pt-1">{k.label}</p>
                    <p className="text-xs text-[#CBD5E1]">{k.sub}</p>
                  </Reveal>
                ))}
              </div>
            </section>

            {/* 3. SECOND SECTION: Implantation with smooth horizontal campus photo slider */}
            <section id="campus" className="bg-[#F5F7FA] border-b border-[#DDE3EA]">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-28 space-y-14">
                <Reveal>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#0B2545]">
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[#008080]">
                        Implantation
                      </span>
                      <h2 className="text-3xl sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0B2545]">
                        Campus de Lomé et de Kara
                      </h2>
                    </div>
                    <p className="text-sm text-[#506176] max-w-md md:text-right">
                      La Direction de l’Administration des Études et de la Scolarité coordonne la gestion académique des
                      deux sites.
                    </p>
                  </div>
                </Reveal>

                {/* Horizontal auto-scrolling campus photography carousel (pause on hover + controls) */}
                <Reveal delayMs={100}>
                  <CampusHorizontalSlider
                    slides={[
                      {
                        src: './assets/campus-lome.jpg',
                        alt: 'Atrium et hall d’enseignement, Campus de Lomé',
                        caption: 'Atrium et salles d’enseignement',
                        location: 'Campus de Lomé',
                      },
                      {
                        src: './assets/campus-kara.jpg',
                        alt: 'Laboratoire énergies renouvelables et maintenance, Campus de Kara',
                        caption: 'Laboratoire énergies et systèmes',
                        location: 'Campus de Kara (ENP-CK)',
                      },
                      {
                        src: './assets/campus-biblio.jpg',
                        alt: 'Bibliothèque universitaire et espace d’étude numérique',
                        caption: 'Bibliothèque et salle d’étude',
                        location: 'Campus de Lomé',
                      },
                      {
                        src: './assets/campus-atelier.jpg',
                        alt: 'Atelier de génie civil et mécanique',
                        caption: 'Atelier génie civil et mécanique',
                        location: 'Campus de Kara (ENP-CK)',
                      },
                    ]}
                  />
                </Reveal>

                {/* Clean side-by-side campus identity blocks */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Reveal delayMs={80}>
                    <article className="bg-white border border-[#DDE3EA] p-7 sm:p-8 flex flex-col justify-between gap-6 h-full transition-colors hover:border-[#0B2545]">
                      <div className="space-y-2.5">
                        <span className="text-xs font-semibold uppercase tracking-[0.07em] text-[#008080]">
                          {CAMPUSES.lome.region}
                        </span>
                        <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
                          Campus de Lomé
                        </h3>
                        <p className="text-sm text-[#506176]">Direction : {CAMPUSES.lome.director}</p>
                        <p className="text-xs text-[#506176] flex items-center gap-1.5 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#008080] shrink-0" />
                          {CAMPUSES.lome.address}
                        </p>
                      </div>
                      <div className="pt-5 border-t border-[#DDE3EA] flex items-center justify-between gap-3">
                        <span className="text-xs font-mono text-[#506176]">{CAMPUSES.lome.phone}</span>
                        <button
                          onClick={() => jumpToCampusOffers('lome')}
                          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545] hover:text-[#008080] cursor-pointer shrink-0"
                        >
                          Voir les filières
                          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                    </article>
                  </Reveal>

                  <Reveal delayMs={160}>
                    <article className="bg-white border border-[#DDE3EA] p-7 sm:p-8 flex flex-col justify-between gap-6 h-full transition-colors hover:border-[#0B2545]">
                      <div className="space-y-2.5">
                        <span className="text-xs font-semibold uppercase tracking-[0.07em] text-[#008080]">
                          {CAMPUSES.kara.region} (ENP-CK)
                        </span>
                        <h3 className="text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
                          Campus de Kara
                        </h3>
                        <p className="text-sm text-[#506176]">Direction : {CAMPUSES.kara.director}</p>
                        <p className="text-xs text-[#506176] flex items-center gap-1.5 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#008080] shrink-0" />
                          {CAMPUSES.kara.address}
                        </p>
                      </div>
                      <div className="pt-5 border-t border-[#DDE3EA] flex items-center justify-between gap-3">
                        <span className="text-xs font-mono text-[#506176]">{CAMPUSES.kara.phone}</span>
                        <button
                          onClick={() => jumpToCampusOffers('kara')}
                          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2545] hover:text-[#008080] cursor-pointer shrink-0"
                        >
                          Voir les filières
                          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </button>
                      </div>
                    </article>
                  </Reveal>
                </div>
              </div>
            </section>

            {/* 4. Admissions et calendrier des sessions */}
            <section id="admissions" className="max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24 space-y-10">
              <Reveal>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#0B2545]">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[#008080]">
                        Admissions
                      </span>
                      <CdcRef code="CON-01" />
                    </div>
                    <h2 className="text-3xl sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0B2545]">
                      Concours et calendrier des sessions
                    </h2>
                  </div>
                  <p className="text-sm text-[#506176] max-w-md md:text-right">
                    Les modalités financières et de paiement sont précisées dans chaque dossier de candidature.
                  </p>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7">
                {CONTEST_SESSIONS.map((s, idx) => {
                  const isOpen = s.status === 'ouverte';
                  return (
                    <Reveal key={s.id} delayMs={idx * 90} className="h-full">
                    <article
                      className={`h-full bg-white border border-[#C5D0DC] border-t-[3px] flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 ${
                        isOpen ? 'border-t-[#0B2545] hover:border-[#0B2545]' : 'border-t-[#94A3B8] hover:border-[#506176]'
                      }`}
                    >
                      {/* Top frame: session code & status */}
                      <div>
                        <div className="px-7 py-4 border-b border-[#DDE3EA] flex items-center justify-between gap-3 bg-[#F5F7FA]">
                          <span className="text-[11px] font-mono font-medium text-[#506176] tracking-[0.03em]">
                            {s.code}
                          </span>
                          <Badge tone={isOpen ? 'teal' : 'warning'}>
                            {isOpen ? 'Session ouverte' : 'À venir'}
                          </Badge>
                        </div>

                        {/* Content */}
                        <div className="p-7 space-y-3.5">
                          <h3 className="text-[20px] font-semibold tracking-[-0.018em] text-[#0B2545] leading-snug">
                            {s.title}
                          </h3>
                          <p className="text-[14px] text-[#506176] leading-relaxed">{s.description}</p>
                        </div>
                      </div>

                      {/* Schedule & CTA */}
                      <div>
                        <dl className="px-7 py-4 bg-[#F5F7FA] border-y border-[#DDE3EA] space-y-2.5 text-sm">
                          <div className="flex items-center justify-between gap-4">
                            <dt className="text-[#506176]">Voie</dt>
                            <dd className="font-medium text-[#0B2545] text-right">{WAY_LABEL[s.way]}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-4 pt-2.5 border-t border-[#DDE3EA]">
                            <dt className="text-[#506176]">Clôture des dossiers</dt>
                            <dd className="font-semibold text-[#0B2545]">{formatDateFr(s.closesAt)}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-4 pt-2.5 border-t border-[#DDE3EA]">
                            <dt className="text-[#506176]">Date des épreuves</dt>
                            <dd className="font-semibold text-[#006666]">{formatDateFr(s.examDate)}</dd>
                          </div>
                        </dl>

                        <div className="p-6">
                          <Button
                            variant={isOpen ? 'teal' : 'outline'}
                            className="w-full"
                            disabled={!isOpen}
                            onClick={() => startApplication(s.id)}
                          >
                            {isOpen ? 'Déposer un dossier' : `Ouverture le ${formatDateFr(s.opensAt)}`}
                            {isOpen && <ArrowRight className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    </article>
                    </Reveal>
                  );
                })}
              </div>
            </section>

            {/* 5. Catalogue des spécialités (compact par défaut, aucune répétition de prix) */}
            <section id="formations" className="bg-[#F5F7FA] border-t border-[#DDE3EA]">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24 space-y-8">
                <Reveal>
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#0B2545]">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[#008080]">
                          Catalogue des formations
                        </span>
                        <CdcRef code="SOC-02 · CdC §1.1" />
                      </div>
                      <h2 className="text-3xl sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0B2545]">
                        Spécialités et capacités d’accueil
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex border border-[#C5D0DC] bg-white">
                        {(['all', 'lome', 'kara'] as const).map((c) => (
                          <button
                            key={c}
                            onClick={() => {
                              setCampusFilter(c);
                              setShowAllOffers(false);
                            }}
                            className={`px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                              campusFilter === c ? 'bg-[#0B2545] text-white' : 'text-[#506176] hover:text-[#0B2545]'
                            }`}
                          >
                            {c === 'all' ? 'Tous campus' : c === 'lome' ? 'Lomé' : 'Kara'}
                          </button>
                        ))}
                      </div>
                      <div className="inline-flex border border-[#C5D0DC] bg-white">
                        {(['all', 'ingenieur', 'technicien'] as const).map((cy) => (
                          <button
                            key={cy}
                            onClick={() => {
                              setCycleFilter(cy);
                              setShowAllOffers(false);
                            }}
                            className={`px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                              cycleFilter === cy ? 'bg-[#008080] text-white' : 'text-[#506176] hover:text-[#0B2545]'
                            }`}
                          >
                            {cy === 'all' ? 'Tous cycles' : cy === 'ingenieur' ? 'Ingénieur' : 'Technicien sup.'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>

                <div className="flex items-center justify-between gap-3 text-xs text-[#506176]">
                  <span>
                    {visibleOffers.length === filteredOffers.length
                      ? `${filteredOffers.length} spécialité${filteredOffers.length > 1 ? 's' : ''} affichée${filteredOffers.length > 1 ? 's' : ''}`
                      : `${visibleOffers.length} sur ${filteredOffers.length} spécialités affichées`}
                  </span>
                  {isFiltered && (
                    <button
                      type="button"
                      onClick={() => {
                        setCampusFilter('all');
                        setCycleFilter('all');
                      }}
                      className="font-semibold text-[#008080] hover:text-[#0B2545] cursor-pointer"
                    >
                      Réinitialiser les filtres
                    </button>
                  )}
                </div>

                <Reveal delayMs={90}>
                  <div className="bg-white border-y border-[#DDE3EA] overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-white border-b border-[#DDE3EA] text-xs font-semibold uppercase tracking-[0.05em] text-[#506176]">
                        <tr>
                          <th className="px-5 py-4">Spécialité et département</th>
                          <th className="px-5 py-4">Campus</th>
                          <th className="px-5 py-4">Cycle</th>
                          <th className="px-5 py-4 text-right">Places</th>
                          <th className="px-5 py-4 text-right">Durée</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DDE3EA]">
                        {visibleOffers.map((o) => (
                          <tr key={o.id} className="hover:bg-[#F5F7FA] transition-colors">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-[#0B2545]">{o.specialty}</p>
                              <p className="text-xs text-[#64748B] mt-0.5">{o.department}</p>
                            </td>
                            <td className="px-5 py-4">
                              <Badge tone={o.campus === 'lome' ? 'navy' : 'teal'}>
                                {CAMPUSES[o.campus].shortName}
                              </Badge>
                            </td>
                            <td className="px-5 py-4 text-[#334155]">
                              {o.cycle === 'ingenieur' ? 'Ingénieur (Bac+5)' : 'Technicien supérieur (Bac+3)'}
                            </td>
                            <td className="px-5 py-4 text-right font-mono font-medium text-[#0B2545]">
                              {o.places}
                            </td>
                            <td className="px-5 py-4 text-right font-medium text-[#334155]">
                              {o.durationYears} ans
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Reveal>

                {!isFiltered && filteredOffers.length > 8 && (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => setShowAllOffers((v) => !v)}
                    >
                      {showAllOffers
                        ? 'Réduire la liste'
                        : `Afficher les ${filteredOffers.length} spécialités`}
                    </Button>
                  </div>
                )}
              </div>
            </section>

            {/* 6. Informations pratiques (section blanche équilibrée à hauteur égale) */}
            <section className="bg-white border-t border-[#DDE3EA]">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24 space-y-12">
                <Reveal>
                  <div className="pb-6 border-b border-[#0B2545] space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[#008080]">
                      Informations pratiques
                    </span>
                    <h2 className="text-3xl sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0B2545]">
                      Préparer son dossier
                    </h2>
                  </div>
                </Reveal>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                  <Reveal delayMs={60} className="h-full">
                    <div className="h-full bg-white border border-[#DDE3EA] border-t-[3px] border-t-[#0B2545] flex flex-col">
                      <div className="px-6 sm:px-7 py-5 border-b border-[#DDE3EA] flex flex-wrap items-center justify-between gap-3 bg-[#F5F7FA]">
                        <div className="flex items-center gap-2.5">
                          <FileCheck2 className="w-5 h-5 text-[#008080]" />
                          <h3 className="text-lg font-semibold text-[#0B2545]">Pièces constitutives</h3>
                          <CdcRef code="CON-03" />
                        </div>
                        <div className="inline-flex border border-[#C5D0DC] bg-white">
                          <button
                            type="button"
                            onClick={() => setDocTab('bacheliers')}
                            className={`px-3 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                              docTab === 'bacheliers' ? 'bg-[#0B2545] text-white' : 'text-[#506176] hover:text-[#0B2545]'
                            }`}
                          >
                            Bacheliers
                          </button>
                          <button
                            type="button"
                            onClick={() => setDocTab('passerelle')}
                            className={`px-3 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                              docTab === 'passerelle' ? 'bg-[#008080] text-white' : 'text-[#506176] hover:text-[#0B2545]'
                            }`}
                          >
                            Passerelles
                          </button>
                        </div>
                      </div>
                      <ul className="divide-y divide-[#DDE3EA] px-6 sm:px-7 text-sm flex-1">
                        {displayedDocs.map((d) => (
                          <li key={d.code} className="py-4 flex items-start justify-between gap-4">
                            <div>
                              <p className="font-semibold text-[#0B2545]">{d.label}</p>
                              <p className="text-xs text-[#64748B] mt-0.5">{d.description}</p>
                            </div>
                            <span className="text-xs font-mono text-[#506176] shrink-0">
                              {d.acceptedFormats} · {d.maxSizeMb} Mo
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>

                  <Reveal delayMs={140} className="h-full">
                    <div className="h-full bg-white border border-[#DDE3EA] border-t-[3px] border-t-[#008080] flex flex-col">
                      <div className="px-6 sm:px-7 py-5 border-b border-[#DDE3EA] flex items-center gap-2.5 bg-[#F5F7FA]">
                        <Building2 className="w-5 h-5 text-[#0B2545]" />
                        <h3 className="text-lg font-semibold text-[#0B2545]">Dépôt assisté</h3>
                        <CdcRef code="CON-04" />
                      </div>
                      <div className="p-6 sm:p-7 flex flex-col flex-1 gap-6">
                        <p className="text-sm text-[#506176] leading-relaxed">
                          Les candidats sans accès Internet peuvent déposer leur dossier physique dans l’un des
                          guichets régionaux partenaires pour enregistrement officiel.
                        </p>
                        <ol className="divide-y divide-[#DDE3EA] border-y border-[#DDE3EA] text-sm flex-1">
                          <li className="py-4 flex items-start gap-3.5">
                            <span className="text-[11px] font-mono font-semibold text-[#008080] pt-0.5">01</span>
                            <div>
                              <p className="font-semibold text-[#0B2545]">Public concerné</p>
                              <p className="text-xs text-[#64748B] mt-0.5">
                                Candidats des préfectures éloignées ou sans connexion stable.
                              </p>
                            </div>
                          </li>
                          <li className="py-4 flex items-start gap-3.5">
                            <span className="text-[11px] font-mono font-semibold text-[#008080] pt-0.5">02</span>
                            <div>
                              <p className="font-semibold text-[#0B2545]">Pièces papier requises</p>
                              <p className="text-xs text-[#64748B] mt-0.5">
                                Dossier complet avec photo passeport et copies lisibles des justificatifs.
                              </p>
                            </div>
                          </li>
                          <li className="py-4 flex items-start gap-3.5">
                            <span className="text-[11px] font-mono font-semibold text-[#008080] pt-0.5">03</span>
                            <div>
                              <p className="font-semibold text-[#0B2545]">Récépissé immédiat</p>
                              <p className="text-xs text-[#64748B] mt-0.5">
                                Référence unique remise sur place pour suivre l’avancement en ligne.
                              </p>
                            </div>
                          </li>
                        </ol>
                        <div className="mt-auto pt-1">
                          <Button variant="outline" size="md" onClick={openApply}>
                            Déposer en ligne
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                </div>
              </div>
            </section>

            {/* 7. FAQ concise */}
            <section className="bg-[#F5F7FA] border-t border-[#DDE3EA]">
              <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-20 sm:py-24 space-y-10">
                <Reveal>
                  <div className="pb-6 border-b border-[#0B2545] space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-[0.09em] text-[#008080]">
                      Questions fréquentes
                    </span>
                    <h2 className="text-3xl sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0B2545]">
                      Précisions sur les candidatures
                    </h2>
                  </div>
                </Reveal>

                <Reveal delayMs={80}>
                  <div className="bg-white border border-[#DDE3EA] divide-y divide-[#DDE3EA]">
                    {[
                      {
                        q: 'Puis-je postuler si mes résultats définitifs du Bac ne sont pas encore publiés ?',
                        a: 'Vous pouvez créer votre compte et préparer votre brouillon dès maintenant, puis ajouter le relevé officiel avant la date de clôture de la session.',
                      },
                      {
                        q: 'Combien de spécialités puis-je choisir dans une même candidature ?',
                        a: 'Chaque dossier permet de classer deux spécialités distinctes au sein d’un même campus (Lomé ou Kara).',
                      },
                      {
                        q: 'Comment régler les frais de concours sans carte bancaire ?',
                        a: 'Le portail accepte Mobile Money (Mixx by Yas et Flooz) ainsi que le versement en agence bancaire partenaire à partir de la référence générée.',
                      },
                      {
                        q: 'Que se passe-t-il en cas de coupure réseau pendant la saisie ?',
                        a: 'Votre brouillon est enregistré automatiquement à chaque étape afin de reprendre la candidature sans perte d’information.',
                      },
                    ].map((item, idx) => {
                      const open = openFaq === idx;
                      return (
                        <div key={item.q}>
                          <button
                            type="button"
                            onClick={() => setOpenFaq(open ? null : idx)}
                            aria-expanded={open}
                            className="w-full px-6 sm:px-7 py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#F5F7FA] transition-colors"
                          >
                            <span className="text-sm sm:text-base font-semibold text-[#0B2545]">
                              {item.q}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#008080] shrink-0 transition-transform duration-200 ${
                                open ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {open && (
                            <div className="px-6 sm:px-7 pb-5 text-sm text-[#506176] leading-relaxed max-w-3xl">
                              {item.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Reveal>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Institutional Footer (contact courriel sans répéter les adresses ni les numéros de la section Campus) */}
      <footer className="bg-[#0B2545] text-white">
        <div className="h-[3px] w-full bg-[#008080]" />
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-sm">
          <div className="space-y-4">
            <img
              src="./assets/enp-logo-dark-sm.png"
              alt="École Nationale Polytechnique"
              className="h-11 w-auto object-contain"
            />
            <p className="text-[#CBD5E1] text-xs leading-relaxed max-w-sm">
              Établissement public d’enseignement supérieur à caractère scientifique, technique et professionnel.
              Conformité à la loi togolaise n° 2019-014 (IPDCP).
            </p>
          </div>
          <div className="space-y-2 border-t md:border-t-0 border-white/15 pt-5 md:pt-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#99E6E4]">Contacts scolarité</p>
            <p className="text-xs text-[#E2E8F0]">Lomé : {CAMPUSES.lome.email}</p>
            <p className="text-xs text-[#E2E8F0]">Kara : {CAMPUSES.kara.email}</p>
          </div>
          <div className="space-y-2 border-t md:border-t-0 border-white/15 pt-5 md:pt-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#99E6E4]">Services en ligne</p>
            <div className="flex flex-col items-start gap-1.5 text-xs">
              <button
                onClick={openApply}
                className="text-[#E2E8F0] hover:text-[#99E6E4] cursor-pointer"
              >
                Déposer une candidature
              </button>
              <button
                onClick={openTracking}
                className="text-[#E2E8F0] hover:text-[#99E6E4] cursor-pointer"
              >
                Suivi de dossier
              </button>
              {CONCOURS_ONLY && (
                <button
                  onClick={resetDemo}
                  className="text-[#9FB3C8] hover:text-white cursor-pointer pt-1"
                >
                  Réinitialiser l’aperçu
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 sm:px-8">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9FB3C8]">
            <span>© 2026 École Nationale Polytechnique, Direction de l’Administration des Études et de la Scolarité</span>
            <span>République Togolaise</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AuthView({
  mode,
  onModeChange,
  reason,
  onLogin,
  onRegister,
  onBack,
}: {
  mode: 'login' | 'register';
  onModeChange: (m: 'login' | 'register') => void;
  reason: 'apply' | 'tracking';
  onLogin: (email: string) => void;
  onRegister: (d: { lastName: string; firstName: string; email: string; phone: string }) => void;
  onBack: () => void;
}) {
  const [email, setEmail] = useState(mode === 'login' ? 'koffi.mensah@exemple.tg' : '');
  const [password, setPassword] = useState(mode === 'login' ? '••••••••••' : '');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [phone, setPhone] = useState('+228 ');
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.includes('@')) errs.email = 'Adresse e-mail invalide.';
    if (mode === 'register') {
      if (!lastName.trim()) errs.lastName = 'Nom obligatoire.';
      if (!firstName.trim()) errs.firstName = 'Prénoms obligatoires.';
      if (phone.trim().length < 8) errs.phone = 'Numéro de téléphone togolais requis.';
      if (!consent) errs.consent = 'Veuillez accepter la notice de protection des données.';
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (mode === 'login') onLogin(email);
    else onRegister({ lastName, firstName, email, phone });
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20 space-y-6">
      <button
        onClick={onBack}
        className="text-xs font-semibold text-[#506176] hover:text-[#0B2545] cursor-pointer"
      >
        ← Retour à l’accueil
      </button>

      <div className="bg-white border border-[#DDE3EA] border-t-2 border-t-[#0B2545] p-7 sm:p-9 space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#008080]">
              Espace candidat
            </span>
            <CdcRef code="CON-02 · SEC-04" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
            {mode === 'login' ? 'Connexion au compte' : 'Créer un compte candidat'}
          </h1>
          <p className="text-xs text-[#506176] leading-relaxed">
            {reason === 'tracking'
              ? 'Connectez-vous à votre compte pour consulter l’état d’avancement de votre dossier.'
              : 'La création d’un compte est obligatoire avant de déposer une candidature et votre photo passeport.'}
          </p>
        </div>

        <div className="grid grid-cols-2 border border-[#C5D0DC]">
          <button
            type="button"
            onClick={() => {
              onModeChange('register');
              setEmail('');
              setPassword('');
            }}
            className={`py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
              mode === 'register' ? 'bg-[#0B2545] text-white' : 'bg-white text-[#506176]'
            }`}
          >
            Créer un compte
          </button>
          <button
            type="button"
            onClick={() => {
              onModeChange('login');
              setEmail('koffi.mensah@exemple.tg');
              setPassword('••••••••••');
            }}
            className={`py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
              mode === 'login' ? 'bg-[#0B2545] text-white' : 'bg-white text-[#506176]'
            }`}
          >
            J’ai un compte
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[#0B2545]">Nom *</label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 w-full px-3 py-2.5 border border-[#C5D0DC] text-sm focus:outline-none focus:border-[#008080]"
                  placeholder="EX: AMOU"
                />
                {errors.lastName && <p className="text-[11px] text-rose-700 mt-1">{errors.lastName}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-[#0B2545]">Prénoms *</label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 w-full px-3 py-2.5 border border-[#C5D0DC] text-sm focus:outline-none focus:border-[#008080]"
                  placeholder="Ex: Kossi Jean"
                />
                {errors.firstName && <p className="text-[11px] text-rose-700 mt-1">{errors.firstName}</p>}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[#0B2545]">Adresse e-mail *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 border border-[#C5D0DC] text-sm focus:outline-none focus:border-[#008080]"
              placeholder="prenom.nom@exemple.tg"
            />
            {errors.email && <p className="text-[11px] text-rose-700 mt-1">{errors.email}</p>}
          </div>

          {mode === 'register' && (
            <div>
              <label className="text-xs font-medium text-[#0B2545]">Téléphone (SMS résultats) *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 border border-[#C5D0DC] text-sm font-mono focus:outline-none focus:border-[#008080]"
                placeholder="+228 90 00 00 00"
              />
              {errors.phone && <p className="text-[11px] text-rose-700 mt-1">{errors.phone}</p>}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[#0B2545]">Mot de passe *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 border border-[#C5D0DC] text-sm focus:outline-none focus:border-[#008080]"
            />
          </div>

          {mode === 'register' && (
            <label className="flex items-start gap-2.5 text-xs text-[#506176] bg-[#F5F7FA] p-3.5 border border-[#DDE3EA]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#008080]"
              />
              <span>
                J’accepte le traitement de mes données conformément à la <strong>loi n° 2019-014</strong> (IPDCP).
              </span>
            </label>
          )}
          {errors.consent && <p className="text-[11px] text-rose-700">{errors.consent}</p>}

          <Button type="submit" variant="teal" size="lg" className="w-full">
            {mode === 'login' ? 'Se connecter' : 'Créer mon compte et continuer'}
          </Button>

          {mode === 'login' && (
            <p className="text-[11px] text-[#64748B] text-center pt-1">
              Compte existant pour test : <span className="font-mono text-[#0B2545]">koffi.mensah@exemple.tg</span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
