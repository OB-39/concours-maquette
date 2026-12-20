import { useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { CAMPUSES } from '../../data/seed';
import { formatDateTimeFr } from '../../utils/format';
import { Badge, Button, CdcRef } from '../ui/Primitives';

export function VerifyPortal() {
  const { state, verifyCode, setVerifyCode, setActivePortal } = useApp();
  const [input, setInput] = useState(verifyCode);

  const found = state.verifiableDocuments.find(
    (d) => d.code.trim().toUpperCase() === verifyCode.trim().toUpperCase(),
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyCode(input.trim());
  };

  const quickSelect = (code: string) => {
    setInput(code);
    setVerifyCode(code);
  };

  return (
    <div className="min-h-[calc(100vh-44px)] bg-white">
      <header className="bg-white border-b border-[#DDE3EA]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/assets/enp-logo-light-sm.png" alt="ENP" className="h-9 sm:h-11 w-auto object-contain" />
            <span className="hidden sm:inline-block h-6 w-px bg-[#DCE3EB]" />
            <span className="hidden sm:inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.1em] text-[#52657A]">
              Vérification publique d’authenticité
              <CdcRef code="SCO-05" />
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={() => setActivePortal('public')}>
            <ArrowLeft className="w-3.5 h-3.5" />
            Portail Concours
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-10">
        <div className="text-center space-y-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.07em] text-[#008080]">
            Registre officiel ENP
          </p>
          <h1 className="font-semibold tracking-[-0.02em] text-3xl sm:text-5xl font-semibold text-[#0B2545]">
            Vérifier l’authenticité d’un acte
          </h1>
          <p className="text-sm sm:text-base text-[#52657A] max-w-xl mx-auto leading-relaxed">
            Service public ouvert aux employeurs, administrations et tiers vérificateurs. Saisissez le code figurant
            sous le QR code d’un certificat, d’une convocation ou d’un diplôme.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row border border-[#0B2545]">
            <div className="relative flex-1 bg-white">
              <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ex. ENP-CERT-2026-LM-0042"
                className="w-full pl-11 pr-4 py-3.5 font-mono text-sm text-[#0B2545] bg-white focus:outline-none"
              />
            </div>
            <Button type="submit" variant="teal" size="lg" className="shrink-0 sm:px-8">
              Vérifier l’acte
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#52657A]">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em]">Codes démo :</span>
            {state.verifiableDocuments.map((d) => (
              <button
                key={d.code}
                type="button"
                onClick={() => quickSelect(d.code)}
                className={`px-2.5 py-1 font-mono text-[11px] border cursor-pointer transition-colors ${
                  verifyCode === d.code
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-[#F5F7FA] text-[#0B2545] border-[#DDE3EA] hover:border-[#008080]'
                }`}
              >
                {d.code}
              </button>
            ))}
          </div>
        </form>

        {/* Registry Output */}
        {verifyCode && (
          <div className="border border-[#CBD5E1] bg-white">
            {found ? (
              found.valid ? (
                <>
                  <div className="px-6 sm:px-8 py-4 bg-[#F0FAF5] border-b border-[#DDE3EA] border-l-4 border-l-[#059669] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#065F46]">Acte authentique et en vigueur</p>
                      <p className="text-xs text-[#047857] mt-0.5">
                        Signature numérisée et empreinte conformes au registre central de l’ENP.
                      </p>
                    </div>
                    <Badge tone="success">Valide</Badge>
                  </div>
                  <div className="p-6 sm:p-9 flex flex-col sm:flex-row gap-8 justify-between items-start sm:items-center">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm flex-1">
                      <div>
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Type d’acte</dt>
                        <dd className="font-semibold text-[#0B2545] mt-1">{found.type}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Titulaire</dt>
                        <dd className="font-semibold text-[#0B2545] mt-1">{found.holderName}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Matricule / Réf.</dt>
                        <dd className="font-mono font-medium text-[#0B2545] mt-1">{found.matriculeOrRef}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Campus</dt>
                        <dd className="font-medium text-[#0B2545] mt-1">{CAMPUSES[found.campus].name}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Formation</dt>
                        <dd className="font-medium text-[#0B2545] mt-1">{found.programme}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Signataire habilité</dt>
                        <dd className="font-semibold text-[#0B2545] mt-1">{found.signedBy}</dd>
                        <dd className="text-xs text-[#52657A]">{found.signerTitle}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] font-mono uppercase tracking-[0.1em] text-[#64748B]">Date d’émission</dt>
                        <dd className="font-medium text-[#0B2545] mt-1">{formatDateTimeFr(found.issuedAt)}</dd>
                      </div>
                    </dl>
                    <div className="flex flex-col items-center p-4 bg-[#F5F7FA] border border-[#DDE3EA] shrink-0">
                      <QRCodeSVG
                        value={`https://verif.enp.tg/?code=${encodeURIComponent(found.code)}`}
                        size={104}
                        fgColor="#0B2545"
                        bgColor="#FFFFFF"
                      />
                      <span className="font-mono text-[10px] text-[#52657A] mt-2.5">{found.code}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="px-6 sm:px-8 py-4 bg-[#FDF2F2] border-b border-[#DDE3EA] border-l-4 border-l-[#B91C1C] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#991B1B]">Acte révoqué ou remplacé</p>
                      <p className="text-xs text-[#B91C1C] mt-0.5">{found.revocationReason}</p>
                    </div>
                    <Badge tone="danger">Révoqué</Badge>
                  </div>
                  <div className="p-6 sm:p-8 text-sm text-[#52657A] space-y-2">
                    <p>
                      Acte initialement émis pour <strong className="text-[#0B2545]">{found.holderName}</strong> (
                      <span className="font-mono">{found.matriculeOrRef}</span>) le {formatDateTimeFr(found.issuedAt)}.
                    </p>
                    <p>Contact scolarité : {CAMPUSES[found.campus].email}</p>
                  </div>
                </>
              )
            ) : (
              <div className="p-10 text-center space-y-2">
                <AlertOctagon className="w-7 h-7 text-[#B45309] mx-auto" />
                <p className="font-semibold tracking-[-0.02em] text-xl font-semibold text-[#0B2545]">
                  Aucun document trouvé pour « {verifyCode} »
                </p>
                <p className="text-sm text-[#52657A]">
                  Vérifiez la saisie exacte du code inscrit sous le QR code ou contactez la DAES.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-[#64748B] pt-4 border-t border-[#DDE3EA]">
          <ShieldCheck className="w-4 h-4 text-[#008080]" />
          <span>Source de vérité unique ENP · Aucune donnée personnelle excessive exposée (loi n° 2019-014)</span>
        </div>
      </main>
    </div>
  );
}
