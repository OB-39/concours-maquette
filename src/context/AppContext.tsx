import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CONTEST_SESSIONS,
  INITIAL_STATE,
  PROGRAMME_OFFERS,
  STAFF_ROLE_META,
} from '../data/seed';
import type {
  AppState,
  ApplicationStatus,
  CampusId,
  CandidateApplication,
  DocTypeCode,
  DocumentRequest,
  EnrollmentRecord,
  PaymentMethod,
  PaymentTransaction,
  PortalId,
  StaffRole,
  UploadedDoc,
} from '../types';
import { generateProviderRef, generateReceiptNumber } from '../utils/format';

const STORAGE_KEY = 'enp_lot1_maquette_state_v4';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
}

interface AppContextValue {
  state: AppState;
  activePortal: PortalId;
  setActivePortal: (p: PortalId) => void;
  publicView: 'home' | 'auth' | 'apply' | 'tracking';
  setPublicView: (v: 'home' | 'auth' | 'apply' | 'tracking') => void;
  authMode: 'login' | 'register';
  setAuthMode: (m: 'login' | 'register') => void;
  authReason: 'apply' | 'tracking' | null;
  openAuthFor: (target: 'apply' | 'tracking', sessionId?: string) => void;
  entTab: 'home' | 'dossier' | 'inscription' | 'pedagogique' | 'finances' | 'documents' | 'planning' | 'lot2';
  setEntTab: (t: AppContextValue['entTab']) => void;
  adminTab: 'dashboard' | 'concours' | 'simulation' | 'inscriptions' | 'paiements' | 'audit';
  setAdminTab: (t: AppContextValue['adminTab']) => void;
  verifyCode: string;
  setVerifyCode: (c: string) => void;
  openVerifyDoc: (code: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (message: string, tone?: ToastMessage['tone']) => void;
  // User / Candidate actions
  loginCandidate: (email: string) => void;
  registerCandidate: (data: {
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
  }) => void;
  logoutCandidate: () => void;
  startApplication: (sessionId: string) => void;
  updateActiveApplication: (patch: Partial<CandidateApplication>) => void;
  updateApplicationPerson: (patch: Partial<CandidateApplication['person']>) => void;
  updateApplicationAcademic: (patch: Partial<CandidateApplication['academic']>) => void;
  setApplicationChoices: (campus: CampusId, offer1: string, offer2: string) => void;
  uploadApplicationDoc: (
    ref: string,
    type: DocTypeCode,
    fileName: string,
    sizeKb: number,
    mimeType: string,
    previewUrl?: string,
  ) => void;
  removeApplicationDoc: (ref: string, docId: string) => void;
  submitApplication: (ref: string) => { ok: boolean; missing: string[] };
  setDraftStep: (step: number) => void;
  payContestFee: (ref: string, method: PaymentMethod) => PaymentTransaction;
  confirmAdmissionAndStartEnrollment: (ref: string) => void;
  // Assisted desk (CON-04)
  createAssistedApplication: (payload: {
    lastName: string;
    firstName: string;
    phone: string;
    email: string;
    campus: CampusId;
    sessionId: string;
    bacSeries: string;
    bacAverage: number;
    offer1: string;
    offer2: string;
  }) => string;
  // Staff actions
  setStaffRole: (role: StaffRole) => void;
  setStaffCampusFilter: (c: CampusId | 'all') => void;
  toggleTwoFactor: () => void;
  reviewApplicationDoc: (ref: string, docId: string, status: 'valide' | 'rejete', reason?: string) => void;
  setApplicationStatus: (ref: string, status: ApplicationStatus, note?: string) => void;
  reconcilePayment: (paymentId: string) => void;
  validateEnrollment: (enrollmentId: string) => void;
  // Student / Enrollment actions
  payTuition: (enrollmentId: string, amount: number, method: PaymentMethod) => PaymentTransaction;
  updateEnrollment: (enrollmentId: string, patch: Partial<EnrollmentRecord>) => void;
  toggleOptionalUe: (enrollmentId: string, ueId: string) => void;
  submitPedagEnrollment: (enrollmentId: string) => void;
  createDocumentRequest: (matricule: string, type: DocumentRequest['type'], label: string) => void;
  // Global settings
  toggleOfflineMode: () => void;
  toggleShowCdcRefs: () => void;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [activePortal, setActivePortal] = useState<PortalId>('public');
  const [publicView, setPublicView] = useState<'home' | 'auth' | 'apply' | 'tracking'>('home');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authReason, setAuthReason] = useState<'apply' | 'tracking' | null>(null);
  const [entTab, setEntTab] = useState<AppContextValue['entTab']>('home');
  const [adminTab, setAdminTab] = useState<AppContextValue['adminTab']>('dashboard');
  const [verifyCode, setVerifyCode] = useState('ENP-CERT-2026-LM-0042');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Auto-save to localStorage (TEC-08)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota ignored in prototype
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const appendAudit = (
    prev: AppState,
    entry: {
      actor: string;
      role: string;
      campus: CampusId | 'general';
      action: string;
      target: string;
      refCode: string;
      before?: string;
      after: string;
    },
  ) => [
    {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    },
    ...prev.auditLog,
  ];

  const openVerifyDoc = useCallback((code: string) => {
    setVerifyCode(code);
    setActivePortal('verify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthFor = useCallback((target: 'apply' | 'tracking', sessionId?: string) => {
    if (sessionId) {
      setState((prev) => ({ ...prev, selectedSessionId: sessionId }));
    }
    setAuthReason(target);
    setAuthMode(target === 'apply' ? 'register' : 'login');
    setActivePortal('public');
    setPublicView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loginCandidate = useCallback(
    (email: string) => {
      setState((prev) => {
        const match = prev.applications.find((a) => a.person.email.toLowerCase() === email.toLowerCase());
        return {
          ...prev,
          currentUserLoggedIn: true,
          currentUserEmail: email,
          activeAppRef: match ? match.reference : prev.activeAppRef,
        };
      });
      notify('Connexion réussie.', 'success');
      const nextView = authReason === 'apply' ? 'apply' : 'tracking';
      setAuthReason(null);
      setPublicView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [authReason, notify],
  );

  const registerCandidate = useCallback(
    (data: { lastName: string; firstName: string; email: string; phone: string }) => {
      const ref = `CONC-2026-00${Math.floor(52 + Math.random() * 45)}`;
      const session = CONTEST_SESSIONS.find((s) => s.id === state.selectedSessionId) || CONTEST_SESSIONS[0];
      const newApp: CandidateApplication = {
        reference: ref,
        sessionId: session.id,
        person: {
          lastName: data.lastName.toUpperCase(),
          firstName: data.firstName,
          gender: 'M',
          birthDate: '2007-01-15',
          birthPlace: 'Lomé',
          nationality: 'Togolaise',
          phone: data.phone,
          email: data.email,
          region: 'Grand Lomé',
          guardianName: '',
          guardianPhone: '',
          address: '',
        },
        academic: {
          bacSeries: 'C',
          bacYear: 2026,
          bacSchool: '',
          bacAverage: 14.0,
          mathScore: 14,
          physicsScore: 14,
          frenchScore: 12,
        },
        campus: 'lome',
        choices: [],
        documents: [],
        status: 'brouillon',
        feeStatus: 'non_paye',
        feeAmount: session.feeFcfa,
        paymentReference: `PAY-${ref}`,
        preselectionScore: 14.0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        currentUserLoggedIn: true,
        currentUserEmail: data.email,
        activeAppRef: ref,
        draftStep: 0,
        lastSavedAt: new Date().toISOString(),
        applications: [newApp, ...prev.applications],
        auditLog: appendAudit(prev, {
          actor: `${data.firstName} ${data.lastName.toUpperCase()}`,
          role: 'Candidat',
          campus: 'lome',
          action: 'CREATE_ACCOUNT_DRAFT',
          target: session.code,
          refCode: ref,
          after: 'brouillon créé',
        }),
      }));
      notify(`Compte créé. Brouillon ${ref} ouvert et sauvegardé localement.`, 'success');
      setPublicView('apply');
    },
    [notify, state.selectedSessionId],
  );

  const logoutCandidate = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUserLoggedIn: false,
    }));
    notify('Déconnecté. Les brouillons locaux de session ont été sécurisés.', 'info');
    setPublicView('home');
  }, [notify]);

  const startApplication = useCallback(
    (sessionId: string) => {
      if (!state.currentUserLoggedIn) {
        setState((prev) => ({ ...prev, selectedSessionId: sessionId }));
        setAuthReason('apply');
        setAuthMode('register');
        setActivePortal('public');
        setPublicView('auth');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        notify('Créez un compte ou connectez-vous pour déposer votre candidature.', 'info');
        return;
      }
      const session = CONTEST_SESSIONS.find((s) => s.id === sessionId) || CONTEST_SESSIONS[0];
      setState((prev) => {
        const existingDraft = prev.applications.find(
          (a) =>
            a.person.email === prev.currentUserEmail &&
            a.sessionId === sessionId &&
            a.status === 'brouillon',
        );
        if (existingDraft) {
          return {
            ...prev,
            selectedSessionId: sessionId,
            activeAppRef: existingDraft.reference,
            draftStep: 0,
          };
        }
        const ref = `CONC-2026-00${Math.floor(52 + Math.random() * 45)}`;
        const basePerson = prev.applications.find((a) => a.reference === prev.activeAppRef)?.person || {
          lastName: 'MENSAH',
          firstName: 'Koffi Éric',
          gender: 'M' as const,
          birthDate: '2007-04-12',
          birthPlace: 'Lomé',
          nationality: 'Togolaise',
          phone: '+228 90 12 34 56',
          email: prev.currentUserEmail || 'candidat@exemple.tg',
          region: 'Grand Lomé',
          guardianName: '',
          guardianPhone: '',
          address: '',
        };
        const newApp: CandidateApplication = {
          reference: ref,
          sessionId,
          person: { ...basePerson },
          academic: {
            bacSeries: 'C',
            bacYear: 2026,
            bacSchool: 'Lycée de Tokoin 1',
            bacAverage: 14.5,
            mathScore: 15,
            physicsScore: 14.5,
            frenchScore: 13,
          },
          campus: 'lome',
          choices:
            sessionId === 'sess-ts-2026'
              ? [
                  { rank: 1, offerId: 'lm-ts-gl' },
                  { rank: 2, offerId: 'lm-ts-sri' },
                ]
              : [
                  { rank: 1, offerId: 'lm-ing-is' },
                  { rank: 2, offerId: 'lm-ing-ia' },
                ],
          documents: [],
          status: 'brouillon',
          feeStatus: 'non_paye',
          feeAmount: session.feeFcfa,
          paymentReference: `PAY-${ref}`,
          preselectionScore: 14.5,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          currentUserLoggedIn: true,
          selectedSessionId: sessionId,
          activeAppRef: ref,
          draftStep: 0,
          lastSavedAt: new Date().toISOString(),
          applications: [newApp, ...prev.applications],
        };
      });
      setActivePortal('public');
      setPublicView('apply');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify(`Brouillon ouvert pour ${session.code}. Sauvegarde auto active.`, 'info');
    },
    [notify, state.currentUserLoggedIn],
  );

  const mutateActiveApp = useCallback((fn: (app: CandidateApplication) => CandidateApplication) => {
    setState((prev) => ({
      ...prev,
      lastSavedAt: new Date().toISOString(),
      applications: prev.applications.map((a) =>
        a.reference === prev.activeAppRef ? { ...fn(a), updatedAt: new Date().toISOString() } : a,
      ),
    }));
  }, []);

  const updateActiveApplication = useCallback(
    (patch: Partial<CandidateApplication>) => {
      mutateActiveApp((a) => ({ ...a, ...patch }));
    },
    [mutateActiveApp],
  );

  const updateApplicationPerson = useCallback(
    (patch: Partial<CandidateApplication['person']>) => {
      mutateActiveApp((a) => ({ ...a, person: { ...a.person, ...patch } }));
    },
    [mutateActiveApp],
  );

  const updateApplicationAcademic = useCallback(
    (patch: Partial<CandidateApplication['academic']>) => {
      mutateActiveApp((a) => {
        const academic = { ...a.academic, ...patch };
        const preselectionScore = Number(
          (academic.mathScore * 0.4 + academic.physicsScore * 0.35 + academic.bacAverage * 0.25).toFixed(2),
        );
        return { ...a, academic, preselectionScore };
      });
    },
    [mutateActiveApp],
  );

  const setApplicationChoices = useCallback(
    (campus: CampusId, offer1: string, offer2: string) => {
      mutateActiveApp((a) => ({
        ...a,
        campus,
        choices: [
          { rank: 1, offerId: offer1 },
          { rank: 2, offerId: offer2 },
        ].filter((c) => Boolean(c.offerId)) as CandidateApplication['choices'],
      }));
    },
    [mutateActiveApp],
  );

  const uploadApplicationDoc = useCallback(
    (
      ref: string,
      type: DocTypeCode,
      fileName: string,
      sizeKb: number,
      mimeType: string,
      previewUrl?: string,
    ) => {
      const doc: UploadedDoc = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type,
        fileName,
        sizeKb,
        mimeType,
        uploadedAt: new Date().toISOString(),
        checkStatus: 'en_attente',
        previewUrl,
      };
      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        applications: prev.applications.map((a) => {
          if (a.reference !== ref) return a;
          const remaining = a.documents.filter((d) => d.type !== type);
          return {
            ...a,
            documents: [...remaining, doc],
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
      notify(`Pièce « ${fileName} » déposée (${sizeKb} Ko)${state.offlineMode ? ', en file locale.' : '.'}`, 'success');
    },
    [notify, state.offlineMode],
  );

  const removeApplicationDoc = useCallback(
    (ref: string, docId: string) => {
      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        applications: prev.applications.map((a) =>
          a.reference === ref
            ? { ...a, documents: a.documents.filter((d) => d.id !== docId), updatedAt: new Date().toISOString() }
            : a,
        ),
      }));
      notify('Pièce retirée du brouillon.', 'info');
    },
    [notify],
  );

  const submitApplication = useCallback(
    (ref: string): { ok: boolean; missing: string[] } => {
      const app = state.applications.find((a) => a.reference === ref);
      if (!app) return { ok: false, missing: ['Dossier introuvable'] };
      const session = CONTEST_SESSIONS.find((s) => s.id === app.sessionId) || CONTEST_SESSIONS[0];
      const missing: string[] = [];

      if (!app.person.lastName.trim() || !app.person.firstName.trim()) {
        missing.push('Nom et prénoms complets');
      }
      if (!app.person.phone.trim()) missing.push('Numéro de téléphone');
      if (app.choices.length < 2 || !app.choices[0]?.offerId || !app.choices[1]?.offerId) {
        missing.push('Deux vœux de spécialités classés (rangs 1 et 2)');
      } else if (app.choices[0].offerId === app.choices[1].offerId) {
        missing.push('Les deux vœux doivent être des spécialités distinctes');
      }
      const requiredLabels: Record<DocTypeCode, string> = {
        acte_naissance: 'Acte de naissance',
        releve_bac1: 'Relevé du Bac 1re partie',
        releve_bac2: 'Relevé du Bac 2e partie',
        certificat_medical: 'Certificat médical',
        cv: 'CV',
        photo_identite: 'Photo passeport',
      };
      session.requiredDocTypes.forEach((code) => {
        if (!app.documents.some((d) => d.type === code)) {
          missing.push(`Pièce obligatoire : ${requiredLabels[code]}`);
        }
      });

      if (missing.length > 0) {
        notify(`Soumission bloquée : ${missing.length} élément(s) manquant(s).`, 'danger');
        return { ok: false, missing };
      }

      if (state.offlineMode) {
        notify('Mode hors connexion actif : candidature conservée en file locale, prête à synchroniser.', 'warning');
        return { ok: false, missing: ['Réseau indisponible (TEC-08) : désactivez le mode hors ligne pour transmettre.'] };
      }

      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        applications: prev.applications.map((a) =>
          a.reference === ref
            ? {
                ...a,
                status: 'soumise',
                submittedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              }
            : a,
        ),
        auditLog: appendAudit(prev, {
          actor: `${app.person.firstName} ${app.person.lastName}`,
          role: 'Candidat',
          campus: app.campus,
          action: 'SUBMIT_APPLICATION',
          target: session.code,
          refCode: ref,
          before: 'brouillon',
          after: `soumise (${app.documents.length} pièces)`,
        }),
      }));
      notify(`Candidature ${ref} soumise ! E-mail de confirmation envoyé (simulation).`, 'success');
      return { ok: true, missing: [] };
    },
    [notify, state.applications, state.offlineMode],
  );

  const setDraftStep = useCallback((step: number) => {
    setState((prev) => ({ ...prev, draftStep: step }));
  }, []);

  const payContestFee = useCallback(
    (ref: string, method: PaymentMethod): PaymentTransaction => {
      const app = state.applications.find((a) => a.reference === ref)!;
      const tx: PaymentTransaction = {
        id: `pay-${Date.now()}`,
        receiptNumber: generateReceiptNumber(),
        payerName: `${app.person.firstName} ${app.person.lastName}`,
        reference: app.paymentReference,
        kind: 'frais_concours',
        campus: app.campus,
        amount: app.feeAmount,
        method,
        providerRef: generateProviderRef(method),
        status: method === 'banque' ? 'en_attente' : 'confirme',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        payments: [tx, ...prev.payments],
        applications: prev.applications.map((a) =>
          a.reference === ref
            ? { ...a, feeStatus: method === 'banque' ? 'en_attente' : 'paye', updatedAt: new Date().toISOString() }
            : a,
        ),
        auditLog: appendAudit(prev, {
          actor: tx.payerName,
          role: 'Candidat',
          campus: app.campus,
          action: 'PAY_CONTEST_FEE',
          target: `${method.toUpperCase()} · ${tx.amount} FCFA`,
          refCode: tx.receiptNumber,
          before: app.feeStatus,
          after: method === 'banque' ? 'en_attente (virement)' : 'payé (webhook signé)',
        }),
      }));
      notify(
        method === 'banque'
          ? `Référence ${tx.providerRef} générée. En attente de rapprochement bancaire.`
          : `Paiement confirmé ! Reçu ${tx.receiptNumber} émis.`,
        'success',
      );
      return tx;
    },
    [notify, state.applications],
  );

  const confirmAdmissionAndStartEnrollment = useCallback(
    (ref: string) => {
      const app = state.applications.find((a) => a.reference === ref);
      if (!app) return;
      const offer = PROGRAMME_OFFERS.find((o) => o.id === app.choices[0]?.offerId) || PROGRAMME_OFFERS[0];
      setState((prev) => {
        const exists = prev.enrollments.find((e) => e.applicationRef === ref);
        if (exists) {
          return prev;
        }
        const newEnr: EnrollmentRecord = {
          id: `enr-${Date.now()}`,
          matricule: `ENP-2026-${app.campus === 'lome' ? 'LM' : 'KR'}-0${Math.floor(50 + Math.random() * 48)}`,
          applicationRef: app.reference,
          fullName: `${app.person.firstName} ${app.person.lastName}`,
          email: app.person.email,
          institutionalEmail: `${app.person.firstName[0].toLowerCase()}.${app.person.lastName.toLowerCase()}@etudiant.enp.tg`,
          phone: app.person.phone,
          campus: app.campus,
          cycle: offer.cycle,
          specialty: offer.specialty,
          level: offer.cycle === 'ingenieur' ? 'Année préparatoire 1 (ING-1)' : 'Licence pro 1 (TS-1)',
          academicYear: '2026–2027',
          adminStatus: 'a_completer',
          pedagStatus: 'non_ouverte',
          originalDocsChecked: false,
          tuitionTotal: offer.tuitionAnnual,
          scholarshipExemption: 0,
          tuitionPaid: 0,
          selectedOptionalUeIds: [],
          guardianConfirmed: true,
          photoUploaded: true,
        };
        return {
          ...prev,
          enrollments: [newEnr, ...prev.enrollments],
          applications: prev.applications.map((a) =>
            a.reference === ref ? { ...a, confirmedAdmission: true } : a,
          ),
          auditLog: appendAudit(prev, {
            actor: `${app.person.firstName} ${app.person.lastName}`,
            role: 'Admis → Étudiant',
            campus: app.campus,
            action: 'TRANSFER_TO_ENROLLMENT',
            target: 'Bascule sans ressaisie (CON-18)',
            refCode: newEnr.matricule || ref,
            before: 'admis',
            after: 'inscription administrative ouverte',
          }),
        };
      });
      setActivePortal('ent');
      setEntTab('inscription');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify('Dossier transféré sans ressaisie vers votre inscription administrative (CON-18) !', 'success');
    },
    [notify, state.applications],
  );

  const createAssistedApplication = useCallback(
    (payload: {
      lastName: string;
      firstName: string;
      phone: string;
      email: string;
      campus: CampusId;
      sessionId: string;
      bacSeries: string;
      bacAverage: number;
      offer1: string;
      offer2: string;
    }) => {
      const ref = `CONC-2026-00${Math.floor(55 + Math.random() * 44)}`;
      const session = CONTEST_SESSIONS.find((s) => s.id === payload.sessionId) || CONTEST_SESSIONS[0];
      const roleMeta = STAFF_ROLE_META[state.staffRole];
      const newApp: CandidateApplication = {
        reference: ref,
        sessionId: session.id,
        person: {
          lastName: payload.lastName.toUpperCase(),
          firstName: payload.firstName,
          gender: 'M',
          birthDate: '2007-03-10',
          birthPlace: payload.campus === 'lome' ? 'Lomé' : 'Kara',
          nationality: 'Togolaise',
          phone: payload.phone,
          email: payload.email,
          region: payload.campus === 'lome' ? 'Maritime' : 'Kara',
          guardianName: 'Parent déclaré au guichet',
          guardianPhone: payload.phone,
          address: 'Saisie au guichet assisté',
        },
        academic: {
          bacSeries: payload.bacSeries,
          bacYear: 2026,
          bacSchool: 'Établissement déclaré au guichet',
          bacAverage: payload.bacAverage,
          mathScore: Math.min(20, Number((payload.bacAverage + 0.5).toFixed(1))),
          physicsScore: payload.bacAverage,
          frenchScore: Math.max(8, Number((payload.bacAverage - 1).toFixed(1))),
        },
        campus: payload.campus,
        choices: [
          { rank: 1, offerId: payload.offer1 },
          { rank: 2, offerId: payload.offer2 },
        ],
        documents: [
          { id: `doc-g1-${Date.now()}`, type: 'acte_naissance', fileName: 'acte_guichet.pdf', sizeKb: 320, mimeType: 'application/pdf', uploadedAt: new Date().toISOString(), checkStatus: 'valide' },
          { id: `doc-g2-${Date.now()}`, type: 'releve_bac1', fileName: 'bac1_guichet.pdf', sizeKb: 280, mimeType: 'application/pdf', uploadedAt: new Date().toISOString(), checkStatus: 'valide' },
          { id: `doc-g3-${Date.now()}`, type: 'releve_bac2', fileName: 'bac2_guichet.pdf', sizeKb: 295, mimeType: 'application/pdf', uploadedAt: new Date().toISOString(), checkStatus: 'valide' },
          { id: `doc-g4-${Date.now()}`, type: 'certificat_medical', fileName: 'med_guichet.pdf', sizeKb: 240, mimeType: 'application/pdf', uploadedAt: new Date().toISOString(), checkStatus: 'valide' },
        ],
        status: 'soumise',
        feeStatus: 'paye',
        feeAmount: session.feeFcfa,
        paymentReference: `PAY-${ref}`,
        submittedAt: new Date().toISOString(),
        assistedByAgent: `${roleMeta.actorName} (Guichet ${payload.campus === 'lome' ? 'Lomé' : 'Kara'})`,
        preselectionScore: payload.bacAverage,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        applications: [newApp, ...prev.applications],
        auditLog: appendAudit(prev, {
          actor: roleMeta.actorName,
          role: roleMeta.shortLabel,
          campus: payload.campus,
          action: 'ASSISTED_DESK_SUBMIT',
          target: `Candidat ${newApp.person.firstName} ${newApp.person.lastName}`,
          refCode: ref,
          after: 'soumise via guichet assisté (CON-04)',
        }),
      }));
      notify(`Dossier guichet ${ref} enregistré et soumis avec succès.`, 'success');
      return ref;
    },
    [notify, state.staffRole],
  );

  const setStaffRole = useCallback(
    (role: StaffRole) => {
      const meta = STAFF_ROLE_META[role];
      setState((prev) => ({
        ...prev,
        staffRole: role,
        staffCampusFilter: meta.campusLocked ? (prev.staffCampusFilter === 'all' ? meta.defaultCampus : prev.staffCampusFilter) : meta.defaultCampus,
      }));
      if (!meta.allowedTabs.includes(adminTab)) {
        setAdminTab(meta.allowedTabs[0] as AppContextValue['adminTab']);
      }
      notify(`Contexte actif basculé : ${meta.shortLabel}.`, 'info');
    },
    [adminTab, notify],
  );

  const setStaffCampusFilter = useCallback((c: CampusId | 'all') => {
    setState((prev) => ({ ...prev, staffCampusFilter: c }));
  }, []);

  const toggleTwoFactor = useCallback(() => {
    setState((prev) => ({ ...prev, staffTwoFactorVerified: !prev.staffTwoFactorVerified }));
  }, []);

  const reviewApplicationDoc = useCallback(
    (ref: string, docId: string, status: 'valide' | 'rejete', reason?: string) => {
      const roleMeta = STAFF_ROLE_META[state.staffRole];
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.reference !== ref
            ? a
            : {
                ...a,
                documents: a.documents.map((d) =>
                  d.id === docId ? { ...d, checkStatus: status, rejectReason: reason } : d,
                ),
                updatedAt: new Date().toISOString(),
              },
        ),
        auditLog: appendAudit(prev, {
          actor: roleMeta.actorName,
          role: roleMeta.shortLabel,
          campus: prev.applications.find((a) => a.reference === ref)?.campus || 'lome',
          action: status === 'valide' ? 'APPROVE_DOC' : 'REJECT_DOC',
          target: `${ref} (${docId})`,
          refCode: ref,
          after: status === 'valide' ? 'pièce conforme' : `pièce rejetée : ${reason || 'non conforme'}`,
        }),
      }));
      notify(status === 'valide' ? 'Pièce validée.' : 'Pièce marquée non conforme.', status === 'valide' ? 'success' : 'warning');
    },
    [notify, state.staffRole],
  );

  const setApplicationStatus = useCallback(
    (ref: string, status: ApplicationStatus, note?: string) => {
      const roleMeta = STAFF_ROLE_META[state.staffRole];
      setState((prev) => {
        const target = prev.applications.find((a) => a.reference === ref);
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.reference === ref
              ? {
                  ...a,
                  status,
                  missingNote: note !== undefined ? note : a.missingNote,
                  updatedAt: new Date().toISOString(),
                }
              : a,
          ),
          auditLog: appendAudit(prev, {
            actor: roleMeta.actorName,
            role: roleMeta.shortLabel,
            campus: target?.campus || 'lome',
            action: 'CHANGE_APP_STATUS',
            target: `Dossier ${ref}`,
            refCode: ref,
            before: target?.status,
            after: status,
          }),
        };
      });
      notify(`Statut du dossier ${ref} mis à jour.`, 'success');
    },
    [notify, state.staffRole],
  );

  const reconcilePayment = useCallback(
    (paymentId: string) => {
      const roleMeta = STAFF_ROLE_META[state.staffRole];
      setState((prev) => {
        const target = prev.payments.find((p) => p.id === paymentId);
        if (!target) return prev;
        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId ? { ...p, status: 'rapproche', reconciledBy: roleMeta.actorName } : p,
          ),
          applications: prev.applications.map((a) =>
            a.paymentReference === target.reference ? { ...a, feeStatus: 'rapproche' } : a,
          ),
          auditLog: appendAudit(prev, {
            actor: roleMeta.actorName,
            role: roleMeta.shortLabel,
            campus: target.campus,
            action: 'RECONCILE_PAYMENT',
            target: `${target.providerRef} (${target.amount} FCFA)`,
            refCode: target.receiptNumber,
            before: target.status,
            after: 'rapproche',
          }),
        };
      });
      notify('Paiement rapproché et imputé à la caisse journalière.', 'success');
    },
    [notify, state.staffRole],
  );

  const validateEnrollment = useCallback(
    (enrollmentId: string) => {
      const roleMeta = STAFF_ROLE_META[state.staffRole];
      setState((prev) => {
        const target = prev.enrollments.find((e) => e.id === enrollmentId);
        if (!target) return prev;
        const matricule =
          target.matricule || `ENP-2026-${target.campus === 'lome' ? 'LM' : 'KR'}-0${Math.floor(40 + Math.random() * 55)}`;
        const certCode = `ENP-CERT-2026-${target.campus === 'lome' ? 'LM' : 'KR'}-${matricule.slice(-4)}`;
        const newVerif = prev.verifiableDocuments.some((v) => v.code === certCode)
          ? prev.verifiableDocuments
          : [
              {
                code: certCode,
                type: 'Certificat de scolarité',
                holderName: target.fullName,
                matriculeOrRef: matricule,
                campus: target.campus,
                programme: `${target.cycle === 'ingenieur' ? 'Ingénieur' : 'Technicien supérieur'}, ${target.specialty} (${target.level})`,
                academicYear: target.academicYear,
                issuedAt: new Date().toISOString(),
                signedBy: target.campus === 'lome' ? 'Prof. Komlan AGBETO' : 'Prof. Fati TCHAGBELE',
                signerTitle: target.campus === 'lome' ? 'Directeur du Campus de Lomé' : 'Directrice du Campus de Kara',
                valid: true,
              },
              ...prev.verifiableDocuments,
            ];
        return {
          ...prev,
          enrollments: prev.enrollments.map((e) =>
            e.id === enrollmentId
              ? {
                  ...e,
                  matricule,
                  adminStatus: 'validee',
                  originalDocsChecked: true,
                  certificateCode: certCode,
                  enrolledAt: new Date().toISOString(),
                }
              : e,
          ),
          verifiableDocuments: newVerif,
          auditLog: appendAudit(prev, {
            actor: roleMeta.actorName,
            role: roleMeta.shortLabel,
            campus: target.campus,
            action: 'VALIDATE_ENROLLMENT',
            target: target.fullName,
            refCode: matricule,
            before: target.adminStatus,
            after: 'validée (certificat QR émis)',
          }),
        };
      });
      notify('Inscription validée, matricule confirmé et certificat de scolarité QR émis !', 'success');
    },
    [notify, state.staffRole],
  );

  const payTuition = useCallback(
    (enrollmentId: string, amount: number, method: PaymentMethod): PaymentTransaction => {
      const enr = state.enrollments.find((e) => e.id === enrollmentId)!;
      const tx: PaymentTransaction = {
        id: `pay-${Date.now()}`,
        receiptNumber: generateReceiptNumber(),
        payerName: enr.fullName,
        reference: enr.matricule || enr.applicationRef,
        kind: amount >= enr.tuitionTotal - enr.scholarshipExemption - enr.tuitionPaid ? 'solde' : 'tranche_2',
        campus: enr.campus,
        amount,
        method,
        providerRef: generateProviderRef(method),
        status: method === 'banque' ? 'en_attente' : 'confirme',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        payments: [tx, ...prev.payments],
        enrollments: prev.enrollments.map((e) =>
          e.id === enrollmentId
            ? {
                ...e,
                tuitionPaid: method === 'banque' ? e.tuitionPaid : Math.min(e.tuitionTotal - e.scholarshipExemption, e.tuitionPaid + amount),
                adminStatus: e.adminStatus === 'a_completer' ? 'en_validation' : e.adminStatus,
              }
            : e,
        ),
        auditLog: appendAudit(prev, {
          actor: enr.fullName,
          role: 'Étudiant',
          campus: enr.campus,
          action: 'PAY_TUITION',
          target: `${method.toUpperCase()} · ${amount} FCFA`,
          refCode: tx.receiptNumber,
          after: tx.status,
        }),
      }));
      notify(`Paiement de ${new Intl.NumberFormat('fr-FR').format(amount)} FCFA enregistré (Reçu ${tx.receiptNumber}).`, 'success');
      return tx;
    },
    [notify, state.enrollments],
  );

  const updateEnrollment = useCallback((enrollmentId: string, patch: Partial<EnrollmentRecord>) => {
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) => (e.id === enrollmentId ? { ...e, ...patch } : e)),
    }));
  }, []);

  const toggleOptionalUe = useCallback(
    (enrollmentId: string, ueId: string) => {
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.map((e) => {
          if (e.id !== enrollmentId) return e;
          const exists = e.selectedOptionalUeIds.includes(ueId);
          return {
            ...e,
            pedagStatus: e.pedagStatus === 'non_ouverte' ? 'brouillon' : e.pedagStatus,
            selectedOptionalUeIds: exists
              ? e.selectedOptionalUeIds.filter((id) => id !== ueId)
              : [...e.selectedOptionalUeIds, ueId],
          };
        }),
      }));
    },
    [],
  );

  const submitPedagEnrollment = useCallback(
    (enrollmentId: string) => {
      setState((prev) => {
        const enr = prev.enrollments.find((e) => e.id === enrollmentId);
        return {
          ...prev,
          enrollments: prev.enrollments.map((e) =>
            e.id === enrollmentId ? { ...e, pedagStatus: 'soumise' } : e,
          ),
          auditLog: appendAudit(prev, {
            actor: enr?.fullName || 'Étudiant',
            role: 'Étudiant',
            campus: enr?.campus || 'lome',
            action: 'SUBMIT_PEDAG_ENROLLMENT',
            target: 'Inscription pédagogique S1',
            refCode: enr?.matricule || enrollmentId,
            after: 'soumise au responsable de parcours (INS-11)',
          }),
        };
      });
      notify('Inscription pédagogique soumise au responsable de parcours.', 'success');
    },
    [notify],
  );

  const createDocumentRequest = useCallback(
    (matricule: string, type: DocumentRequest['type'], label: string) => {
      const req: DocumentRequest = {
        id: `req-${Date.now()}`,
        matricule,
        type,
        label,
        status: 'soumise',
        requestedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        documentRequests: [req, ...prev.documentRequests],
        auditLog: appendAudit(prev, {
          actor: prev.enrollments.find((e) => e.matricule === matricule)?.fullName || 'Étudiant',
          role: 'Étudiant',
          campus: prev.enrollments.find((e) => e.matricule === matricule)?.campus || 'lome',
          action: 'REQUEST_DOCUMENT',
          target: label,
          refCode: matricule,
          after: 'soumise',
        }),
      }));
      notify(`Demande « ${label} » enregistrée.`, 'success');
    },
    [notify],
  );

  const toggleOfflineMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.offlineMode;
      notify(
        next
          ? 'Simulation hors connexion activée : les formulaires restent sauvegardés localement (TEC-08).'
          : 'Connexion rétablie : synchronisation prête.',
        next ? 'warning' : 'success',
      );
      return { ...prev, offlineMode: next };
    });
  }, [notify]);

  const toggleShowCdcRefs = useCallback(() => {
    setState((prev) => ({ ...prev, showCdcRefs: !prev.showCdcRefs }));
  }, []);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    setActivePortal('public');
    setPublicView('home');
    setEntTab('home');
    setAdminTab('dashboard');
    setVerifyCode('ENP-CERT-2026-LM-0042');
    notify('Données de démonstration réinitialisées.', 'info');
  }, [notify]);

  return (
    <AppContext.Provider
      value={{
        state,
        activePortal,
        setActivePortal,
        publicView,
        setPublicView,
        authMode,
        setAuthMode,
        authReason,
        openAuthFor,
        entTab,
        setEntTab,
        adminTab,
        setAdminTab,
        verifyCode,
        setVerifyCode,
        openVerifyDoc,
        toasts,
        dismissToast,
        notify,
        loginCandidate,
        registerCandidate,
        logoutCandidate,
        startApplication,
        updateActiveApplication,
        updateApplicationPerson,
        updateApplicationAcademic,
        setApplicationChoices,
        uploadApplicationDoc,
        removeApplicationDoc,
        submitApplication,
        setDraftStep,
        payContestFee,
        confirmAdmissionAndStartEnrollment,
        createAssistedApplication,
        setStaffRole,
        setStaffCampusFilter,
        toggleTwoFactor,
        reviewApplicationDoc,
        setApplicationStatus,
        reconcilePayment,
        validateEnrollment,
        payTuition,
        updateEnrollment,
        toggleOptionalUe,
        submitPedagEnrollment,
        createDocumentRequest,
        toggleOfflineMode,
        toggleShowCdcRefs,
        resetDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
