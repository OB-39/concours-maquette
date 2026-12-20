import { CheckCircle2, ExternalLink, Printer, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { CAMPUSES } from '../data/seed';
import type { CampusId } from '../types';
import { formatDateFr } from '../utils/format';
import { Badge, Button, CdcRef } from './ui/Primitives';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  code: string;
  holderName: string;
  identifierLabel: string;
  identifierValue: string;
  campus: CampusId;
  programme: string;
  details: { label: string; value: string }[];
  signerName: string;
  signerTitle: string;
  issuedAt?: string;
}

export function CertificateModal({
  open,
  onClose,
  title,
  code,
  holderName,
  identifierLabel,
  identifierValue,
  campus,
  programme,
  details,
  signerName,
  signerTitle,
  issuedAt,
}: Props) {
  const { openVerifyDoc } = useApp();
  if (!open) return null;

  const campusInfo = CAMPUSES[campus];
  const verifyUrl = `https://verif.enp.tg/?code=${encodeURIComponent(code)}`;

  return (
    <div className="fixed inset-0 z-50 bg-[#0B2545]/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#0B2545] w-full max-w-2xl overflow-hidden my-auto">
        {/* Toolbar */}
        <div className="no-print flex items-center justify-between px-5 py-3 bg-[#F6F8FA] border-b border-[#DCE3EB]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#008080]" />
            <span className="text-xs font-semibold text-[#0B2545]">Aperçu officiel authentifié</span>
            <CdcRef code="TRV-03 · SCO-05" />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose();
                openVerifyDoc(code);
              }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Tester la vérif QR
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" />
              Imprimer
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 text-[#52657A] hover:bg-[#DCE3EB]/70 hover:text-[#0B2545] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="p-6 sm:p-10 bg-white">
          <div className="border border-[#0B2545]/30 p-6 sm:p-10 relative overflow-hidden">
            {/* Subtle corner seal accent */}
            <div className="absolute top-0 left-0 right-0 h-1 enp-accent-bar" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
              <img
                src="./assets/enp-logo-light-sm.png"
                alt="École Nationale Polytechnique"
                className="h-12 sm:h-14 w-auto object-contain"
              />
              <div className="sm:text-right text-[11px] text-[#52657A] space-y-0.5">
                <p className="font-semibold text-[#0B2545] uppercase tracking-wider">République Togolaise</p>
                <p>{campusInfo.name}</p>
                <p>{campusInfo.address}</p>
              </div>
            </div>

            <div className="py-6 text-center space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#008080]">
                Direction de l’Administration des Études et de la Scolarité
              </p>
              <h2 className="text-2xl sm:text-[26px] font-bold tracking-[-0.02em] text-[#0B2545]">{title}</h2>
              <p className="font-mono text-xs text-[#52657A]">N° d’acte : {code}</p>
            </div>

            <div className="space-y-4 text-sm text-[#0B2545]">
              <p className="leading-relaxed text-center sm:text-left">
                Le présent document officiel atteste l’identité et la situation administrative de{' '}
                <strong className="font-bold text-[#0B2545]">{holderName}</strong>,{' '}
                {identifierLabel} <strong className="font-mono">{identifierValue}</strong>, rattaché(e) à la
                formation <strong>{programme}</strong>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {details.map((d) => (
                  <div key={d.label} className="p-3 bg-[#F6F8FA] border border-[#DCE3EB]">
                    <p className="text-[11px] text-[#52657A]">{d.label}</p>
                    <p className="text-sm font-semibold text-[#0B2545] mt-0.5">{d.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Signature & QR Verification Zone */}
            <div className="mt-8 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-white border border-[#CBD5E1] shrink-0">
                  <QRCodeSVG value={verifyUrl} size={84} fgColor="#0B2545" bgColor="#FFFFFF" level="M" />
                </div>
                <div className="space-y-1 text-xs">
                  <Badge tone="teal" dot>
                    <CheckCircle2 className="w-3 h-3" /> Authentifiable par QR
                  </Badge>
                  <p className="text-[#52657A] leading-snug max-w-[200px]">
                    Scannez ce code ou saisissez <span className="font-mono text-[#0B2545]">{code}</span> sur{' '}
                    <span className="font-medium text-[#008080]">verif.enp.tg</span>
                  </p>
                </div>
              </div>

              <div className="sm:text-right space-y-1.5">
                <p className="text-xs text-[#52657A]">
                  Fait à {campusInfo.shortName}, le {formatDateFr(issuedAt || new Date().toISOString())}
                </p>
                <p className="text-sm font-bold text-[#0B2545]">{signerName}</p>
                <p className="text-xs text-[#52657A]">{signerTitle}</p>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#005252] bg-[#F0F8F8] border border-[#B6DCDB] px-2.5 py-1 mt-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Visa numérisé horodaté
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
