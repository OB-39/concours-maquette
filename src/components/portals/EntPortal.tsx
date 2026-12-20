import { useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileCheck2,
  GraduationCap,
  Home,
  Lock,
  Menu,
  QrCode,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { CAMPUSES, STUDENT_SCHEDULE } from '../../data/seed';
import { formatDateFr, formatFcfa, PAYMENT_METHOD_LABEL } from '../../utils/format';
import { CertificateModal } from '../CertificateModal';
import { PaymentModal } from '../PaymentModal';
import { Badge, Button, CdcRef, SectionHeader, StatCard } from '../ui/Primitives';
import { AdminEnrollmentView, PedagEnrollmentView } from './ent/EntEnrollmentViews';

const NAV_ITEMS = [
  { id: 'home', label: 'Tableau de bord', icon: Home, cdc: 'ENT-02' },
  { id: 'dossier', label: 'Dossier personnel', icon: User, cdc: 'ETU-01' },
  { id: 'inscription', label: 'Inscription admin', icon: ClipboardCheck, cdc: 'INS-01' },
  { id: 'pedagogique', label: 'Inscription pédag.', icon: BookOpen, cdc: 'INS-08' },
  { id: 'finances', label: 'Situation financière', icon: CreditCard, cdc: 'ETU-03' },
  { id: 'documents', label: 'Documents & QR', icon: FileCheck2, cdc: 'ETU-07' },
  { id: 'planning', label: 'Emploi du temps', icon: Calendar, cdc: 'ETU-04' },
  { id: 'lot2', label: 'Notes & Assiduité', icon: Lock, badge: 'Lot 2' },
] as const;

export function EntPortal() {
  const { state, entTab, setEntTab, payTuition, createDocumentRequest, openVerifyDoc, notify } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [newDocType, setNewDocType] = useState<'certificat_scolarite' | 'attestation_inscription' | 'releve_notes' | 'duplicata_carte'>('attestation_inscription');

  const enr = state.enrollments[0];
  const campusInfo = CAMPUSES[enr.campus];
  const netTuition = enr.tuitionTotal - enr.scholarshipExemption;
  const remaining = Math.max(0, netTuition - enr.tuitionPaid);
  const studentPayments = state.payments.filter(
    (p) => p.reference === enr.matricule || p.payerName === enr.fullName,
  );
  const myRequests = state.documentRequests.filter((r) => r.matricule === enr.matricule);

  const handleRequestDoc = () => {
    const labels = {
      certificat_scolarite: 'Certificat de scolarité 2026–2027',
      attestation_inscription: 'Attestation d’inscription 2026–2027',
      releve_notes: 'Relevé de notes provisoire (Lot 2)',
      duplicata_carte: 'Duplicata de carte d’étudiant',
    };
    createDocumentRequest(enr.matricule || enr.applicationRef, newDocType, labels[newDocType]);
  };

  return (
    <div className="min-h-[calc(100vh-44px)] bg-[#F5F7FA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar, Crisp institutional white with subtle border */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-[#DDE3EA] shrink-0 sticky top-[var(--enp-demobar-h,43px)] h-[calc(100vh-var(--enp-demobar-h,43px))] overflow-y-auto">
        <div className="p-5 border-b border-[#DDE3EA]">
          <img
            src="/assets/enp-logo-light-sm.png"
            alt="ENP"
            className="h-9 w-auto object-contain"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#008080]">
              ENT Étudiant
            </span>
            <CdcRef code="ENT-01" />
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = entTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setEntTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-[13px] transition-colors cursor-pointer border-l-[3px] ${
                  active
                    ? 'bg-[#0B2545] text-white border-[#008080] font-semibold'
                    : 'text-[#334155] border-transparent hover:bg-[#F5F7FA] hover:text-[#0B2545] font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#14A09C]' : 'text-[#64748B]'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {'badge' in item && item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 font-mono ${active ? 'bg-white/15 text-white' : 'bg-[#F3F6FA] text-[#52657A]'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Student compact identity card */}
        <div className="p-4 m-3 bg-[#F5F7FA] border border-[#DDE3EA] space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-[#0B2545] text-white font-bold text-xs flex items-center justify-center shrink-0">
              {enr.fullName
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0B2545] truncate">{enr.fullName}</p>
              <p className="text-[11px] font-mono text-[#008080] truncate">{enr.matricule}</p>
            </div>
          </div>
          <p className="text-[11px] text-[#52657A]">{campusInfo.shortName} · {enr.level}</p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-[var(--enp-demobar-h,43px)] z-20 bg-white border-b border-[#DDE3EA] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 border border-[#DDE3EA] text-[#0B2545] cursor-pointer"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0B2545] truncate">
                Espace Numérique de Travail, {campusInfo.shortName}
              </p>
              <p className="text-xs text-[#52657A] truncate hidden sm:block">
                Année académique {enr.academicYear} · {enr.institutionalEmail}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge tone={enr.adminStatus === 'validee' ? 'success' : 'warning'} dot className="hidden sm:inline-flex">
              {enr.adminStatus === 'validee' ? 'Inscrit 2026–2027' : 'Inscription en cours'}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => setCertOpen(true)}>
              <QrCode className="w-3.5 h-3.5 text-[#008080]" />
              <span className="hidden sm:inline">Certificat QR</span>
            </Button>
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
              <nav className="space-y-1 flex-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setEntTab(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium ${
                        entTab === item.id ? 'bg-[#0B2545] text-white' : 'text-[#334155]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {'badge' in item && item.badge && (
                        <span className="text-[10px] font-mono opacity-80">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="flex-1" onClick={() => setDrawerOpen(false)} />
          </div>
        )}

        {/* Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1160px] w-full mx-auto space-y-6">
          {entTab === 'home' && (
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Bienvenue sur votre ENT"
                title={`Bonjour, ${enr.fullName.split(' ')[0]}`}
                description={`${enr.cycle === 'ingenieur' ? 'Cycle Ingénieur' : 'Technicien supérieur'}, ${enr.specialty} · ${enr.level}`}
                cdc="ENT-02 · ENT-04 · ENT-05"
                action={
                  <Button variant="teal" size="sm" onClick={() => setEntTab('finances')}>
                    <CreditCard className="w-4 h-4" />
                    Régler une tranche
                  </Button>
                }
              />

              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                  label="Matricule ENP à vie"
                  value={enr.matricule || 'En attente'}
                  sub={campusInfo.name}
                  icon={GraduationCap}
                  accent="navy"
                  cdc="SOC-06"
                />
                <StatCard
                  label="Inscription admin & pédag."
                  value={enr.adminStatus === 'validee' ? 'Validée' : 'En cours'}
                  sub={enr.pedagStatus === 'validee' ? `Groupes ${enr.tdGroup} / ${enr.tpGroup}` : 'Choix UE à valider'}
                  icon={ClipboardCheck}
                  accent="teal"
                />
                <StatCard
                  label="Reste à payer"
                  value={formatFcfa(remaining)}
                  sub={`Payé : ${formatFcfa(enr.tuitionPaid)} sur ${formatFcfa(netTuition)}`}
                  icon={CreditCard}
                  accent={remaining > 0 ? 'warning' : 'success'}
                />
                <StatCard
                  label="Demandes de documents"
                  value={myRequests.length}
                  sub={`${myRequests.filter((r) => r.status === 'pret').length} prêt(s) avec QR`}
                  icon={FileCheck2}
                  accent="success"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Today's schedule */}
                <div className="lg:col-span-2 enp-card p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#008080]" />
                      Cours du jour : lundi
                    </h3>
                    <button
                      onClick={() => setEntTab('planning')}
                      className="text-xs font-semibold text-[#008080] hover:underline cursor-pointer"
                    >
                      Voir toute la semaine →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {STUDENT_SCHEDULE.filter((s) => s.day === 'Lun').map((slot) => (
                      <div
                        key={slot.id}
                        className="p-4 border border-[#DDE3EA] bg-[#F5F7FA] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-[#0B2545] bg-white px-2.5 py-1.5 border border-[#DDE3EA]">
                            {slot.time}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#0B2545]">
                              {slot.ueCode}, {slot.title}
                            </p>
                            <p className="text-xs text-[#52657A]">
                              {slot.room} · {slot.teacher} · {slot.group}
                            </p>
                          </div>
                        </div>
                        <Badge tone={slot.kind === 'TP' ? 'teal' : 'navy'}>{slot.kind}</Badge>
                      </div>
                    ))}
                  </div>

                  {/* Quick Student Card preview */}
                  <div className="pt-2">
                    <div className="bg-[#0B2545] text-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-4 border-l-[#008080]">
                      <div className="space-y-1">
                        <img src="/assets/enp-logo-dark-sm.png" alt="ENP" className="h-7 w-auto mb-1" />
                        <p className="text-xs text-[#99E6E4] font-semibold uppercase tracking-wider">
                          Carte d’étudiant numérique · {enr.academicYear}
                        </p>
                        <p className="text-base font-bold">{enr.fullName}</p>
                        <p className="font-mono text-xs text-[#CBD5E1]">{enr.matricule} · {campusInfo.shortName}</p>
                      </div>
                      <div className="bg-white p-2 shrink-0">
                        <QRCodeSVG
                          value={`https://verif.enp.tg/?code=${encodeURIComponent(enr.certificateCode || enr.matricule || '')}`}
                          size={68}
                          fgColor="#0B2545"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Targeted announcements */}
                <div className="enp-card p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#008080]" />
                      Annonces ciblées
                    </h3>
                    <CdcRef code="ENT-05" />
                  </div>
                  <div className="space-y-3">
                    {state.announcements.map((a) => (
                      <div
                        key={a.id}
                        className={`p-3.5 border text-xs space-y-1 ${
                          a.priority === 'important'
                            ? 'bg-amber-50/70 border-amber-200'
                            : 'bg-[#F5F7FA] border-[#DDE3EA]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#006666]">{a.scope}</span>
                          <span className="text-[#64748B]">{formatDateFr(a.date)}</span>
                        </div>
                        <p className="font-bold text-[#0B2545]">{a.title}</p>
                        <p className="text-[#52657A] leading-relaxed">{a.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {entTab === 'dossier' && (
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Identité unique"
                title="Dossier personnel de l’étudiant"
                description="Votre matricule ENP est attribué une fois et conservé durant tout votre parcours jusqu’au diplôme."
                cdc="ETU-01 · SOC-06 · SEC-04"
              />
              <div className="enp-card p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#008080]">État civil & identité</h3>
                  <dl className="space-y-2.5">
                    <Row label="Nom complet" value={enr.fullName} />
                    <Row label="Matricule ENP" value={enr.matricule || 'En attente'} mono />
                    <Row label="Référence concours d’origine" value={enr.applicationRef} mono />
                    <Row label="Adresse institutionnelle" value={enr.institutionalEmail || '-'} mono />
                    <Row label="E-mail personnel" value={enr.email} />
                    <Row label="Téléphone" value={enr.phone} mono />
                  </dl>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#008080]">Rattachement académique</h3>
                  <dl className="space-y-2.5">
                    <Row label="Campus" value={campusInfo.name} />
                    <Row label="Cycle" value={enr.cycle === 'ingenieur' ? 'Ingénieur (Bac+5)' : 'Technicien supérieur (Bac+3)'} />
                    <Row label="Spécialité" value={enr.specialty} />
                    <Row label="Niveau" value={enr.level} />
                    <Row label="Groupes TD / TP" value={`${enr.tdGroup || '-'} / ${enr.tpGroup || '-'}`} />
                  </dl>
                </div>
              </div>
              <div className="enp-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#008080] mt-0.5 shrink-0" />
                  <div className="text-xs text-[#52657A] space-y-0.5">
                    <p className="font-bold text-[#0B2545]">Vos droits IPDCP (loi n° 2019-014)</p>
                    <p>Vous pouvez demander la rectification de vos coordonnées ou l’export de votre dossier personnel en ligne.</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => notify('Demande de rectification transmise au Service Scolarité.', 'info')}
                >
                  Demander une rectification
                </Button>
              </div>
            </div>
          )}

          {entTab === 'inscription' && (
            <AdminEnrollmentView
              enrollment={enr}
              onPayClick={() => setPayOpen(true)}
              onCertClick={() => setCertOpen(true)}
            />
          )}

          {entTab === 'pedagogique' && <PedagEnrollmentView enrollment={enr} />}

          {entTab === 'finances' && (
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Droits & paiements"
                title="Situation financière et reçus officiels"
                description="Suivez votre échéancier de scolarité par tranches, vos bourses/exonérations et téléchargez vos reçus numérotés."
                cdc="ETU-03 · INS-03 · TRV-05"
                action={
                  remaining > 0 && (
                    <Button variant="teal" onClick={() => setPayOpen(true)}>
                      <CreditCard className="w-4 h-4" />
                      Payer une tranche ({formatFcfa(Math.min(remaining, 75000))})
                    </Button>
                  )
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <StatCard label="Droits annuels" value={formatFcfa(enr.tuitionTotal)} icon={CreditCard} accent="navy" />
                <StatCard label="Bourse / Exonération" value={formatFcfa(enr.scholarshipExemption)} icon={ShieldCheck} accent="teal" />
                <StatCard label="Total déjà réglé" value={formatFcfa(enr.tuitionPaid)} icon={CheckCircle2} accent="success" />
                <StatCard label="Solde restant" value={formatFcfa(remaining)} icon={Clock} accent={remaining > 0 ? 'warning' : 'success'} />
              </div>

              {/* Payment Schedule */}
              <div className="enp-card overflow-hidden">
                <div className="px-5 py-4 border-b border-[#DDE3EA] bg-[#F5F7FA]">
                  <h3 className="text-sm font-bold text-[#0B2545]">Échéancier 2026–2027 (3 tranches)</h3>
                </div>
                <div className="divide-y divide-[#DDE3EA] text-sm">
                  {[
                    { label: 'Tranche 1 (Inscription)', due: '30 nov. 2026', amount: Math.round(netTuition * 0.5), paid: enr.tuitionPaid >= Math.round(netTuition * 0.5) },
                    { label: 'Tranche 2 (Semestre 1)', due: '15 fév. 2027', amount: Math.round(netTuition * 0.25), paid: enr.tuitionPaid >= Math.round(netTuition * 0.75) },
                    { label: 'Tranche 3 (Solde)', due: '30 avr. 2027', amount: netTuition - Math.round(netTuition * 0.75), paid: remaining === 0 },
                  ].map((tr) => (
                    <div key={tr.label} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#0B2545]">{tr.label}</p>
                        <p className="text-xs text-[#64748B]">Échéance : {tr.due}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#0B2545] tabular-nums">{formatFcfa(tr.amount)}</span>
                        <Badge tone={tr.paid ? 'success' : 'warning'} dot>
                          {tr.paid ? 'Réglée' : 'À payer'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Receipts history */}
              <div className="enp-card overflow-hidden">
                <div className="px-5 py-4 border-b border-[#DDE3EA] bg-[#F5F7FA]">
                  <h3 className="text-sm font-bold text-[#0B2545]">Historique des transactions & reçus</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white border-b border-[#DDE3EA] text-xs text-[#52657A] uppercase">
                      <tr>
                        <th className="px-5 py-3">Reçu n°</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Moyen</th>
                        <th className="px-5 py-3 text-right">Montant</th>
                        <th className="px-5 py-3">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDE3EA]">
                      {studentPayments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-5 py-3 font-mono font-semibold text-[#0B2545]">{p.receiptNumber}</td>
                          <td className="px-5 py-3 text-[#52657A]">{formatDateFr(p.createdAt)}</td>
                          <td className="px-5 py-3 text-[#334155]">{PAYMENT_METHOD_LABEL[p.method]}</td>
                          <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatFcfa(p.amount)}</td>
                          <td className="px-5 py-3">
                            <Badge tone={p.status === 'rapproche' ? 'success' : p.status === 'confirme' ? 'teal' : 'warning'}>
                              {p.status === 'rapproche' ? 'Rapproché' : p.status === 'confirme' ? 'Confirmé' : 'En attente'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {entTab === 'documents' && (
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Actes administratifs"
                title="Demandes de documents & vérification QR"
                description="Commandez vos attestations en ligne et vérifiez vos certificats signés par le directeur de campus."
                cdc="ETU-07 · INS-13 · SCO-05"
              />

              <div className="enp-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                    Nouvelle demande de document
                  </label>
                  <select
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value as typeof newDocType)}
                    className="w-full px-3 py-2.5 border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-[#008080]"
                  >
                    <option value="attestation_inscription">Attestation d’inscription pédagogique</option>
                    <option value="certificat_scolarite">Certificat de scolarité signé</option>
                    <option value="duplicata_carte">Duplicata de carte d’étudiant</option>
                  </select>
                </div>
                <Button variant="teal" onClick={handleRequestDoc}>
                  Envoyer la demande
                </Button>
              </div>

              <div className="enp-card overflow-hidden">
                <div className="divide-y divide-[#DDE3EA]">
                  {myRequests.map((req) => (
                    <div key={req.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-[#0B2545]">{req.label}</p>
                        <p className="text-xs text-[#52657A]">
                          Demandé le {formatDateFr(req.requestedAt)}
                          {req.signedBy ? ` · Signé par ${req.signedBy}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={req.status === 'pret' ? 'success' : req.status === 'en_signature' ? 'warning' : 'info'}
                          dot
                        >
                          {req.status === 'pret' ? 'Prêt (QR actif)' : req.status === 'en_signature' ? 'En signature' : 'Soumise'}
                        </Badge>
                        {req.verificationCode && (
                          <>
                            <Button variant="outline" size="sm" onClick={() => setCertOpen(true)}>
                              Aperçu PDF
                            </Button>
                            <Button variant="teal" size="sm" onClick={() => openVerifyDoc(req.verificationCode!)}>
                              Vérifier QR
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {entTab === 'planning' && (
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Semaine type S1"
                title="Emploi du temps personnel"
                description={`${enr.specialty} · ${enr.level} · Groupes ${enr.tdGroup || 'TD-1'} / ${enr.tpGroup || 'TP-B'}`}
                cdc="ETU-04"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {STUDENT_SCHEDULE.map((slot) => (
                  <div key={slot.id} className="enp-card p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#008080]">{slot.day}</span>
                      <Badge tone={slot.kind === 'TP' ? 'teal' : slot.kind === 'TD' ? 'navy' : 'neutral'}>
                        {slot.kind}
                      </Badge>
                    </div>
                    <p className="font-mono text-xs text-[#52657A]">{slot.time}</p>
                    <p className="text-sm font-bold text-[#0B2545]">
                      {slot.ueCode}, {slot.title}
                    </p>
                    <p className="text-xs text-[#52657A]">
                      {slot.room} · {slot.teacher}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {entTab === 'lot2' && (
            <div className="space-y-6">
              <SectionHeader
                eyebrow="Feuille de route modulaire"
                title="Modules planifiés pour les Lots 2 et 3"
                description="L’architecture de l’ENT permet d’activer chaque brique de façon indépendante sans modifier le socle (MOD-01)."
                cdc="MOD-01 · ETU-05 à ETU-11"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: 'Notes & résultats de délibération', ref: 'ETU-05', lot: 'Lot 2 (T0+6→T0+10)', desc: 'Consultation des moyennes, crédits ECTS acquis, rang et relevés vérifiables par QR code.' },
                  { title: 'Assiduité & justificatifs d’absence', ref: 'ETU-06', lot: 'Lot 2–3', desc: 'Suivi du nombre d’absences par UE (reporté sur le PV d’examen) et dépôt de justificatifs.' },
                  { title: 'Réclamations sur une note', ref: 'ETU-08', lot: 'Lot 2', desc: 'Dépôt horodaté dans le délai paramétrable et suivi de l’instruction jusqu’au recalcul.' },
                  { title: 'Stages, PFE & évaluation anonyme', ref: 'ETU-09 · ETU-11', lot: 'Lot 3 (T0+10→T0+14)', desc: 'Offres, conventions, rapport de stage et questionnaires anonymes d’évaluation.' },
                ].map((m) => (
                  <div key={m.ref} className="enp-card p-5 bg-white/75 border-dashed border-[#CBD5E1] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="navy">{m.lot}</Badge>
                      <CdcRef code={m.ref} />
                    </div>
                    <h3 className="text-base font-bold text-[#0B2545] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#64748B]" />
                      {m.title}
                    </h3>
                    <p className="text-xs text-[#52657A] leading-relaxed">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Règlement d’une tranche de scolarité"
        reference={enr.matricule || enr.applicationRef}
        amount={Math.min(remaining > 0 ? remaining : 75000, 75000)}
        onConfirm={(method) => payTuition(enr.id, Math.min(remaining > 0 ? remaining : 75000, 75000), method)}
      />

      <CertificateModal
        open={certOpen}
        onClose={() => setCertOpen(false)}
        title="Certificat de scolarité"
        code={enr.certificateCode || 'ENP-CERT-2026-LM-0042'}
        holderName={enr.fullName}
        identifierLabel="matricule ENP"
        identifierValue={enr.matricule || 'ENP-2026-LM-0042'}
        campus={enr.campus}
        programme={`${enr.cycle === 'ingenieur' ? 'Ingénieur' : 'Technicien supérieur'}, ${enr.specialty}`}
        details={[
          { label: 'Année académique', value: enr.academicYear },
          { label: 'Niveau d’inscription', value: enr.level },
          { label: 'Groupes TD / TP', value: `${enr.tdGroup || 'TD-1'} / ${enr.tpGroup || 'TP-B'}` },
          { label: 'Statut administratif', value: enr.adminStatus === 'validee' ? 'Inscrit régulièrement' : 'En cours de validation' },
        ]}
        signerName={campusInfo.director}
        signerTitle={enr.campus === 'lome' ? 'Directeur du Campus de Lomé' : 'Directrice du Campus de Kara'}
        issuedAt={enr.enrolledAt}
      />
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[#F1F5F9] pb-2">
      <dt className="text-[#52657A]">{label}</dt>
      <dd className={`font-semibold text-[#0B2545] text-right ${mono ? 'font-mono text-xs' : ''}`}>{value}</dd>
    </div>
  );
}
