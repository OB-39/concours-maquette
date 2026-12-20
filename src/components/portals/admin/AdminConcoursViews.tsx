import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Plus,
  Search,
  Sliders,
  X,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../../context/AppContext';
import {
  BAC_SERIES,
  CAMPUSES,
  CONTEST_SESSIONS,
  DOC_TYPES,
  PROGRAMME_OFFERS,
} from '../../../data/seed';
import type { CampusId, CandidateApplication } from '../../../types';
import {
  APPLICATION_STATUS_META,
  formatDateFr,
  PAYMENT_STATUS_META,
} from '../../../utils/format';
import { Badge, Button, CdcRef, SectionHeader } from '../../ui/Primitives';

export function ConcoursQueueView() {
  const {
    state,
    reviewApplicationDoc,
    setApplicationStatus,
    createAssistedApplication,
  } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [assistedOpen, setAssistedOpen] = useState(false);

  const campusFilter = state.staffCampusFilter;
  const rows = state.applications.filter((a) => {
    if (campusFilter !== 'all' && a.campus !== campusFilter) return false;
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        a.reference.toLowerCase().includes(q) ||
        a.person.lastName.toLowerCase().includes(q) ||
        a.person.firstName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selected: CandidateApplication | undefined = state.applications.find(
    (a) => a.reference === selectedRef,
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Module Concours"
        title="File d’instruction des candidatures"
        description="Contrôlez la recevabilité des pièces, demandez les compléments ou saisissez un dossier via le guichet assisté."
        cdc="CON-04 · CON-06 · SEC-10"
        action={
          <Button variant="teal" size="sm" onClick={() => setAssistedOpen(true)}>
            <Plus className="w-4 h-4" />
            Guichet assisté
          </Button>
        }
      />

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom ou référence (ex. CONC-2026-0043)…"
            className="w-full pl-9 pr-3 py-2 border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#008080]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-[#CBD5E1] bg-white text-sm"
        >
          <option value="all">Tous statuts</option>
          <option value="soumise">Soumise</option>
          <option value="en_controle">En contrôle</option>
          <option value="piece_manquante">Pièce manquante</option>
          <option value="recevable">Recevable</option>
          <option value="admis">Admis</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="enp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7FA] border-b border-[#DDE3EA] text-xs uppercase text-[#52657A]">
              <tr>
                <th className="px-4 py-3.5">Référence</th>
                <th className="px-4 py-3.5">Candidat</th>
                <th className="px-4 py-3.5">Campus / Vœu 1</th>
                <th className="px-4 py-3.5">Bac</th>
                <th className="px-4 py-3.5">Paiement</th>
                <th className="px-4 py-3.5">Statut</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {rows.map((a) => {
                const st = APPLICATION_STATUS_META[a.status];
                const pm = PAYMENT_STATUS_META[a.feeStatus];
                const offer = PROGRAMME_OFFERS.find((o) => o.id === a.choices[0]?.offerId);
                return (
                  <tr key={a.reference} className="hover:bg-[#F7FAFA] transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0B2545] whitespace-nowrap">
                      {a.reference}
                      {a.assistedByAgent && (
                        <span className="block text-[10px] font-sans font-normal text-[#008080]">Guichet assisté</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0B2545]">
                        {a.person.firstName} {a.person.lastName}
                      </p>
                      <p className="text-xs text-[#64748B]">{a.person.region}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0B2545]">{CAMPUSES[a.campus].shortName}</p>
                      <p className="text-xs text-[#52657A] truncate max-w-[200px]">{offer?.specialty}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap">
                      Série {a.academic.bacSeries} · <strong>{a.academic.bacAverage.toFixed(2)}</strong>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={pm.tone}>{pm.label}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={st.tone} dot>
                        {st.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedRef(a.reference)}>
                        <Eye className="w-3.5 h-3.5" />
                        Instruire
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#52657A]">
                    Aucun dossier ne correspond aux filtres dans ce campus.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Drawer / Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-[#0B2545]/45 flex justify-end">
          <div className="w-full max-w-xl bg-white h-full overflow-y-auto border-l border-[#DDE3EA] p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DDE3EA]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#008080]">{selected.reference}</span>
                  <Badge tone={APPLICATION_STATUS_META[selected.status].tone}>
                    {APPLICATION_STATUS_META[selected.status].label}
                  </Badge>
                </div>
                <h3 className="text-xl font-bold text-[#0B2545] mt-1">
                  {selected.person.firstName} {selected.person.lastName}
                </h3>
                <p className="text-xs text-[#52657A]">
                  {CAMPUSES[selected.campus].name} · Soumis le {formatDateFr(selected.submittedAt || selected.createdAt)}
                </p>
              </div>
              <button
                onClick={() => setSelectedRef(null)}
                className="p-2 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#F5F7FA] border border-[#DDE3EA]">
                <p className="text-[#52657A]">Moyenne Bac (Série {selected.academic.bacSeries})</p>
                <p className="text-lg font-bold text-[#0B2545] mt-0.5">{selected.academic.bacAverage}/20</p>
              </div>
              <div className="p-3 bg-[#F5F7FA] border border-[#DDE3EA]">
                <p className="text-[#52657A]">Score de présélection</p>
                <p className="text-lg font-bold text-[#008080] mt-0.5">{selected.preselectionScore}/20</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                Vérification des pièces (lien signé temporaire)
              </h4>
              {selected.documents.map((d) => {
                const meta = DOC_TYPES.find((m) => m.code === d.type);
                return (
                  <div
                    key={d.id}
                    className="p-3.5 border border-[#DDE3EA] bg-white space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#0B2545]">{meta?.label || d.type}</p>
                        <p className="font-mono text-[11px] text-[#52657A]">
                          {d.fileName} · {d.sizeKb} Ko
                        </p>
                      </div>
                      <Badge
                        tone={d.checkStatus === 'valide' ? 'success' : d.checkStatus === 'rejete' ? 'danger' : 'warning'}
                      >
                        {d.checkStatus === 'valide' ? 'Conforme' : d.checkStatus === 'rejete' ? 'Rejetée' : 'À contrôler'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => reviewApplicationDoc(selected.reference, d.id, 'valide')}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Valider
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          reviewApplicationDoc(
                            selected.reference,
                            d.id,
                            'rejete',
                            'Scan illisible ou pièce non conforme.',
                          )
                        }
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Rejeter
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#DDE3EA] space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">Décision de recevabilité</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="teal"
                  onClick={() => setApplicationStatus(selected.reference, 'recevable')}
                >
                  Marquer recevable
                </Button>
                <Button
                  variant="primary"
                  onClick={() => setApplicationStatus(selected.reference, 'admis')}
                >
                  Déclarer admis
                </Button>
                <Button
                  variant="danger"
                  onClick={() =>
                    setApplicationStatus(
                      selected.reference,
                      'piece_manquante',
                      'Pièce à remplacer sous 48h.',
                    )
                  }
                >
                  Notifier pièce manquante
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assisted Desk Modal (CON-04) */}
      {assistedOpen && (
        <AssistedDeskModal
          defaultCampus={campusFilter === 'all' ? 'lome' : campusFilter}
          onClose={() => setAssistedOpen(false)}
          onCreate={(data) => {
            createAssistedApplication(data);
            setAssistedOpen(false);
          }}
        />
      )}
    </div>
  );
}

function AssistedDeskModal({
  defaultCampus,
  onClose,
  onCreate,
}: {
  defaultCampus: CampusId;
  onClose: () => void;
  onCreate: (data: {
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
  }) => void;
}) {
  const [lastName, setLastName] = useState('AGBO');
  const [firstName, setFirstName] = useState('Kodjo Michel');
  const [phone, setPhone] = useState('+228 90 54 12 89');
  const [email, setEmail] = useState('kodjo.agbo@exemple.tg');
  const [campus, setCampus] = useState<CampusId>(defaultCampus);
  const [bacSeries, setBacSeries] = useState('C');
  const [bacAverage, setBacAverage] = useState(14.2);

  const offers = PROGRAMME_OFFERS.filter((o) => o.campus === campus && o.cycle === 'ingenieur');
  const [offer1, setOffer1] = useState(offers[0]?.id || '');
  const [offer2, setOffer2] = useState(offers[1]?.id || '');

  return (
    <div className="fixed inset-0 z-50 bg-[#0B2545]/50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDE3EA] w-full max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#008080]">Guichet assisté</span>
              <CdcRef code="CON-04" />
            </div>
            <h3 className="text-lg font-bold text-[#0B2545]">Saisie agent pour candidat sans Internet</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Nom" className="px-3 py-2 border border-[#CBD5E1] " />
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Prénoms" className="px-3 py-2 border border-[#CBD5E1] " />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Téléphone" className="px-3 py-2 border border-[#CBD5E1] font-mono" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail (ou généré)" className="px-3 py-2 border border-[#CBD5E1] " />
          <select
            value={campus}
            onChange={(e) => {
              const c = e.target.value as CampusId;
              setCampus(c);
              const next = PROGRAMME_OFFERS.filter((o) => o.campus === c && o.cycle === 'ingenieur');
              setOffer1(next[0]?.id || '');
              setOffer2(next[1]?.id || '');
            }}
            className="px-3 py-2 border border-[#CBD5E1] bg-white"
          >
            <option value="lome">Campus Lomé</option>
            <option value="kara">Campus Kara</option>
          </select>
          <div className="flex gap-2">
            <select value={bacSeries} onChange={(e) => setBacSeries(e.target.value)} className="px-2 py-2 border border-[#CBD5E1] bg-white">
              {BAC_SERIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="number" step="0.1" value={bacAverage} onChange={(e) => setBacAverage(Number(e.target.value))} className="flex-1 px-2 py-2 border border-[#CBD5E1] " />
          </div>
          <select value={offer1} onChange={(e) => setOffer1(e.target.value)} className="sm:col-span-2 px-3 py-2 border border-[#CBD5E1] bg-white">
            {offers.map((o) => <option key={o.id} value={o.id}>Vœu 1 : {o.specialty}</option>)}
          </select>
          <select value={offer2} onChange={(e) => setOffer2(e.target.value)} className="sm:col-span-2 px-3 py-2 border border-[#CBD5E1] bg-white">
            {offers.filter((o) => o.id !== offer1).map((o) => <option key={o.id} value={o.id}>Vœu 2 : {o.specialty}</option>)}
          </select>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button
            variant="teal"
            onClick={() =>
              onCreate({
                lastName,
                firstName,
                phone,
                email,
                campus,
                sessionId: CONTEST_SESSIONS[0].id,
                bacSeries,
                bacAverage,
                offer1,
                offer2,
              })
            }
          >
            Enregistrer & soumettre
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ThresholdSimulatorView() {
  const { state, notify } = useApp();
  const [threshold, setThreshold] = useState(13.0);
  const [quota, setQuota] = useState(6);

  const campusFilter = state.staffCampusFilter;
  const pool = [...state.applications]
    .filter((a) => (campusFilter === 'all' || a.campus === campusFilter) && a.status !== 'brouillon')
    .sort((a, b) => b.preselectionScore - a.preselectionScore);

  const evaluated = pool.map((a, idx) => {
    const passesScore = a.preselectionScore >= threshold;
    const withinQuota = idx < quota;
    const outcome = passesScore && withinQuota ? 'retenu' : passesScore ? 'attente' : 'non_retenu';
    return { ...a, rank: idx + 1, outcome };
  });

  const retainedCount = evaluated.filter((e) => e.outcome === 'retenu').length;
  const waitCount = evaluated.filter((e) => e.outcome === 'attente').length;
  const excludedCount = evaluated.filter((e) => e.outcome === 'non_retenu').length;

  const chartData = evaluated.map((e) => ({
    name: e.person.lastName.slice(0, 8),
    score: e.preselectionScore,
    outcome: e.outcome,
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Aide à la décision"
        title="Simulation de seuil et quota de présélection"
        description="Ajustez en direct la moyenne seuil et le quota pour visualiser l’impact sur les candidats retenus et la liste d’attente avant arrêt définitif."
        cdc="CON-07 · CON-08"
        action={
          <Button
            variant="teal"
            size="sm"
            onClick={() =>
              notify(`Simulation enregistrée : seuil ${threshold.toFixed(1)}/20, ${retainedCount} retenu(s).`, 'success')
            }
          >
            Figer la proposition
          </Button>
        }
      />

      {/* Interactive Sliders */}
      <div className="enp-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-[#0B2545] flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-[#008080]" />
              Seuil minimal /20
            </span>
            <span className="font-mono font-extrabold text-[#008080]">{threshold.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={9}
            max={17}
            step={0.1}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-[#008080] cursor-pointer"
          />
          <p className="text-[11px] text-[#64748B]">Score = 0,40×Maths + 0,35×Physique + 0,25×Moy. Bac</p>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-semibold text-[#0B2545]">Quota max retenus</span>
            <span className="font-mono font-extrabold text-[#0B2545]">{quota}</span>
          </div>
          <input
            type="range"
            min={1}
            max={Math.max(10, pool.length)}
            step={1}
            value={quota}
            onChange={(e) => setQuota(Number(e.target.value))}
            className="w-full accent-[#0B2545] cursor-pointer"
          />
          <p className="text-[11px] text-[#64748B]">Les candidats au-dessus du seuil hors quota passent en attente.</p>
        </div>

        <div className="lg:col-span-4 grid grid-cols-3 gap-2 text-center">
          <div className="p-3 bg-emerald-50 border border-emerald-200">
            <p className="text-2xl font-extrabold text-emerald-700">{retainedCount}</p>
            <p className="text-[11px] font-medium text-emerald-900">Retenus</p>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200">
            <p className="text-2xl font-extrabold text-amber-700">{waitCount}</p>
            <p className="text-[11px] font-medium text-amber-900">Attente</p>
          </div>
          <div className="p-3 bg-rose-50 border border-rose-200">
            <p className="text-2xl font-extrabold text-rose-700">{excludedCount}</p>
            <p className="text-[11px] font-medium text-rose-900">Écartés</p>
          </div>
        </div>
      </div>

      {/* Distribution chart */}
      <div className="enp-card p-6 space-y-3">
        <h3 className="text-sm font-bold text-[#0B2545]">Classement par score de présélection (ligne de seuil)</h3>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 12, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 20]} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 0, border: '1px solid #E2E8F0', fontSize: 12 }} />
              <ReferenceLine y={threshold} stroke="#0B2545" strokeDasharray="4 4" strokeWidth={2} />
              <Bar dataKey="score" radius={0}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={
                      entry.outcome === 'retenu'
                        ? '#008080'
                        : entry.outcome === 'attente'
                          ? '#D97706'
                          : '#CBD5E1'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ranking table */}
      <div className="enp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7FA] border-b border-[#DDE3EA] text-xs uppercase text-[#52657A]">
              <tr>
                <th className="px-4 py-3">Rang</th>
                <th className="px-4 py-3">Candidat</th>
                <th className="px-4 py-3">Campus</th>
                <th className="px-4 py-3">Série</th>
                <th className="px-4 py-3 text-right">Score</th>
                <th className="px-4 py-3">Résultat simulé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {evaluated.map((e) => (
                <tr key={e.reference}>
                  <td className="px-4 py-3 font-mono font-bold text-[#0B2545]">#{e.rank}</td>
                  <td className="px-4 py-3 font-semibold text-[#0B2545]">
                    {e.person.firstName} {e.person.lastName}
                  </td>
                  <td className="px-4 py-3">{CAMPUSES[e.campus].shortName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{e.academic.bacSeries}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-[#0B2545]">
                    {e.preselectionScore.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={e.outcome === 'retenu' ? 'success' : e.outcome === 'attente' ? 'warning' : 'danger'}
                      dot
                    >
                      {e.outcome === 'retenu' ? 'Retenu' : e.outcome === 'attente' ? 'Liste d’attente' : 'Sous seuil'}
                    </Badge>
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
