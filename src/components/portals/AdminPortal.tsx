import { useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  FileSearch,
  History,
  LayoutDashboard,
  Lock,
  Menu,
  ShieldCheck,
  Sliders,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { CAMPUSES, STAFF_ROLE_META } from '../../data/seed';
import type { CampusId, StaffRole } from '../../types';
import { formatFcfa } from '../../utils/format';
import { Badge, Button, CdcRef, SectionHeader, StatCard } from '../ui/Primitives';
import { ConcoursQueueView, ThresholdSimulatorView } from './admin/AdminConcoursViews';
import { AuditLogView, EnrollmentValidationView, PaymentsReconciliationView } from './admin/AdminOpsViews';

const ADMIN_TABS = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'concours', label: 'File Concours', icon: FileSearch },
  { id: 'simulation', label: 'Simulation seuils', icon: Sliders },
  { id: 'inscriptions', label: 'Inscriptions', icon: ClipboardCheck },
  { id: 'paiements', label: 'Paiements & caisse', icon: Wallet },
  { id: 'audit', label: 'Journal d’audit', icon: History },
] as const;

export function AdminPortal() {
  const {
    state,
    adminTab,
    setAdminTab,
    setStaffRole,
    setStaffCampusFilter,
    toggleTwoFactor,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const roleMeta = STAFF_ROLE_META[state.staffRole];
  const campusFilter = state.staffCampusFilter;

  const scopedApps = state.applications.filter((a) => campusFilter === 'all' || a.campus === campusFilter);
  const scopedEnrollments = state.enrollments.filter((e) => campusFilter === 'all' || e.campus === campusFilter);
  const scopedPayments = state.payments.filter((p) => campusFilter === 'all' || p.campus === campusFilter);

  const totalCollected = scopedPayments
    .filter((p) => p.status !== 'echec' && p.status !== 'en_attente')
    .reduce((sum, p) => sum + p.amount, 0);

  const chartData = [
    {
      name: 'Lomé',
      Candidatures: state.applications.filter((a) => a.campus === 'lome').length,
      Recevables: state.applications.filter((a) => a.campus === 'lome' && ['recevable', 'admis', 'preselectionne'].includes(a.status)).length,
      Inscrits: state.enrollments.filter((e) => e.campus === 'lome').length,
    },
    {
      name: 'Kara',
      Candidatures: state.applications.filter((a) => a.campus === 'kara').length,
      Recevables: state.applications.filter((a) => a.campus === 'kara' && ['recevable', 'admis', 'preselectionne'].includes(a.status)).length,
      Inscrits: state.enrollments.filter((e) => e.campus === 'kara').length,
    },
  ];

  const revenueChartData = [
    {
      name: 'TMoney',
      Montant: scopedPayments.filter((p) => p.method === 'tmoney').reduce((s, p) => s + p.amount, 0),
    },
    {
      name: 'Flooz',
      Montant: scopedPayments.filter((p) => p.method === 'flooz').reduce((s, p) => s + p.amount, 0),
    },
    {
      name: 'Carte',
      Montant: scopedPayments.filter((p) => p.method === 'carte').reduce((s, p) => s + p.amount, 0),
    },
    {
      name: 'Banque',
      Montant: scopedPayments.filter((p) => p.method === 'banque').reduce((s, p) => s + p.amount, 0),
    },
  ];

  const visibleTabs = ADMIN_TABS.filter((t) => roleMeta.allowedTabs.includes(t.id));

  return (
    <div className="min-h-[calc(100vh-44px)] bg-[#F5F7FA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-[#DDE3EA] shrink-0 sticky top-[var(--enp-demobar-h,43px)] h-[calc(100vh-var(--enp-demobar-h,43px))] overflow-y-auto">
        <div className="p-5 border-b border-[#DDE3EA]">
          <img src="/assets/enp-logo-light-sm.png" alt="ENP" className="h-9 w-auto object-contain" />
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0B2545]">
              Back-office admin
            </span>
            <CdcRef code="SEC-10" />
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {visibleTabs.map((item) => {
            const Icon = item.icon;
            const active = adminTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] transition-colors cursor-pointer border-l-[3px] ${
                  active
                    ? 'bg-[#0B2545] text-white border-[#008080] font-semibold'
                    : 'text-[#334155] border-transparent hover:bg-[#F5F7FA] hover:text-[#0B2545] font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#14A09C]' : 'text-[#64748B]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Role / Isolation info */}
        <div className="p-4 m-3 bg-[#F3F6FA] border border-[#D4DFE9] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#0B2545]">{roleMeta.actorName}</span>
            <ShieldCheck className="w-4 h-4 text-[#008080]" />
          </div>
          <p className="text-[#334155]">{roleMeta.shortLabel}</p>
          <p className="text-[11px] text-[#52657A]">
            Périmètre :{' '}
            <strong>{campusFilter === 'all' ? 'Lomé & Kara (général)' : CAMPUSES[campusFilter].shortName}</strong>
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Bar, Role Switcher + Campus Scope + 2FA */}
        <header className="sticky top-[var(--enp-demobar-h,43px)] z-20 bg-white border-b border-[#DDE3EA] px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 border border-[#DDE3EA] text-[#0B2545] cursor-pointer"
                onClick={() => setDrawerOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#52657A] hidden sm:inline">
                  Profil actif :
                </label>
                <select
                  value={state.staffRole}
                  onChange={(e) => setStaffRole(e.target.value as StaffRole)}
                  className="px-2.5 py-1.5 border border-[#CBD5E1] text-xs font-semibold text-[#0B2545] bg-white focus:outline-none focus:border-[#008080]"
                >
                  {(Object.keys(STAFF_ROLE_META) as StaffRole[]).map((r) => (
                    <option key={r} value={r}>
                      {STAFF_ROLE_META[r].shortLabel}
                    </option>
                  ))}
                </select>

                {/* Campus isolation selector */}
                <div className="inline-flex items-center gap-1 bg-[#F5F7FA] border border-[#DDE3EA] p-0.5 ">
                  <Building2 className="w-3.5 h-3.5 text-[#52657A] ml-1.5" />
                  {(!roleMeta.campusLocked ? (['all', 'lome', 'kara'] as const) : (['lome', 'kara'] as const)).map(
                    (c) => (
                      <button
                        key={c}
                        onClick={() => setStaffCampusFilter(c as CampusId | 'all')}
                        className={`px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                          campusFilter === c ? 'bg-[#008080] text-white' : 'text-[#52657A] hover:text-[#0B2545]'
                        }`}
                      >
                        {c === 'all' ? 'Tous' : c === 'lome' ? 'Lomé' : 'Kara'}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={toggleTwoFactor}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border cursor-pointer ${
                state.staffTwoFactorVerified
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
              title="Cliquer pour simuler l'état 2FA (SEC-07)"
            >
              {state.staffTwoFactorVerified ? <ShieldCheck className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{state.staffTwoFactorVerified ? '2FA vérifiée' : '2FA requise'}</span>
              <CdcRef code="SEC-07" className="ml-0.5" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-[#0B2545]/50 flex">
            <div className="w-72 bg-white h-full p-4 flex flex-col gap-3 ">
              <div className="flex items-center justify-between pb-3 border-b border-[#DDE3EA]">
                <img src="/assets/enp-logo-light-sm.png" alt="ENP" className="h-8 w-auto" />
                <button onClick={() => setDrawerOpen(false)} className="p-1.5 hover:bg-slate-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {visibleTabs.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setAdminTab(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium ${
                        adminTab === item.id ? 'bg-[#0B2545] text-white' : 'text-[#334155]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="flex-1" onClick={() => setDrawerOpen(false)} />
          </div>
        )}

        {/* 2FA Gate Simulation */}
        {!state.staffTwoFactorVerified ? (
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="enp-card p-8 max-w-md w-full text-center space-y-4">
              <div className="w-12 h-12 bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#0B2545]">Authentification à deux facteurs requise</h2>
              <p className="text-sm text-[#52657A]">
                Conformément à l’exigence <strong>SEC-07</strong>, l’accès aux dossiers sensibles, finances et
                signatures requiert une validation 2FA (application TOTP ou code sécurisé).
              </p>
              <Button variant="teal" size="lg" className="w-full" onClick={toggleTwoFactor}>
                <ShieldCheck className="w-4 h-4" />
                Valider le code 2FA (simulation)
              </Button>
            </div>
          </main>
        ) : (
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto space-y-6">
            {adminTab === 'dashboard' && (
              <div className="space-y-6">
                <SectionHeader
                  eyebrow="Pilotage Lot 1"
                  title={
                    campusFilter === 'all'
                      ? 'Tableau de bord consolidé : Lomé et Kara'
                      : `Tableau de bord, Campus de ${CAMPUSES[campusFilter].shortName}`
                  }
                  description={`Connecté en tant que ${roleMeta.label}. Cloisonnement automatique des données par campus.`}
                  cdc="INS-14 · TRV-08 · SEC-10"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <StatCard
                    label="Candidatures actives"
                    value={scopedApps.length}
                    sub={`${scopedApps.filter((a) => a.status === 'en_controle' || a.status === 'soumise').length} à instruire`}
                    icon={FileSearch}
                    accent="navy"
                  />
                  <StatCard
                    label="Dossiers recevables / admis"
                    value={scopedApps.filter((a) => ['recevable', 'preselectionne', 'admis'].includes(a.status)).length}
                    sub={`${scopedApps.filter((a) => a.status === 'piece_manquante').length} pièce(s) manquante(s)`}
                    icon={Users}
                    accent="teal"
                  />
                  <StatCard
                    label="Inscriptions enregistrées"
                    value={scopedEnrollments.length}
                    sub={`${scopedEnrollments.filter((e) => e.adminStatus === 'validee').length} validée(s) avec certificat QR`}
                    icon={ClipboardCheck}
                    accent="success"
                  />
                  <StatCard
                    label="Recettes encaissées"
                    value={formatFcfa(totalCollected)}
                    sub={`${scopedPayments.filter((p) => p.status === 'confirme' || p.status === 'en_attente').length} à rapprocher`}
                    icon={Wallet}
                    accent="warning"
                  />
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="enp-card p-6 border-t-2 border-t-[#0B2545]">
              <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B2545]">Comparaison inter-campus</h3>
                        <p className="text-xs text-[#52657A]">Candidatures, dossiers recevables et inscrits</p>
                      </div>
                      <Badge tone="navy">Échantillon démo</Badge>
                    </div>
                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                          <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{ borderRadius: 0, border: '1px solid #E2E8F0', fontSize: 12 }}
                          />
                          <Bar dataKey="Candidatures" fill="#0B2545" radius={0} />
                          <Bar dataKey="Recevables" fill="#008080" radius={0} />
                          <Bar dataKey="Inscrits" fill="#14A09C" radius={0} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

            <div className="enp-card p-6 border-t-2 border-t-[#0B2545]">
              <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#0B2545]">Recettes par moyen de paiement</h3>
                        <p className="text-xs text-[#52657A]">Cumul en FCFA sur le périmètre affiché</p>
                      </div>
                      <CdcRef code="TRV-06" />
                    </div>
                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueChartData} margin={{ top: 10, right: 12, left: 6, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                          <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} axisLine={false} tickLine={false} />
                          <YAxis
                            tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                            tick={{ fontSize: 11, fill: '#64748B' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            formatter={(val: number) => [formatFcfa(val), 'Montant']}
                            contentStyle={{ borderRadius: 0, border: '1px solid #E2E8F0', fontSize: 12 }}
                          />
                          <Bar dataKey="Montant" fill="#008080" radius={0} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'concours' && <ConcoursQueueView />}
            {adminTab === 'simulation' && <ThresholdSimulatorView />}
            {adminTab === 'inscriptions' && <EnrollmentValidationView />}
            {adminTab === 'paiements' && <PaymentsReconciliationView />}
            {adminTab === 'audit' && <AuditLogView />}
          </main>
        )}
      </div>
    </div>
  );
}
