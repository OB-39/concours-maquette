import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Cloud,
  FileText,
  Info,
  Lock,
  Save,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  BAC_SERIES,
  CAMPUSES,
  CONTEST_SESSIONS,
  DOC_TYPES,
  PROGRAMME_OFFERS,
  TOGO_REGIONS,
} from '../../../data/seed';
import type { CampusId, DocTypeCode } from '../../../types';
import { formatDateFr, formatDateTimeFr, formatFcfa } from '../../../utils/format';
import { Badge, Button, CdcRef } from '../../ui/Primitives';

const STEPS = [
  { id: 0, code: '01', title: 'Identité et Bac', desc: 'État civil et résultats' },
  { id: 1, code: '02', title: 'Campus et vœux', desc: 'Deux choix classés' },
  { id: 2, code: '03', title: 'Pièces jointes', desc: 'Photo et justificatifs' },
  { id: 3, code: '04', title: 'Vérification', desc: 'Contrôle et envoi' },
];

export function ApplicationWizard() {
  const {
    state,
    updateApplicationPerson,
    updateApplicationAcademic,
    setApplicationChoices,
    uploadApplicationDoc,
    removeApplicationDoc,
    submitApplication,
    setDraftStep,
    setPublicView,
    startApplication,
    notify,
  } = useApp();

  const [missingErrors, setMissingErrors] = useState<string[]>([]);
  const [certified, setCertified] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingType, setUploadingType] = useState<DocTypeCode | null>(null);

  const app = state.applications.find((a) => a.reference === state.activeAppRef) || state.applications[0];
  const session = CONTEST_SESSIONS.find((s) => s.id === app.sessionId) || CONTEST_SESSIONS[0];
  const isReadOnly = app.status !== 'brouillon' && app.status !== 'piece_manquante';
  const step = state.draftStep;

  const targetCycle = session.id === 'sess-ts-2026' ? 'technicien' : 'ingenieur';
  const availableOffers = PROGRAMME_OFFERS.filter(
    (o) => o.campus === app.campus && o.cycle === targetCycle,
  );
  const offer1Id = app.choices.find((c) => c.rank === 1)?.offerId || '';
  const offer2Id = app.choices.find((c) => c.rank === 2)?.offerId || '';
  const offer1 = PROGRAMME_OFFERS.find((o) => o.id === offer1Id);
  const offer2 = PROGRAMME_OFFERS.find((o) => o.id === offer2Id);

  const requiredDocs = DOC_TYPES.filter((d) => session.requiredDocTypes.includes(d.code));
  const optionalDocs = DOC_TYPES.filter((d) => !session.requiredDocTypes.includes(d.code));
  const photoDocMeta = requiredDocs.find((d) => d.code === 'photo_identite');
  const otherRequiredDocs = requiredDocs.filter((d) => d.code !== 'photo_identite');
  const photoUploaded = app.documents.find((d) => d.type === 'photo_identite');

  const identityDone = Boolean(
    app.person.lastName.trim() &&
      app.person.firstName.trim() &&
      app.person.phone.trim() &&
      app.person.email.trim(),
  );
  const choicesDone = Boolean(offer1Id && offer2Id && offer1Id !== offer2Id);
  const uploadedReqCount = requiredDocs.filter((d) =>
    app.documents.some((u) => u.type === d.code),
  ).length;
  const docsDone = uploadedReqCount === requiredDocs.length;

  const totalCheckpoints = 2 + requiredDocs.length;
  const doneCheckpoints = (identityDone ? 1 : 0) + (choicesDone ? 1 : 0) + uploadedReqCount;
  const completionPct = Math.round((doneCheckpoints / Math.max(1, totalCheckpoints)) * 100);

  const stepDone = [identityDone, choicesDone, docsDone, isReadOnly];

  const handleCampusSwitch = (campus: CampusId) => {
    if (isReadOnly) return;
    const offers = PROGRAMME_OFFERS.filter((o) => o.campus === campus && o.cycle === targetCycle);
    setApplicationChoices(campus, offers[0]?.id || '', offers[1]?.id || '');
  };

  const triggerUpload = (code: DocTypeCode) => {
    setUploadingType(code);
    // Allow React to apply accept filter before opening native picker
    setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingType) return;
    const meta = DOC_TYPES.find((d) => d.code === uploadingType)!;
    const sizeKb = Math.max(12, Math.round(file.size / 1024));
    if (sizeKb > meta.maxSizeMb * 1024) {
      notify(`Fichier trop volumineux (${sizeKb} Ko). Limite autorisée : ${meta.maxSizeMb} Mo.`, 'danger');
      e.target.value = '';
      setUploadingType(null);
      return;
    }
    const isImage = file.type.startsWith('image/');
    if (uploadingType === 'photo_identite' && !isImage) {
      notify('La photo passeport doit être au format JPG ou PNG.', 'danger');
      e.target.value = '';
      setUploadingType(null);
      return;
    }
    const previewUrl =
      uploadingType === 'photo_identite' && isImage ? URL.createObjectURL(file) : undefined;
    uploadApplicationDoc(
      app.reference,
      uploadingType,
      file.name,
      sizeKb,
      file.type || 'application/pdf',
      previewUrl,
    );
    e.target.value = '';
    setUploadingType(null);
  };

  const handleSampleDoc = (type: DocTypeCode) => {
    const sampleNames: Record<DocTypeCode, string> = {
      acte_naissance: 'acte_naissance_exemple.pdf',
      releve_bac1: 'releve_bac1_exemple.pdf',
      releve_bac2: 'releve_bac2_exemple.pdf',
      certificat_medical: 'certificat_medical_exemple.pdf',
      cv: 'cv_candidat_exemple.pdf',
      photo_identite: 'photo_passeport_exemple.jpg',
    };
    uploadApplicationDoc(
      app.reference,
      type,
      sampleNames[type],
      type === 'photo_identite' ? 184 : 320 + Math.floor(Math.random() * 200),
      type === 'photo_identite' ? 'image/jpeg' : 'application/pdf',
    );
  };

  const handleFinalSubmit = () => {
    if (!certified) {
      setMissingErrors(['Veuillez confirmer l’exactitude des informations avant l’envoi du dossier.']);
      return;
    }
    const res = submitApplication(app.reference);
    if (res.ok) {
      setMissingErrors([]);
      setPublicView('tracking');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setMissingErrors(res.missing);
    }
  };

  const goStep = (idx: number) => {
    setDraftStep(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const statusLabel =
    app.status === 'brouillon'
      ? 'Brouillon en cours'
      : app.status === 'piece_manquante'
        ? 'Pièce à remplacer'
        : app.status === 'soumise'
          ? 'Dossier soumis'
          : app.status === 'admis'
            ? 'Admis(e)'
            : app.status;

  return (
    <div className="bg-[#F5F7FA] min-h-[calc(100vh-124px)]">
      {/* Institutional Page Header */}
      <div className="bg-white border-b border-[#DDE3EA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 pb-10 space-y-6">
          <button
            type="button"
            onClick={() => setPublicView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#506176] hover:text-[#0B2545] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour à l’accueil
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#008080]">
                  Ma candidature
                </span>
                <span className="text-xs font-mono text-[#506176]">{app.reference}</span>
                <Badge tone={app.status === 'brouillon' ? 'warning' : app.status === 'piece_manquante' ? 'danger' : 'teal'}>
                  {statusLabel}
                </Badge>
                <CdcRef code="CON-02 · CON-03 · TEC-08" />
              </div>
              <h1 className="text-2xl sm:text-[34px] font-semibold tracking-[-0.025em] text-[#0B2545] leading-tight">
                {session.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#F5F7FA] border border-[#DDE3EA] text-xs text-[#506176]">
                {state.offlineMode ? (
                  <Save className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 text-[#008080] shrink-0" />
                )}
                <span>
                  {state.offlineMode ? 'Brouillon local' : 'Enregistré'}
                  {' · '}
                  <span className="font-mono text-[#0B2545]">
                    {formatDateTimeFr(state.lastSavedAt || app.updatedAt)}
                  </span>
                </span>
              </div>
              {isReadOnly && (
                <Button variant="outline" size="sm" onClick={() => startApplication('sess-ts-2026')}>
                  Nouvelle candidature
                </Button>
              )}
            </div>
          </div>

          {/* Rectangular Framed Stepper */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = stepDone[s.id];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goStep(s.id)}
                  className={`p-4 sm:px-5 sm:py-4 border text-left transition-all duration-200 cursor-pointer ${
                    active
                      ? 'border-[#0B2545] border-t-[3px] border-t-[#0B2545] bg-white text-[#0B2545]'
                      : done
                        ? 'border-[#B6DCDB] border-t-[3px] border-t-[#008080] bg-[#F5F7FA] text-[#0B2545] hover:border-[#008080]'
                        : 'border-[#DDE3EA] bg-white text-[#64748B] hover:border-[#C5D0DC] hover:text-[#0B2545]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-mono font-semibold ${
                        active ? 'text-[#0B2545]' : done ? 'text-[#008080]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {done && !active ? <Check className="w-3.5 h-3.5 inline" /> : s.code}
                    </span>
                    {active && (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#008080]">
                        Actuel
                      </span>
                    )}
                  </div>
                  <p className={`text-[13px] sm:text-sm mt-2 ${active ? 'font-semibold' : 'font-medium'}`}>
                    {s.title}
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5 hidden sm:block">{s.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Form Sheet */}
        <section className="lg:col-span-8 bg-white border border-[#DDE3EA] border-t-[3px] border-t-[#0B2545]">
          {isReadOnly && (
            <div className="px-6 sm:px-10 py-4 bg-[#F5F7FA] border-b border-[#DDE3EA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0B2545]">
                <Info className="w-4 h-4 text-[#008080] mt-0.5 shrink-0" />
                <span>
                  Dossier transmis (lecture seule). Suivez son avancement dans l’espace de suivi.
                </span>
              </div>
              <Button variant="primary" size="sm" onClick={() => setPublicView('tracking')}>
                Suivre mon dossier
              </Button>
            </div>
          )}

          <div className="p-6 sm:p-10 lg:p-12 space-y-10">
            {/* STEP 0: Identity & Bac */}
            {step === 0 && (
              <div className="space-y-9">
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
                    Identité et parcours académique
                  </h2>
                  <p className="text-sm text-[#506176]">
                    Renseignez les informations figurant sur votre acte de naissance et vos relevés officiels.
                  </p>
                </div>

                {/* Group 1: État civil */}
                <fieldset className="space-y-4">
                  <legend className="w-full pb-2 border-b border-[#DDE3EA] text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                    État civil
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
                    <Field
                      label="Nom de famille"
                      required
                      value={app.person.lastName}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationPerson({ lastName: v })}
                    />
                    <Field
                      label="Prénoms"
                      required
                      value={app.person.firstName}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationPerson({ firstName: v })}
                    />
                    <SelectField
                      label="Sexe"
                      value={app.person.gender}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationPerson({ gender: v as 'M' | 'F' })}
                      options={[
                        { value: 'M', label: 'Masculin' },
                        { value: 'F', label: 'Féminin' },
                      ]}
                    />
                    <Field
                      label="Date de naissance"
                      type="date"
                      value={app.person.birthDate}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationPerson({ birthDate: v })}
                    />
                  </div>
                </fieldset>

                {/* Group 2: Coordonnées */}
                <fieldset className="space-y-4">
                  <legend className="w-full pb-2 border-b border-[#DDE3EA] text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                    Coordonnées et origine
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">
                    <Field
                      label="Téléphone (SMS de notification)"
                      required
                      value={app.person.phone}
                      disabled={isReadOnly}
                      mono
                      onChange={(v) => updateApplicationPerson({ phone: v })}
                    />
                    <Field
                      label="Adresse e-mail"
                      required
                      type="email"
                      value={app.person.email}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationPerson({ email: v })}
                    />
                    <SelectField
                      label="Région d’origine"
                      value={app.person.region}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationPerson({ region: v })}
                      options={TOGO_REGIONS.map((r) => ({ value: r, label: r }))}
                    />
                    <Field
                      label="Établissement d’origine"
                      value={app.academic.bacSchool}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationAcademic({ bacSchool: v })}
                    />
                  </div>
                </fieldset>

                {/* Group 3: Baccalauréat */}
                <fieldset className="space-y-4">
                  <legend className="w-full pb-2 border-b border-[#DDE3EA] flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                      Résultats du baccalauréat
                    </span>
                    <CdcRef code="CON-02-bis" />
                  </legend>
                  <p className="text-xs text-[#64748B]">
                    Notes vérifiées sur les relevés officiels joints à l’étape 03.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <SelectField
                      label="Série"
                      value={app.academic.bacSeries}
                      disabled={isReadOnly}
                      onChange={(v) => updateApplicationAcademic({ bacSeries: v })}
                      options={BAC_SERIES.map((s) => ({ value: s, label: `Série ${s}` }))}
                    />
                    <Field
                      label="Année"
                      type="number"
                      value={String(app.academic.bacYear)}
                      disabled={isReadOnly}
                      mono
                      onChange={(v) => updateApplicationAcademic({ bacYear: Number(v) || 2026 })}
                    />
                    <Field
                      label="Moyenne /20"
                      type="number"
                      step="0.01"
                      value={String(app.academic.bacAverage)}
                      disabled={isReadOnly}
                      mono
                      onChange={(v) => updateApplicationAcademic({ bacAverage: Number(v) || 0 })}
                    />
                    <Field
                      label="Maths /20"
                      type="number"
                      step="0.5"
                      value={String(app.academic.mathScore)}
                      disabled={isReadOnly}
                      mono
                      onChange={(v) => updateApplicationAcademic({ mathScore: Number(v) || 0 })}
                    />
                    <Field
                      label="Physique /20"
                      type="number"
                      step="0.5"
                      value={String(app.academic.physicsScore)}
                      disabled={isReadOnly}
                      mono
                      onChange={(v) => updateApplicationAcademic({ physicsScore: Number(v) || 0 })}
                    />
                  </div>
                </fieldset>
              </div>
            )}

            {/* STEP 1: Campus & 2 choices */}
            {step === 1 && (
              <div className="space-y-9">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
                      Campus et spécialités demandées
                    </h2>
                    <CdcRef code="CON-02" />
                  </div>
                  <p className="text-sm text-[#506176]">
                    Choisissez un campus puis deux spécialités distinctes par ordre de préférence.
                  </p>
                </div>

                {/* Campus selection */}
                <div className="space-y-3">
                  <p className="pb-2 border-b border-[#DDE3EA] text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                    Campus d’affectation
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(['lome', 'kara'] as CampusId[]).map((cId) => {
                      const c = CAMPUSES[cId];
                      const active = app.campus === cId;
                      const count = PROGRAMME_OFFERS.filter(
                        (o) => o.campus === cId && o.cycle === targetCycle,
                      ).length;
                      return (
                        <button
                          key={cId}
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => handleCampusSwitch(cId)}
                          className={`p-5 border text-left transition-colors cursor-pointer disabled:cursor-default ${
                            active
                              ? 'border-[#0B2545] border-t-[3px] border-t-[#008080] bg-[#F5F7FA]'
                              : 'border-[#DDE3EA] bg-white hover:border-[#0B2545]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#008080]">
                              {c.region}
                            </span>
                            {active ? (
                              <Badge tone="teal">Sélectionné</Badge>
                            ) : (
                              <span className="text-[11px] text-[#64748B]">{count} filières</span>
                            )}
                          </div>
                          <p className="text-lg font-semibold text-[#0B2545] tracking-[-0.015em]">{c.name}</p>
                          <p className="text-xs text-[#506176] mt-1">{c.address}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ranked choices */}
                <div className="space-y-4">
                  <p className="pb-2 border-b border-[#DDE3EA] text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                    Classement des vœux ({targetCycle === 'ingenieur' ? 'Cycle Ingénieur' : 'Cycle Technicien supérieur'})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="border border-[#DDE3EA] p-5 space-y-3 bg-white">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B2545]">
                          Vœu n° 1 · Prioritaire
                        </label>
                        <span className="text-[11px] font-mono text-[#008080]">Rang 01</span>
                      </div>
                      <select
                        disabled={isReadOnly}
                        value={offer1Id}
                        onChange={(e) =>
                          setApplicationChoices(
                            app.campus,
                            e.target.value,
                            offer2Id === e.target.value ? '' : offer2Id,
                          )
                        }
                        className="w-full h-11 px-3 border border-[#C5D0DC] text-sm text-[#0B2545] bg-white focus:outline-none focus:border-[#0B2545] disabled:bg-[#F5F7FA] disabled:text-[#506176]"
                      >
                        <option value="">Choisir une spécialité</option>
                        {availableOffers.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.specialty}
                          </option>
                        ))}
                      </select>
                      {offer1 && (
                        <div className="pt-2 border-t border-[#DDE3EA] flex items-center justify-between gap-3 text-xs text-[#506176]">
                          <span className="truncate">{offer1.department}</span>
                          <span className="font-mono text-[#0B2545] shrink-0">
                            {offer1.durationYears} ans · {offer1.places} places
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="border border-[#DDE3EA] p-5 space-y-3 bg-white">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0B2545]">
                          Vœu n° 2 · Second choix
                        </label>
                        <span className="text-[11px] font-mono text-[#506176]">Rang 02</span>
                      </div>
                      <select
                        disabled={isReadOnly}
                        value={offer2Id}
                        onChange={(e) => setApplicationChoices(app.campus, offer1Id, e.target.value)}
                        className="w-full h-11 px-3 border border-[#C5D0DC] text-sm text-[#0B2545] bg-white focus:outline-none focus:border-[#0B2545] disabled:bg-[#F5F7FA] disabled:text-[#506176]"
                      >
                        <option value="">Choisir une seconde spécialité</option>
                        {availableOffers
                          .filter((o) => o.id !== offer1Id)
                          .map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.specialty}
                            </option>
                          ))}
                      </select>
                      {offer2 && (
                        <div className="pt-2 border-t border-[#DDE3EA] flex items-center justify-between gap-3 text-xs text-[#506176]">
                          <span className="truncate">{offer2.department}</span>
                          <span className="font-mono text-[#0B2545] shrink-0">
                            {offer2.durationYears} ans · {offer2.places} places
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Documents & Passport Photo */}
            {step === 2 && (
              <div className="space-y-8">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={uploadingType === 'photo_identite' ? '.jpg,.jpeg,.png' : '.pdf,.jpg,.jpeg,.png'}
                  className="hidden"
                  onChange={handleFileChange}
                />

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
                      Photo passeport et pièces justificatives
                    </h2>
                    <CdcRef code="CON-03 · SEC-06" />
                  </div>
                  <p className="text-sm text-[#506176]">
                    Formats acceptés : PDF, JPG ou PNG.
                  </p>
                </div>

                {/* Featured Passport Photo Frame */}
                {photoDocMeta && (
                  <div className="bg-[#F5F7FA] border border-[#C5D0DC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="flex items-start sm:items-center gap-5 min-w-0">
                      <div className="w-[84px] h-[108px] border border-[#C5D0DC] bg-white flex items-center justify-center overflow-hidden shrink-0">
                        {photoUploaded?.previewUrl ? (
                          <img
                            src={photoUploaded.previewUrl}
                            alt="Aperçu photo passeport"
                            className="w-full h-full object-cover"
                          />
                        ) : photoUploaded ? (
                          <div className="text-center px-2">
                            <CheckCircle2 className="w-5 h-5 text-[#008080] mx-auto" />
                            <span className="text-[10px] font-medium text-[#005252] block mt-1.5">
                              Photo jointe
                            </span>
                          </div>
                        ) : (
                          <div className="text-center px-2 text-[#94A3B8]">
                            <User className="w-7 h-7 mx-auto stroke-[1.5]" />
                            <span className="text-[10px] block mt-1">Format 3:4</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-[#0B2545]">
                            {photoDocMeta.label}
                          </h3>
                          <Badge tone={photoUploaded ? 'success' : 'warning'}>
                            {photoUploaded ? 'Déposée' : 'Obligatoire'}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#506176] leading-relaxed max-w-md">
                          {photoDocMeta.description}. Visage centré, fond clair uni, sans lunettes teintées.
                        </p>
                        <p className="text-[11px] font-mono text-[#64748B]">
                          {photoUploaded
                            ? `${photoUploaded.fileName} (${photoUploaded.sizeKb} Ko)`
                            : `JPG ou PNG · max ${photoDocMeta.maxSizeMb} Mo`}
                        </p>
                      </div>
                    </div>

                    {(!isReadOnly || photoUploaded?.checkStatus === 'rejete') && (
                      <div className="flex flex-wrap sm:flex-col items-stretch gap-2 shrink-0">
                        <Button
                          variant={photoUploaded ? 'outline' : 'teal'}
                          size="sm"
                          onClick={() => triggerUpload('photo_identite')}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          {photoUploaded ? 'Remplacer la photo' : 'Importer une photo'}
                        </Button>
                        {!photoUploaded ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSampleDoc('photo_identite')}
                            title="Joindre un fichier d’essai pour tester le dépôt"
                          >
                            Fichier d’essai
                          </Button>
                        ) : (
                          app.status === 'brouillon' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-rose-700 hover:text-rose-800 hover:bg-rose-50"
                              onClick={() => removeApplicationDoc(app.reference, photoUploaded.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Retirer
                            </Button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Other Mandatory Documents */}
                <div className="space-y-2">
                  <p className="pb-2 border-b border-[#DDE3EA] text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                    Justificatifs obligatoires
                  </p>
                  <div className="divide-y divide-[#DDE3EA] border-b border-[#DDE3EA]">
                    {otherRequiredDocs.map((docMeta) => {
                      const uploaded = app.documents.find((d) => d.type === docMeta.code);
                      const rejected = uploaded?.checkStatus === 'rejete';
                      return (
                        <div
                          key={docMeta.code}
                          className={`py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            rejected ? 'bg-[#FCEAEA]/40 px-3' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <FileText
                              className={`w-4 h-4 mt-0.5 shrink-0 ${
                                uploaded && !rejected ? 'text-[#008080]' : 'text-[#94A3B8]'
                              }`}
                            />
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[#0B2545]">{docMeta.label}</span>
                                <Badge
                                  tone={rejected ? 'danger' : uploaded ? 'success' : 'neutral'}
                                >
                                  {rejected ? 'À remplacer' : uploaded ? 'Déposée' : 'À joindre'}
                                </Badge>
                                {docMeta.sensitiveHealth && (
                                  <span className="inline-flex items-center gap-1 text-[11px] text-[#506176]">
                                    <Lock className="w-3 h-3 text-[#008080]" /> Confidentiel
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#506176]">
                                {docMeta.description}
                                {' · '}
                                <span className="font-mono text-[11px]">
                                  {docMeta.acceptedFormats}, max {docMeta.maxSizeMb} Mo
                                </span>
                              </p>
                              {uploaded && (
                                <p className="text-xs font-mono text-[#005252] flex flex-wrap items-center gap-1.5 pt-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate">{uploaded.fileName}</span>
                                  <span className="text-[#64748B]">({uploaded.sizeKb} Ko)</span>
                                  {rejected && uploaded.rejectReason && (
                                    <span className="font-sans font-semibold text-rose-700">
                                      Motif : {uploaded.rejectReason}
                                    </span>
                                  )}
                                </p>
                              )}
                            </div>
                          </div>

                          {(!isReadOnly || rejected) && (
                            <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                              <Button
                                variant={uploaded ? 'outline' : 'primary'}
                                size="sm"
                                onClick={() => triggerUpload(docMeta.code)}
                              >
                                <Upload className="w-3.5 h-3.5" />
                                {uploaded ? 'Remplacer' : 'Importer'}
                              </Button>
                              {!uploaded && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSampleDoc(docMeta.code)}
                                  title="Joindre un fichier d’essai pour la démonstration"
                                >
                                  Exemple
                                </Button>
                              )}
                              {uploaded && app.status === 'brouillon' && (
                                <button
                                  type="button"
                                  onClick={() => removeApplicationDoc(app.reference, uploaded.id)}
                                  className="p-2 text-[#64748B] hover:text-rose-700 hover:bg-rose-50 cursor-pointer transition-colors"
                                  title="Retirer cette pièce"
                                  aria-label={`Retirer ${docMeta.label}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Documents */}
                {optionalDocs.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#506176]">
                      Pièces complémentaires (facultatives)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {optionalDocs.map((d) => {
                        const uploaded = app.documents.find((u) => u.type === d.code);
                        return (
                          <div
                            key={d.code}
                            className="p-4 border border-[#DDE3EA] bg-[#F5F7FA]/60 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0B2545] truncate">{d.label}</p>
                              <p className="text-[11px] font-mono text-[#64748B] truncate mt-0.5">
                                {uploaded ? uploaded.fileName : `${d.acceptedFormats} · max ${d.maxSizeMb} Mo`}
                              </p>
                            </div>
                            {!isReadOnly && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => triggerUpload(d.code)}
                              >
                                {uploaded ? 'Remplacer' : 'Ajouter'}
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: Review & Official Submission */}
            {step === 3 && (
              <div className="space-y-9">
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#0B2545]">
                    Récapitulatif et soumission
                  </h2>
                  <p className="text-sm text-[#506176]">
                    Relisez vos informations avant l’envoi définitif du dossier.
                  </p>
                </div>

                {missingErrors.length > 0 && (
                  <div className="p-5 bg-[#FCEAEA]/50 border border-[#E5B8B8] border-t-[3px] border-t-[#991B1B] space-y-2.5">
                    <p className="text-sm font-semibold text-[#991B1B] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Éléments à compléter avant soumission
                    </p>
                    <ul className="space-y-1.5 text-xs text-[#7F1D1D] pl-6 list-disc">
                      {missingErrors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Identity Summary Block */}
                <div className="border border-[#DDE3EA]">
                  <div className="px-5 py-3.5 bg-[#F5F7FA] border-b border-[#DDE3EA] flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                      Candidat et résultats
                    </h3>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => goStep(0)}
                        className="text-xs font-medium text-[#008080] hover:text-[#0B2545] cursor-pointer"
                      >
                        Modifier
                      </button>
                    )}
                  </div>
                  <div className="p-5 flex flex-col sm:flex-row gap-5">
                    <div className="w-[72px] h-[92px] border border-[#DDE3EA] bg-[#F5F7FA] flex items-center justify-center overflow-hidden shrink-0">
                      {photoUploaded?.previewUrl ? (
                        <img
                          src={photoUploaded.previewUrl}
                          alt="Photo passeport"
                          className="w-full h-full object-cover"
                        />
                      ) : photoUploaded ? (
                        <CheckCircle2 className="w-5 h-5 text-[#008080]" />
                      ) : (
                        <User className="w-6 h-6 text-[#94A3B8] stroke-[1.5]" />
                      )}
                    </div>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm flex-1">
                      <div>
                        <dt className="text-xs text-[#64748B]">Nom complet</dt>
                        <dd className="font-semibold text-[#0B2545] mt-0.5">
                          {app.person.firstName || app.person.lastName
                            ? `${app.person.firstName} ${app.person.lastName}`.trim()
                            : 'Non renseigné'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#64748B]">Contact</dt>
                        <dd className="text-[#0B2545] mt-0.5">
                          {app.person.email} · <span className="font-mono text-xs">{app.person.phone}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#64748B]">Établissement et région</dt>
                        <dd className="text-[#0B2545] mt-0.5">
                          {app.academic.bacSchool || 'Non renseigné'} ({app.person.region})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#64748B]">Baccalauréat</dt>
                        <dd className="text-[#0B2545] mt-0.5 font-medium">
                          Série {app.academic.bacSeries} ({app.academic.bacYear}) · Moy.{' '}
                          <span className="font-mono">{app.academic.bacAverage}/20</span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Campus & Choices Summary */}
                <div className="border border-[#DDE3EA]">
                  <div className="px-5 py-3.5 bg-[#F5F7FA] border-b border-[#DDE3EA] flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                      Campus et vœux classés
                    </h3>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => goStep(1)}
                        className="text-xs font-medium text-[#008080] hover:text-[#0B2545] cursor-pointer"
                      >
                        Modifier
                      </button>
                    )}
                  </div>
                  <dl className="divide-y divide-[#DDE3EA] text-sm">
                    <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                      <dt className="text-[#506176]">Campus retenu</dt>
                      <dd className="font-semibold text-[#0B2545] text-right">{CAMPUSES[app.campus].name}</dd>
                    </div>
                    <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                      <dt className="text-[#506176]">Vœu n° 1 (Prioritaire)</dt>
                      <dd className="font-semibold text-[#0B2545] text-right">
                        {offer1?.specialty || 'Non sélectionné'}
                      </dd>
                    </div>
                    <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                      <dt className="text-[#506176]">Vœu n° 2 (Second choix)</dt>
                      <dd className="font-medium text-[#0B2545] text-right">
                        {offer2?.specialty || 'Non sélectionné'}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Required Docs Checklist */}
                <div className="border border-[#DDE3EA]">
                  <div className="px-5 py-3.5 bg-[#F5F7FA] border-b border-[#DDE3EA] flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#0B2545]">
                      État des pièces obligatoires ({uploadedReqCount}/{requiredDocs.length})
                    </h3>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => goStep(2)}
                        className="text-xs font-medium text-[#008080] hover:text-[#0B2545] cursor-pointer"
                      >
                        Modifier
                      </button>
                    )}
                  </div>
                  <ul className="divide-y divide-[#DDE3EA] text-sm">
                    {requiredDocs.map((d) => {
                      const u = app.documents.find((x) => x.type === d.code);
                      return (
                        <li key={d.code} className="px-5 py-3 flex items-center justify-between gap-3">
                          <span className="text-[#0B2545]">{d.label}</span>
                          {u ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#065F46]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Déposée
                            </span>
                          ) : (
                            <span className="text-xs font-medium text-[#991B1B]">Manquante</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Fee & Declaration */}
                <div className="border border-[#C5D0DC] bg-[#F5F7FA] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#506176]">
                      Frais d’étude de dossier (à régler après envoi)
                    </p>
                    <p className="text-xl font-semibold text-[#0B2545] tabular-nums mt-0.5">
                      {formatFcfa(app.feeAmount)}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-[11px] text-[#64748B]">Référence de paiement</p>
                    <p className="text-xs font-mono font-medium text-[#0B2545] mt-0.5">
                      {app.paymentReference}
                    </p>
                  </div>
                </div>

                {!isReadOnly && (
                  <label className="flex items-start gap-3 text-xs sm:text-sm text-[#334155] p-4 border border-[#DDE3EA] bg-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={certified}
                      onChange={(e) => setCertified(e.target.checked)}
                      className="mt-1 accent-[#008080]"
                    />
                    <span className="leading-relaxed">
                      Je certifie l’exactitude des informations déclarées et la conformité des pièces jointes aux
                      documents originaux.
                    </span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Form Action Footer */}
          <div className="px-6 sm:px-10 py-5 bg-[#F5F7FA] border-t border-[#DDE3EA] flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              disabled={step === 0}
              onClick={() => goStep(Math.max(0, step - 1))}
            >
              <ArrowLeft className="w-4 h-4" />
              Précédent
            </Button>

            {step < 3 ? (
              <Button variant="primary" onClick={() => goStep(Math.min(3, step + 1))}>
                Étape suivante
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : !isReadOnly ? (
              <Button variant="teal" size="lg" onClick={handleFinalSubmit}>
                <CheckCircle2 className="w-4 h-4" />
                Soumettre ma candidature
              </Button>
            ) : (
              <Button variant="teal" onClick={() => setPublicView('tracking')}>
                Consulter le suivi
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </section>

        {/* Sticky Right Summary Rail (concise, zero duplication) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[calc(var(--enp-demobar-h,43px)+104px)]">
          <div className="bg-white border border-[#DDE3EA] border-t-[3px] border-t-[#008080] p-7 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#008080]">
                  Avancement
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Clôture le {formatDateFr(session.closesAt)}
                </p>
              </div>
              <span className="text-xl font-semibold tabular-nums text-[#0B2545]">
                {completionPct}%
              </span>
            </div>

            <div className="w-full h-[4px] bg-[#E2E8F0]">
              <div
                className="h-full bg-[#008080] transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <dl className="divide-y divide-[#DDE3EA] border-t border-[#DDE3EA] text-xs">
              <div className="py-3.5 flex items-center justify-between gap-3">
                <dt className="text-[#64748B]">Campus</dt>
                <dd className="font-medium text-[#0B2545] text-right">{CAMPUSES[app.campus].shortName}</dd>
              </div>
              <div className="py-3.5 flex items-start justify-between gap-3">
                <dt className="text-[#64748B] shrink-0">Vœu 1</dt>
                <dd className="font-medium text-[#0B2545] text-right">
                  {offer1?.specialty || 'À choisir'}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-3">
                <dt className="text-[#64748B]">Pièces jointes</dt>
                <dd className="font-mono font-medium text-[#0B2545]">
                  {uploadedReqCount} / {requiredDocs.length}
                </dd>
              </div>
              <div className="py-3.5 flex items-center justify-between gap-3">
                <dt className="text-[#64748B]">Photo passeport</dt>
                <dd className={`font-medium ${photoUploaded ? 'text-[#065F46]' : 'text-[#92400E]'}`}>
                  {photoUploaded ? 'Jointe' : 'Requise'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  step,
  disabled,
  required,
  mono,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  step?: string;
  disabled?: boolean;
  required?: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#0B2545] mb-1.5">
        {label}
        {required && <span className="text-[#008080] ml-1">*</span>}
      </label>
      <input
        type={type}
        step={step}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-11 px-3.5 border border-[#C5D0DC] text-sm text-[#0B2545] bg-white focus:outline-none focus:border-[#0B2545] disabled:bg-[#F5F7FA] disabled:text-[#506176] transition-colors ${
          mono ? 'font-mono' : ''
        }`}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#0B2545] mb-1.5">{label}</label>
      <select
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 px-3.5 border border-[#C5D0DC] text-sm text-[#0B2545] bg-white focus:outline-none focus:border-[#0B2545] disabled:bg-[#F5F7FA] disabled:text-[#506176] transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
