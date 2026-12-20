import { AlertTriangle, CheckCircle2, CreditCard, Lock, QrCode, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../../context/AppContext';
import { CAMPUSES, COURSE_UNITS } from '../../../data/seed';
import type { EnrollmentRecord } from '../../../types';
import { formatFcfa } from '../../../utils/format';
import { Badge, Button, CdcRef, SectionHeader } from '../../ui/Primitives';

export function AdminEnrollmentView({
  enrollment,
  onPayClick,
  onCertClick,
}: {
  enrollment: EnrollmentRecord;
  onPayClick: () => void;
  onCertClick: () => void;
}) {
  const { updateEnrollment } = useApp();
  const net = enrollment.tuitionTotal - enrollment.scholarshipExemption;
  const remaining = Math.max(0, net - enrollment.tuitionPaid);
  const campusInfo = CAMPUSES[enrollment.campus];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Inscription administrative"
        title="Dossier pré-rempli depuis le concours"
        description="Aucune ressaisie : les données d’état civil et de spécialité sont issues automatiquement de votre admission (CON-18)."
        cdc="INS-01 à INS-07"
        action={
          <Button variant="outline" size="sm" onClick={onCertClick}>
            <QrCode className="w-3.5 h-3.5 text-[#008080]" />
            Certificat de scolarité
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Steps checklist */}
        <div className="lg:col-span-2 enp-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0B2545]">Parcours d’inscription 2026–2027</h3>
            <Badge tone={enrollment.adminStatus === 'validee' ? 'success' : 'warning'} dot>
              {enrollment.adminStatus === 'validee' ? 'Validée' : 'En cours'}
            </Badge>
          </div>

          <div className="space-y-3">
            <CheckRow
              done
              title="1. Reprise des données du concours"
              desc={`Référence ${enrollment.applicationRef} importée sans ressaisie (${enrollment.specialty}).`}
              cdc="INS-01"
            />
            <CheckRow
              done={enrollment.photoUploaded && enrollment.guardianConfirmed}
              title="2. Complément tuteur & photo carte étudiante"
              desc="Informations du représentant légal et photo d’identité vérifiées."
              action={
                !enrollment.guardianConfirmed && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateEnrollment(enrollment.id, { guardianConfirmed: true, photoUploaded: true })}
                  >
                    Confirmer
                  </Button>
                )
              }
            />
            <CheckRow
              done={enrollment.tuitionPaid > 0}
              title="3. Règlement des droits d’inscription (tranche 1 minimum)"
              desc={`Payé : ${formatFcfa(enrollment.tuitionPaid)} · Restant : ${formatFcfa(remaining)}`}
              cdc="INS-04"
              action={
                remaining > 0 && (
                  <Button variant="teal" size="sm" onClick={onPayClick}>
                    <CreditCard className="w-3.5 h-3.5" />
                    Payer
                  </Button>
                )
              }
            />
            <CheckRow
              done={enrollment.originalDocsChecked}
              title="4. Contrôle des pièces originales au guichet du campus"
              desc={
                enrollment.originalDocsChecked
                  ? 'Pièces originales vérifiées par le Service Scolarité.'
                  : 'Présentez vos originaux au Service Scolarité (ou validez depuis le Back-office Agent).'
              }
              cdc="INS-05"
            />
            <CheckRow
              done={Boolean(enrollment.matricule && enrollment.institutionalEmail)}
              title="5. Attribution du matricule ENP & compte ENT"
              desc={`${enrollment.matricule || 'En attente'} · ${enrollment.institutionalEmail || 'Création auto à validation'}`}
              cdc="INS-06 · INS-07"
            />
          </div>
        </div>

        {/* Official Student ID Card Preview */}
        <div className="space-y-4">
          <div className="bg-[#0B2545] text-white p-6 space-y-5 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#14A09C]" />
            <div className="flex items-start justify-between gap-2">
              <img src="/assets/enp-logo-dark-sm.png" alt="ENP" className="h-9 w-auto" />
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-white/10 text-[#99E6E4]">
                {enrollment.academicYear}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.07em] text-[#9FB3C8]">Carte d’étudiant</p>
              <p className="text-lg font-extrabold tracking-tight">{enrollment.fullName}</p>
              <p className="text-xs text-[#99E6E4] font-medium">{enrollment.specialty}</p>
              <p className="text-xs text-[#CBD5E1]">{enrollment.level} · {campusInfo.shortName}</p>
            </div>

            <div className="flex items-end justify-between pt-3 border-t border-white/15">
              <div>
                <p className="text-[10px] text-[#9FB3C8]">Matricule unique</p>
                <p className="font-mono text-sm font-bold tracking-wide text-white">{enrollment.matricule}</p>
              </div>
              <div className="bg-white p-1.5 ">
                <QRCodeSVG
                  value={`https://verif.enp.tg/?code=${encodeURIComponent(enrollment.certificateCode || enrollment.matricule || '')}`}
                  size={56}
                  fgColor="#0B2545"
                />
              </div>
            </div>
          </div>

          <div className="enp-card p-4 text-xs text-[#52657A] space-y-1">
            <p className="font-bold text-[#0B2545]">Droits & exonération</p>
            <p>Montant annuel : <strong className="text-[#0B2545]">{formatFcfa(enrollment.tuitionTotal)}</strong></p>
            <p>Exonération / bourse : <strong className="text-[#008080]">−{formatFcfa(enrollment.scholarshipExemption)}</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PedagEnrollmentView({ enrollment }: { enrollment: EnrollmentRecord }) {
  const { toggleOptionalUe, submitPedagEnrollment, updateEnrollment } = useApp();
  const mandatoryUes = COURSE_UNITS.filter((u) => u.type === 'obligatoire');
  const optionalUes = COURSE_UNITS.filter((u) => u.type === 'optionnelle');

  const creditCap = 30;
  const mandatoryCredits = mandatoryUes.reduce((s, u) => s + u.credits, 0);
  const optionalCredits = optionalUes
    .filter((u) => enrollment.selectedOptionalUeIds.includes(u.id))
    .reduce((s, u) => s + u.credits, 0);
  const totalCredits = mandatoryCredits + optionalCredits;
  const overCap = totalCredits > creditCap;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Inscription pédagogique"
        title="Choix des UE et groupes TD / TP, Semestre 1"
        description="Les UE obligatoires sont pré-remplies. Le système contrôle les prérequis, les capacités d’accueil et le plafond de 30 crédits."
        cdc="INS-08 à INS-11"
        action={
          <Badge tone={enrollment.pedagStatus === 'validee' ? 'success' : enrollment.pedagStatus === 'soumise' ? 'info' : 'warning'} dot>
            {enrollment.pedagStatus === 'validee'
              ? 'Validée par resp. parcours'
              : enrollment.pedagStatus === 'soumise'
                ? 'En attente de validation'
                : 'Brouillon'}
          </Badge>
        }
      />

      {/* Credit cap gauge */}
      <div className="enp-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0B2545]">Plafond de crédits du semestre</span>
            <span className={`font-mono font-bold ${overCap ? 'text-rose-700' : 'text-[#008080]'}`}>
              {totalCredits} / {creditCap} crédits
            </span>
          </div>
          <div className="h-2.5 bg-[#F3F6FA] overflow-hidden">
            <div
              className={`h-full transition-all ${overCap ? 'bg-rose-500' : 'bg-[#008080]'}`}
              style={{ width: `${Math.min(100, (totalCredits / creditCap) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-[#52657A]">
            Obligatoires : {mandatoryCredits} cr. · Optionnelles sélectionnées : {optionalCredits} cr.
          </p>
        </div>

        <Button
          variant="teal"
          disabled={overCap || enrollment.pedagStatus === 'validee'}
          onClick={() => submitPedagEnrollment(enrollment.id)}
        >
          Soumettre au responsable
        </Button>
      </div>

      {/* Mandatory UEs */}
      <div className="enp-card overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F5F7FA] border-b border-[#DDE3EA]">
          <h3 className="text-sm font-bold text-[#0B2545]">UE obligatoires pré-remplies</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-[#DDE3EA] text-xs text-[#52657A] uppercase">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Intitulé</th>
                <th className="px-5 py-3">Enseignant</th>
                <th className="px-5 py-3 text-right">Volume (CM/TD/TP)</th>
                <th className="px-5 py-3 text-right">Crédits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {mandatoryUes.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-mono font-semibold text-[#008080]">{u.code}</td>
                  <td className="px-5 py-3 font-medium text-[#0B2545]">{u.title}</td>
                  <td className="px-5 py-3 text-xs text-[#52657A]">{u.teacher}</td>
                  <td className="px-5 py-3 text-right font-mono text-xs text-[#52657A]">
                    {u.hours.cm}h / {u.hours.td}h / {u.hours.tp}h
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-[#0B2545]">{u.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Optional UEs with live capacity & prerequisite checks */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-[#0B2545]">UE optionnelles (contrôle prérequis & places)</h3>
          <CdcRef code="INS-09" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {optionalUes.map((u) => {
            const isFull = (u.enrolled || 0) >= (u.capacity || 999);
            const blockedPrereq = u.prerequisiteMet === false;
            const selected = enrollment.selectedOptionalUeIds.includes(u.id);
            const disabled = (!selected && (isFull || blockedPrereq)) || enrollment.pedagStatus === 'validee';

            return (
              <button
                key={u.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleOptionalUe(enrollment.id, u.id)}
                className={`p-4 border text-left transition-all cursor-pointer disabled:cursor-not-allowed ${
                  selected
                    ? 'border-[#008080] bg-[#F0F8F8]/60 ring-1 ring-[#008080]'
                    : disabled
                      ? 'border-[#DDE3EA] bg-[#F5F7FA] opacity-75'
                      : 'border-[#DDE3EA] bg-white hover:border-[#008080]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-[#008080]">{u.code} · {u.credits} cr.</span>
                  {selected ? (
                    <Badge tone="teal">Choisie</Badge>
                  ) : isFull ? (
                    <Badge tone="danger">Complet</Badge>
                  ) : blockedPrereq ? (
                    <Badge tone="warning">
                      <Lock className="w-3 h-3" /> Prérequis manquant
                    </Badge>
                  ) : (
                    <Badge tone="neutral">{(u.capacity || 0) - (u.enrolled || 0)} pl. dispo</Badge>
                  )}
                </div>
                <p className="text-sm font-bold text-[#0B2545]">{u.title}</p>
                <p className="text-xs text-[#52657A] mt-1 flex items-center gap-1.5">
                  {blockedPrereq ? <AlertTriangle className="w-3 h-3 text-amber-600" /> : <Users className="w-3 h-3" />}
                  Prérequis : {u.prerequisite} · {u.enrolled}/{u.capacity} inscrits
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* TD / TP groups */}
      <div className="enp-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#0B2545] mb-1">Groupe de TD (INS-10)</label>
          <select
            value={enrollment.tdGroup || 'TD-1'}
            disabled={enrollment.pedagStatus === 'validee'}
            onChange={(e) => updateEnrollment(enrollment.id, { tdGroup: e.target.value })}
            className="w-full px-3 py-2 border border-[#CBD5E1] text-sm bg-white disabled:bg-slate-50"
          >
            <option value="TD-1">Groupe TD-1 (24/30 étudiants)</option>
            <option value="TD-2">Groupe TD-2 (19/30 étudiants)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0B2545] mb-1">Groupe de TP (INS-10)</label>
          <select
            value={enrollment.tpGroup || 'TP-B'}
            disabled={enrollment.pedagStatus === 'validee'}
            onChange={(e) => updateEnrollment(enrollment.id, { tpGroup: e.target.value })}
            className="w-full px-3 py-2 border border-[#CBD5E1] text-sm bg-white disabled:bg-slate-50"
          >
            <option value="TP-A">Groupe TP-A, Labo 1 (15/18 étudiants)</option>
            <option value="TP-B">Groupe TP-B, Labo 2 (14/18 étudiants)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function CheckRow({
  done,
  title,
  desc,
  cdc,
  action,
}: {
  done: boolean;
  title: string;
  desc: string;
  cdc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="p-3.5 border border-[#DDE3EA] bg-[#F5F7FA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div
          className={`w-6 h-6 flex items-center justify-center shrink-0 mt-0.5 ${
            done ? 'bg-[#008080] text-white' : 'bg-white border-2 border-[#CBD5E1]'
          }`}
        >
          {done && <CheckCircle2 className="w-4 h-4" />}
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-[#0B2545]">{title}</p>
            {cdc && <CdcRef code={cdc} />}
          </div>
          <p className="text-xs text-[#52657A] mt-0.5">{desc}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
