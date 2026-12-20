import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  MailCheck,
  MapPin,
} from 'lucide-react';
import { CONCOURS_ONLY } from '../../../config';
import { useApp } from '../../../context/AppContext';
import { CAMPUSES, CONTEST_SESSIONS, DOC_TYPES, PROGRAMME_OFFERS } from '../../../data/seed';
import {
  APPLICATION_STATUS_META,
  formatDateFr,
  formatDateTimeFr,
  formatFcfa,
  PAYMENT_STATUS_META,
} from '../../../utils/format';
import { CertificateModal } from '../../CertificateModal';
import { PaymentModal } from '../../PaymentModal';
import { Badge, Button, CdcRef } from '../../ui/Primitives';

const TIMELINE_STAGES = [
  { key: 'brouillon', code: '01', label: 'Brouillon' },
  { key: 'soumise', code: '02', label: 'Soumise' },
  { key: 'en_controle', code: '03', label: 'Contrôle des pièces' },
  { key: 'recevable', code: '04', label: 'Recevable' },
  { key: 'admis', code: '05', label: 'Décision' },
];

export function ApplicationTracking() {
  const {
    state,
    payContestFee,
    confirmAdmissionAndStartEnrollment,
    setPublicView,
    setDraftStep,
    setActivePortal,
    setEntTab,
  } = useApp();
  const [payOpen, setPayOpen] = useState(false);
  const [convocationOpen, setConvocationOpen] = useState(false);

  const app = state.applications.find((a) => a.reference === state.activeAppRef) || state.applications[0];
  const session = CONTEST_SESSIONS.find((s) => s.id === app.sessionId) || CONTEST_SESSIONS[0];
  const statusMeta = APPLICATION_STATUS_META[app.status];
  const payMeta = PAYMENT_STATUS_META[app.feeStatus];
  const offer1 = PROGRAMME_OFFERS.find((o) => o.id === app.choices[0]?.offerId);
  const offer2 = PROGRAMME_OFFERS.find((o) => o.id === app.choices[1]?.offerId);
  const linkedEnrollment = state.enrollments.find((e) => e.applicationRef === app.reference);
  const photoDoc = app.documents.find((d) => d.type === 'photo_identite');

  const initials = `${(app.person.firstName || 'E')[0]}${(app.person.lastName || 'N')[0]}`.toUpperCase();

  const stageIndex =
    app.status === 'brouillon'
      ? 0
      : app.status === 'soumise'
        ? 1
        : app.status === 'en_controle' || app.status === 'piece_manquante'
          ? 2
          : app.status === 'recevable' || app.status === 'preselectionne'
            ? 3
            : 4;

  const rejectedDocs = app.documents.filter((d) => d.checkStatus === 'rejete');

  const openWizardStep = (s: number) => {
    setDraftStep(s);
    setPublicView('apply');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F5F7FA] min-h-[calc(100vh-124px)]">
      {/* Institutional Header Band */}
      <div className="bg-white border-b border-[#DDE3EA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-10 space-y-7">
          <button
            type="button"
            onClick={() => setPublicView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#506176] hover:text-[#0B2545] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour à l’accueil
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex items-start gap-5 min-w-0">
              {/* Candidate Portrait or Monogram */}
              <div className="hidden sm:flex w-[68px] h-[86px] border border-[#C5D0DC] bg-[#F5F7FA] items-center justify-center overflow-hidden shrink-0">
                {photoDoc?.previewUrl ? (
                  <img
                    src={photoDoc.previewUrl}
                    alt={`${app.person.firstName} ${app.person.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-semibold tracking-[0.04em] text-[#0B2545]">{initials}</span>
                )}
              </div>

              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#008080]">
                    Suivi de dossier
                  </span>
                  <span className="text-xs font-mono text-[#506176]">{app.reference}</span>
                  <Badge tone={statusMeta.tone} dot>
                    {statusMeta.label}
                  </Badge>
                  <CdcRef code="CON-05 · CON-06 · CON-10 · CON-18" />
                </div>
                <h1 className="text-2xl sm:text-[34px] font-semibold tracking-[-0.025em] text-[#0B2545] leading-tight">
                  {app.person.firstName} {app.person.lastName}
                </h1>
                <p className="text-sm text-[#506176]">
                  {session.title} · {CAMPUSES[app.campus].name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {app.status === 'brouillon' ? (
                <Button variant="teal" size="md" onClick={() => openWizardStep(0)}>
                  Compléter ma candidature
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => setPublicView('apply')}>
                  Consulter le dossier
                </Button>
              )}
            </div>
          </div>

          {/* 5-Stage Rectangular Framed Progression */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 pt-2">
            {TIMELINE_STAGES.map((st, idx) => {
              const completed = idx < stageIndex;
              const current = idx === stageIndex;
              const frameStyle = current
                ? app.status === 'piece_manquante'
                  ? 'border-[#991B1B] border-t-[3px] border-t-[#991B1B] bg-white'
                  : app.status === 'admis'
                    ? 'border-[#0B2545] border-t-[3px] border-t-[#059669] bg-white'
                    : 'border-[#0B2545] border-t-[3px] border-t-[#0B2545] bg-white'
                : completed
                  ? 'border-[#B6DCDB] border-t-[3px] border-t-[#008080] bg-[#F5F7FA]'
                  : 'border-[#DDE3EA] bg-white';
              return (
                <div
                  key={st.key}
                  className={`border p-4 transition-colors ${frameStyle} ${
                    idx === TIMELINE_STAGES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-mono font-semibold ${
                        current ? 'text-[#0B2545]' : completed ? 'text-[#008080]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {completed ? <Check className="w-3.5 h-3.5 inline" /> : st.code}
                    </span>
                    {current && (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#008080]">
                        Actuel
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[13px] mt-2 leading-snug ${
                      current
                        ? 'font-semibold text-[#0B2545]'
                        : completed
                          ? 'font-medium text-[#334155]'
                          : 'text-[#94A3B8]'
                    }`}
                  >
                    {st.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Status Banner: Admitted */}
        {app.status === 'admis' && (
          <div className="bg-[#0B2545] text-white border-t-[3px] border-t-[#14A09C] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-[#99E6E4]">
                <CheckCircle2 className="w-4 h-4" />
                Liste principale
              </p>
              <h2 className="text-2xl sm:text-[30px] font-semibold tracking-[-0.02em] leading-snug">
                Admission prononcée en {offer1?.specialty}
              </h2>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Ouvrez directement votre inscription administrative avec vos informations déjà validées.
              </p>
            </div>
            <div className="shrink-0">
              {CONCOURS_ONLY ? (
                <span className="inline-flex items-center px-4 py-2.5 text-xs font-medium text-[#CBD5E1] border border-white/25">
                  Inscription ouverte dans le module ENT
                </span>
              ) : linkedEnrollment ? (
                <Button
                  variant="teal"
                  size="lg"
                  onClick={() => {
                    setActivePortal('ent');
                    setEntTab('inscription');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Ouvrir mon inscription ENT
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  variant="teal"
                  size="lg"
                  onClick={() => confirmAdmissionAndStartEnrollment(app.reference)}
                >
                  Passer à l’inscription sans ressaisie
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Status Banner: Draft */}
        {app.status === 'brouillon' && (
          <div className="bg-white border border-[#DDE3EA] border-t-[3px] border-t-[#B45309] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#92400E]">
                Dossier non transmis
              </p>
              <p className="text-base font-semibold text-[#0B2545]">
                Votre candidature est encore en cours de préparation.
              </p>
              <p className="text-xs sm:text-sm text-[#506176]">
                Complétez vos pièces obligatoires (dont la photo passeport) puis validez l’envoi avant le{' '}
                {formatDateFr(session.closesAt)}.
              </p>
            </div>
            <Button variant="primary" size="md" className="shrink-0" onClick={() => openWizardStep(2)}>
              Reprendre mon dossier
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Status Banner: Missing / Rejected Document */}
        {app.status === 'piece_manquante' && (
          <div className="bg-white border border-[#E5B8B8] border-t-[3px] border-t-[#991B1B] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#991B1B] mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#991B1B]">
                  Action requise : {rejectedDocs.length > 1 ? 'pièces à remplacer' : 'pièce à remplacer'}
                </p>
                <p className="text-xs sm:text-sm text-[#506176]">
                  La scolarité demande le remplacement d’une ou plusieurs pièces justificatives afin de poursuivre
                  l’instruction de votre dossier.
                </p>
              </div>
            </div>
            <Button variant="danger" size="sm" className="shrink-0" onClick={() => openWizardStep(2)}>
              Corriger les pièces
            </Button>
          </div>
        )}

        {/* 2-Column Editorial Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 8 Columns */}
          <div className="lg:col-span-8 space-y-8">
            {/* Ranked Choices & Session */}
            <section className="bg-white border border-[#DDE3EA] border-t-[3px] border-t-[#0B2545]">
              <div className="px-6 sm:px-8 py-4 border-b border-[#DDE3EA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                  Choix de spécialités
                </h2>
                {!app.examRoom && (
                  <span className="text-xs text-[#64748B] flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-[#008080]" />
                    Épreuves le {formatDateFr(session.examDate)}
                  </span>
                )}
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="border border-[#DDE3EA] bg-[#F5F7FA] p-5 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#008080]">
                    Vœu 1
                  </span>
                  <p className="text-base font-semibold text-[#0B2545] leading-snug">
                    {offer1?.specialty || 'Non sélectionné'}
                  </p>
                  <p className="text-xs text-[#506176]">
                    {offer1 ? `${offer1.department} · ${offer1.durationYears} ans` : 'À définir'}
                  </p>
                </div>

                <div className="border border-[#DDE3EA] bg-[#F5F7FA] p-5 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#506176]">
                    Vœu 2
                  </span>
                  <p className="text-base font-semibold text-[#0B2545] leading-snug">
                    {offer2?.specialty || 'Non sélectionné'}
                  </p>
                  <p className="text-xs text-[#506176]">
                    {offer2 ? `${offer2.department} · ${offer2.durationYears} ans` : 'Second choix distinct'}
                  </p>
                </div>
              </div>
            </section>

            {/* Convocation Frame */}
            {app.examRoom && (
              <section className="bg-white border border-[#C5D0DC] border-t-[3px] border-t-[#008080] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-[#008080] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#008080]">
                      Convocation disponible
                    </p>
                    <h3 className="text-base font-semibold text-[#0B2545]">
                      Épreuves écrites du {formatDateFr(session.examDate)}
                    </h3>
                    <p className="text-sm text-[#506176]">
                      {app.examRoom} · Table{' '}
                      <span className="font-mono font-semibold text-[#0B2545]">{app.seatNumber}</span>
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="shrink-0" onClick={() => setConvocationOpen(true)}>
                  <FileText className="w-4 h-4" />
                  Voir la convocation
                </Button>
              </section>
            )}

            {/* Deposited Documents Table */}
            <section className="bg-white border border-[#DDE3EA]">
              <div className="px-6 py-4 border-b border-[#DDE3EA] flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold uppercase tracking-[0.07em] text-[#0B2545]">
                  Pièces justificatives déposées
                </h2>
                <span className="text-xs font-mono text-[#506176]">
                  {app.documents.length} fichier{app.documents.length > 1 ? 's' : ''}
                </span>
              </div>

              {app.documents.length === 0 ? (
                <div className="px-6 py-10 text-center space-y-3">
                  <p className="text-sm text-[#506176]">Aucune pièce n’a encore été déposée sur ce dossier.</p>
                  {app.status === 'brouillon' && (
                    <Button variant="outline" size="sm" onClick={() => openWizardStep(2)}>
                      Ajouter mes pièces
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#F5F7FA] border-b border-[#DDE3EA] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#506176]">
                      <tr>
                        <th className="px-6 py-3">Pièce</th>
                        <th className="px-6 py-3">Fichier et dépôt</th>
                        <th className="px-6 py-3 text-right">État</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDE3EA]">
                      {app.documents.map((d) => {
                        const meta = DOC_TYPES.find((m) => m.code === d.type);
                        return (
                          <tr key={d.id} className="hover:bg-[#F5F7FA]/60 transition-colors">
                            <td className="px-6 py-4 font-medium text-[#0B2545]">
                              {meta?.label || d.type}
                            </td>
                            <td className="px-6 py-4 min-w-[200px]">
                              <p className="font-mono text-xs text-[#0B2545] truncate max-w-[260px]">
                                {d.fileName}
                              </p>
                              <p className="text-[11px] text-[#64748B] mt-0.5">
                                {d.sizeKb} Ko · {formatDateTimeFr(d.uploadedAt)}
                              </p>
                              {d.checkStatus === 'rejete' && d.rejectReason && (
                                <p className="text-xs font-medium text-[#991B1B] mt-1">{d.rejectReason}</p>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Badge
                                tone={
                                  d.checkStatus === 'valide'
                                    ? 'success'
                                    : d.checkStatus === 'rejete'
                                      ? 'danger'
                                      : 'warning'
                                }
                              >
                                {d.checkStatus === 'valide'
                                  ? 'Validée'
                                  : d.checkStatus === 'rejete'
                                    ? 'À remplacer'
                                    : 'En attente'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          {/* Right 4 Columns (concise, zero duplication) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[calc(var(--enp-demobar-h,43px)+104px)] space-y-6">
            {/* Contest Fee Card */}
            <div
              className={`bg-white border border-[#DDE3EA] border-t-[3px] p-7 space-y-5 ${
                app.feeStatus === 'paye' ? 'border-t-[#008080]' : 'border-t-[#0B2545]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                  Frais de concours
                </h3>
                <CdcRef code="CON-05" />
              </div>

              <div className="space-y-1.5">
                <p className="text-3xl font-semibold tracking-[-0.025em] text-[#0B2545] tabular-nums">
                  {formatFcfa(app.feeAmount)}
                </p>
                <p className="text-xs font-mono text-[#64748B]">{app.paymentReference}</p>
              </div>

              <div>
                <Badge tone={payMeta.tone} dot>
                  {payMeta.label}
                </Badge>
              </div>

              {app.feeStatus === 'non_paye' ? (
                <Button variant="teal" size="md" className="w-full" onClick={() => setPayOpen(true)}>
                  <CreditCard className="w-4 h-4" />
                  Régler les frais
                </Button>
              ) : (
                <div className="pt-4 border-t border-[#DDE3EA] text-xs text-[#506176] flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#008080] shrink-0" />
                  <span>Reçu comptable enregistré.</span>
                </div>
              )}
            </div>

            {/* Compact Notifications Log */}
            <div className="bg-white border border-[#DDE3EA] p-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MailCheck className="w-4 h-4 text-[#008080]" />
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                    Historique
                  </h3>
                </div>
                <CdcRef code="TRV-07" />
              </div>

              <ul className="divide-y divide-[#DDE3EA] text-xs">
                {app.status === 'admis' && (
                  <li className="py-3 first:pt-0 flex items-center justify-between gap-3">
                    <span className="font-medium text-[#065F46]">Admission publiée</span>
                    <span className="text-[11px] font-mono text-[#64748B] shrink-0">SMS · E-mail</span>
                  </li>
                )}
                {app.feeStatus === 'paye' && (
                  <li className="py-3 flex items-center justify-between gap-3">
                    <span className="font-medium text-[#0B2545]">Paiement validé</span>
                    <span className="text-[11px] font-mono text-[#64748B] shrink-0">Reçu émis</span>
                  </li>
                )}
                <li className="py-3 last:pb-0 flex items-center justify-between gap-3">
                  <span className="font-medium text-[#0B2545]">
                    {app.submittedAt ? 'Dossier transmis' : 'Compte créé'}
                  </span>
                  <span className="text-[11px] font-mono text-[#64748B] shrink-0">
                    {formatDateFr(app.submittedAt || app.createdAt)}
                  </span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Règlement des frais de concours"
        reference={app.paymentReference}
        amount={app.feeAmount}
        onConfirm={(method) => payContestFee(app.reference, method)}
      />

      <CertificateModal
        open={convocationOpen}
        onClose={() => setConvocationOpen(false)}
        title="Convocation aux épreuves écrites"
        code="ENP-CONV-2026-0042"
        holderName={`${app.person.firstName} ${app.person.lastName}`}
        identifierLabel="référence candidat"
        identifierValue={app.reference}
        campus={app.campus}
        programme={session.title}
        details={[
          { label: 'Date des épreuves', value: formatDateFr(session.examDate) },
          { label: 'Centre et salle', value: app.examRoom || 'Amphi A' },
          { label: 'Numéro de table', value: app.seatNumber || 'T-028' },
          { label: 'Épreuves', value: 'Maths · Sciences physiques · Psychotechnique' },
        ]}
        signerName="Dr. Akouvi DOVI"
        signerTitle="Directrice de l’Administration des Études et de la Scolarité"
      />
    </div>
  );
}
