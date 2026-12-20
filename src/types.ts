export type PortalId = 'public' | 'ent' | 'admin' | 'verify';

export type CampusId = 'lome' | 'kara';

export type CycleId = 'ingenieur' | 'technicien';

export type AdmissionWay = 'concours_bacheliers' | 'admission_titre' | 'passerelle';

export type ApplicationStatus =
  | 'brouillon'
  | 'soumise'
  | 'en_controle'
  | 'piece_manquante'
  | 'recevable'
  | 'preselectionne'
  | 'admis'
  | 'liste_attente'
  | 'refuse';

export type PaymentStatus = 'non_paye' | 'en_attente' | 'paye' | 'rapproche';

export type PaymentMethod = 'tmoney' | 'flooz' | 'carte' | 'banque';

export type StaffRole =
  | 'agent_scolarite'
  | 'chef_scolarite'
  | 'agent_comptable'
  | 'directeur_campus'
  | 'daes';

export interface CampusInfo {
  id: CampusId;
  name: string;
  shortName: string;
  region: string;
  director: string;
  address: string;
  phone: string;
  email: string;
}

export interface ProgrammeOffer {
  id: string;
  campus: CampusId;
  cycle: CycleId;
  specialty: string;
  department: string;
  places: number;
  enrolledCount: number;
  tuitionAnnual: number;
  durationYears: number;
}

export interface ContestSession {
  id: string;
  code: string;
  title: string;
  academicYear: string;
  way: AdmissionWay;
  opensAt: string;
  closesAt: string;
  examDate: string;
  status: 'ouverte' | 'a_venir' | 'close';
  feeFcfa: number;
  campuses: CampusId[];
  requiredDocTypes: DocTypeCode[];
  description: string;
}

export type DocTypeCode =
  | 'acte_naissance'
  | 'releve_bac1'
  | 'releve_bac2'
  | 'certificat_medical'
  | 'cv'
  | 'photo_identite';

export interface DocTypeMeta {
  code: DocTypeCode;
  label: string;
  description: string;
  acceptedFormats: string;
  maxSizeMb: number;
  sensitiveHealth?: boolean;
  mandatory: boolean;
}

export interface UploadedDoc {
  id: string;
  type: DocTypeCode;
  fileName: string;
  sizeKb: number;
  mimeType: string;
  uploadedAt: string;
  checkStatus: 'en_attente' | 'valide' | 'rejete';
  rejectReason?: string;
  previewUrl?: string;
}

export interface ApplicationChoice {
  rank: 1 | 2;
  offerId: string;
}

export interface CandidateApplication {
  reference: string;
  sessionId: string;
  person: {
    lastName: string;
    firstName: string;
    gender: 'M' | 'F';
    birthDate: string;
    birthPlace: string;
    nationality: string;
    phone: string;
    email: string;
    region: string;
    guardianName: string;
    guardianPhone: string;
    address: string;
  };
  academic: {
    bacSeries: string;
    bacYear: number;
    bacSchool: string;
    bacAverage: number;
    mathScore: number;
    physicsScore: number;
    frenchScore: number;
  };
  campus: CampusId;
  choices: ApplicationChoice[];
  documents: UploadedDoc[];
  status: ApplicationStatus;
  feeStatus: PaymentStatus;
  feeAmount: number;
  paymentReference: string;
  submittedAt?: string;
  assistedByAgent?: string;
  anonymityCode?: string;
  examRoom?: string;
  seatNumber?: string;
  preselectionScore: number;
  missingNote?: string;
  confirmedAdmission?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnrollmentRecord {
  id: string;
  matricule?: string;
  applicationRef: string;
  fullName: string;
  email: string;
  institutionalEmail?: string;
  phone: string;
  campus: CampusId;
  cycle: CycleId;
  specialty: string;
  level: string;
  academicYear: string;
  adminStatus: 'non_demarree' | 'a_completer' | 'en_validation' | 'validee';
  pedagStatus: 'non_ouverte' | 'brouillon' | 'soumise' | 'validee';
  originalDocsChecked: boolean;
  tuitionTotal: number;
  scholarshipExemption: number;
  tuitionPaid: number;
  selectedOptionalUeIds: string[];
  tdGroup?: string;
  tpGroup?: string;
  guardianConfirmed: boolean;
  photoUploaded: boolean;
  certificateCode?: string;
  enrolledAt?: string;
}

export interface CourseUnit {
  id: string;
  code: string;
  title: string;
  semester: string;
  credits: number;
  coefficient: number;
  hours: { cm: number; td: number; tp: number };
  type: 'obligatoire' | 'optionnelle';
  prerequisite?: string;
  prerequisiteMet?: boolean;
  capacity?: number;
  enrolled?: number;
  teacher: string;
}

export interface PaymentTransaction {
  id: string;
  receiptNumber: string;
  payerName: string;
  reference: string;
  kind: 'frais_concours' | 'tranche_1' | 'tranche_2' | 'tranche_3' | 'solde';
  campus: CampusId;
  amount: number;
  method: PaymentMethod;
  providerRef: string;
  status: 'en_attente' | 'confirme' | 'rapproche' | 'echec';
  createdAt: string;
  reconciledBy?: string;
}

export interface DocumentRequest {
  id: string;
  matricule: string;
  type: 'certificat_scolarite' | 'attestation_inscription' | 'releve_notes' | 'duplicata_carte';
  label: string;
  status: 'soumise' | 'en_signature' | 'pret';
  requestedAt: string;
  verificationCode?: string;
  signedBy?: string;
}

export interface VerifiableDocument {
  code: string;
  type: string;
  holderName: string;
  matriculeOrRef: string;
  campus: CampusId;
  programme: string;
  academicYear: string;
  issuedAt: string;
  signedBy: string;
  signerTitle: string;
  valid: boolean;
  revocationReason?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  campus: CampusId | 'general';
  action: string;
  target: string;
  refCode: string;
  before?: string;
  after: string;
}

export interface ScheduleSlot {
  id: string;
  day: string;
  time: string;
  ueCode: string;
  title: string;
  kind: 'CM' | 'TD' | 'TP';
  room: string;
  teacher: string;
  group: string;
}

export interface EntAnnouncement {
  id: string;
  title: string;
  summary: string;
  date: string;
  scope: string;
  priority: 'info' | 'important';
  unread?: boolean;
}

export interface AppState {
  currentUserLoggedIn: boolean;
  currentUserEmail: string;
  activeAppRef: string;
  selectedSessionId: string;
  draftStep: number;
  applications: CandidateApplication[];
  enrollments: EnrollmentRecord[];
  payments: PaymentTransaction[];
  documentRequests: DocumentRequest[];
  verifiableDocuments: VerifiableDocument[];
  auditLog: AuditEntry[];
  announcements: EntAnnouncement[];
  // Active staff context
  staffRole: StaffRole;
  staffCampusFilter: CampusId | 'all';
  staffTwoFactorVerified: boolean;
  // Network & presentation settings
  offlineMode: boolean;
  showCdcRefs: boolean;
  lastSavedAt: string | null;
}
