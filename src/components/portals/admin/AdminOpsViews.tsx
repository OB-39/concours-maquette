import { CheckCircle2, Download, History, QrCode, ShieldCheck } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { CAMPUSES } from '../../../data/seed';
import {
  formatDateTimeFr,
  formatFcfa,
  generateCsvDownload,
  PAYMENT_METHOD_LABEL,
} from '../../../utils/format';
import { Badge, Button, SectionHeader } from '../../ui/Primitives';

export function EnrollmentValidationView() {
  const { state, validateEnrollment, openVerifyDoc } = useApp();
  const campusFilter = state.staffCampusFilter;
  const rows = state.enrollments.filter((e) => campusFilter === 'all' || e.campus === campusFilter);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Module Inscriptions"
        title="Contrôle des pièces originales & validation"
        description="Après vérification physique des originaux au guichet du campus, la validation confirme le matricule ENP et émet le certificat signé QR."
        cdc="INS-05 · INS-06 · INS-13"
      />

      <div className="enp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7FA] border-b border-[#DDE3EA] text-xs uppercase text-[#52657A]">
              <tr>
                <th className="px-4 py-3.5">Matricule</th>
                <th className="px-4 py-3.5">Étudiant</th>
                <th className="px-4 py-3.5">Campus / Spécialité</th>
                <th className="px-4 py-3.5 text-right">Payé</th>
                <th className="px-4 py-3.5">Originaux</th>
                <th className="px-4 py-3.5">Statut</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {rows.map((e) => (
                <tr key={e.id} className="hover:bg-[#F7FAFA]">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#008080]">
                    {e.matricule || 'En attente'}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0B2545]">{e.fullName}</p>
                    <p className="text-xs text-[#64748B]">{e.applicationRef}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-[#0B2545]">{CAMPUSES[e.campus].shortName}</p>
                    <p className="text-xs text-[#52657A]">{e.specialty}</p>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums">
                    {formatFcfa(e.tuitionPaid)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={e.originalDocsChecked ? 'success' : 'warning'}>
                      {e.originalDocsChecked ? 'Contrôlés' : 'À vérifier'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={e.adminStatus === 'validee' ? 'success' : 'info'} dot>
                      {e.adminStatus === 'validee' ? 'Validée' : 'En validation'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {e.adminStatus === 'validee' && e.certificateCode ? (
                      <Button variant="outline" size="sm" onClick={() => openVerifyDoc(e.certificateCode!)}>
                        <QrCode className="w-3.5 h-3.5 text-[#008080]" />
                        Vérifier QR
                      </Button>
                    ) : (
                      <Button variant="teal" size="sm" onClick={() => validateEnrollment(e.id)}>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Valider & signer
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function PaymentsReconciliationView() {
  const { state, reconcilePayment, notify } = useApp();
  const campusFilter = state.staffCampusFilter;
  const rows = state.payments.filter((p) => campusFilter === 'all' || p.campus === campusFilter);

  const handleExport = () => {
    generateCsvDownload(
      'caisse_enp_lot1_demo.csv',
      ['Reçu', 'Date', 'Payeur', 'Référence', 'Campus', 'Moyen', 'Montant FCFA', 'Statut', 'Rapproché par'],
      rows.map((p) => [
        p.receiptNumber,
        formatDateTimeFr(p.createdAt),
        p.payerName,
        p.reference,
        CAMPUSES[p.campus].shortName,
        PAYMENT_METHOD_LABEL[p.method],
        p.amount,
        p.status,
        p.reconciledBy || '',
      ]),
    );
    notify('État de caisse exporté au format CSV (compatible comptabilité).', 'success');
  };

  const reconciledSum = rows.filter((p) => p.status === 'rapproche').reduce((s, p) => s + p.amount, 0);
  const pendingSum = rows.filter((p) => p.status === 'confirme' || p.status === 'en_attente').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Finances & régie"
        title="Rapprochement des paiements & caisse journalière"
        description="Rapprochez les paiements Mobile Money, cartes et versements bancaires puis exportez vers la comptabilité."
        cdc="TRV-05 · TRV-06"
        action={
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export CSV comptable
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="enp-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#52657A]">Total rapproché (validé en caisse)</p>
            <p className="text-2xl font-extrabold text-[#008080] mt-1 tabular-nums">{formatFcfa(reconciledSum)}</p>
          </div>
          <Badge tone="success">Rapproché</Badge>
        </div>
        <div className="enp-card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#52657A]">En attente de rapprochement</p>
            <p className="text-2xl font-extrabold text-[#0B2545] mt-1 tabular-nums">{formatFcfa(pendingSum)}</p>
          </div>
          <Badge tone="warning">À traiter</Badge>
        </div>
      </div>

      <div className="enp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7FA] border-b border-[#DDE3EA] text-xs uppercase text-[#52657A]">
              <tr>
                <th className="px-4 py-3.5">Reçu / Opérateur</th>
                <th className="px-4 py-3.5">Payeur</th>
                <th className="px-4 py-3.5">Campus</th>
                <th className="px-4 py-3.5">Moyen</th>
                <th className="px-4 py-3.5 text-right">Montant</th>
                <th className="px-4 py-3.5">Statut</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-[#F7FAFA]">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-bold text-[#0B2545]">{p.receiptNumber}</p>
                    <p className="font-mono text-[11px] text-[#64748B]">{p.providerRef}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#0B2545]">{p.payerName}</p>
                    <p className="font-mono text-[11px] text-[#64748B]">{p.reference}</p>
                  </td>
                  <td className="px-4 py-3.5">{CAMPUSES[p.campus].shortName}</td>
                  <td className="px-4 py-3.5 text-xs text-[#334155]">{PAYMENT_METHOD_LABEL[p.method]}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums">{formatFcfa(p.amount)}</td>
                  <td className="px-4 py-3.5">
                    <Badge tone={p.status === 'rapproche' ? 'success' : p.status === 'confirme' ? 'teal' : 'warning'} dot>
                      {p.status === 'rapproche' ? 'Rapproché' : p.status === 'confirme' ? 'Confirmé' : 'En attente'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {p.status !== 'rapproche' ? (
                      <Button variant="teal" size="sm" onClick={() => reconcilePayment(p.id)}>
                        Rapprocher
                      </Button>
                    ) : (
                      <span className="text-xs text-[#64748B]">Par {p.reconciledBy}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AuditLogView() {
  const { state } = useApp();

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Traçabilité & conformité"
        title="Journal d’audit immuable (lecture seule)"
        description="Chaque opération effectuée dans ce prototype est enregistrée en mode append-only avec l’auteur, la date, l’état avant et après (conservation légale 10 ans)."
        cdc="SOC-09 · SEC-11"
      />

      <div className="enp-card p-4 bg-[#F3F6FA]/70 border-[#D4DFE9] flex items-center gap-2.5 text-xs text-[#0B2545]">
        <ShieldCheck className="w-4 h-4 text-[#008080] shrink-0" />
        <span>
          <strong>{state.auditLog.length}</strong> événements enregistrés. Effectuez une action (soumission, validation,
          rapprochement, paiement) pour la voir apparaître immédiatement ci-dessous.
        </span>
      </div>

      <div className="enp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] border-b border-[#DDE3EA] uppercase text-[#52657A]">
              <tr>
                <th className="px-4 py-3">Horodatage</th>
                <th className="px-4 py-3">Auteur / Profil</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Cible</th>
                <th className="px-4 py-3">Avant → Après</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {state.auditLog.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F7FAFA]">
                  <td className="px-4 py-3 font-mono text-[#52657A] whitespace-nowrap">
                    {formatDateTimeFr(entry.timestamp)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0B2545]">{entry.actor}</p>
                    <p className="text-[#64748B]">{entry.role}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 font-mono px-2 py-0.5 bg-[#F3F6FA] text-[#0B2545] border border-[#D4DFE9]">
                      <History className="w-3 h-3 text-[#008080]" />
                      {entry.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#334155]">
                    {entry.target}
                    <span className="block font-mono text-[10px] text-[#64748B]">{entry.refCode}</span>
                  </td>
                  <td className="px-4 py-3">
                    {entry.before && <span className="text-[#64748B] line-through mr-1.5">{entry.before}</span>}
                    <span className="font-semibold text-[#006666]">{entry.after}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
