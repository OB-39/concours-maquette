import { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import type { PaymentMethod, PaymentTransaction } from '../types';
import { formatFcfa, PAYMENT_METHOD_LABEL } from '../utils/format';
import { Button, CdcRef } from './ui/Primitives';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  reference: string;
  amount: number;
  onConfirm: (method: PaymentMethod) => PaymentTransaction;
}

const METHODS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  instant: boolean;
}[] = [
  {
    id: 'tmoney',
    title: 'Mixx by Yas (TMoney)',
    subtitle: 'Validation instantanée par code USSD / push mobile',
    icon: Smartphone,
    instant: true,
  },
  {
    id: 'flooz',
    title: 'Flooz (Moov Money)',
    subtitle: 'Paiement mobile sécurisé avec reçu immédiat',
    icon: Smartphone,
    instant: true,
  },
  {
    id: 'carte',
    title: 'Carte bancaire',
    subtitle: 'Visa / Mastercard, passerelle chiffrée TLS',
    icon: CreditCard,
    instant: true,
  },
  {
    id: 'banque',
    title: 'Versement bancaire',
    subtitle: 'Génère une référence unique à présenter en agence',
    icon: Landmark,
    instant: false,
  },
];

export function PaymentModal({ open, onClose, title, reference, amount, onConfirm }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('tmoney');
  const [phone, setPhone] = useState('+228 90 12 34 56');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<PaymentTransaction | null>(null);

  if (!open) return null;

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      const tx = onConfirm(method);
      setReceipt(tx);
      setProcessing(false);
    }, 650);
  };

  const handleClose = () => {
    setReceipt(null);
    setProcessing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B2545]/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white border border-[#0B2545] w-full max-w-lg overflow-hidden">
        <div className="h-1 enp-accent-bar" />
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#DCE3EB] bg-[#F6F8FA]">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#008080]">Passerelle de paiement</p>
              <CdcRef code="TRV-05" />
            </div>
            <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#0B2545] mt-0.5">{title}</h3>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 text-[#52657A] hover:bg-[#DCE3EB]/60 hover:text-[#0B2545] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-[#F0FAF5] border border-[#A7F3D0] flex items-center justify-center mx-auto text-emerald-700">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-semibold tracking-[-0.015em] text-[#0B2545]">
                {receipt.status === 'en_attente' ? 'Référence de versement émise' : 'Paiement confirmé'}
              </h4>
              <p className="text-sm text-[#52657A]">
                {receipt.status === 'en_attente'
                  ? 'Présentez cette référence au guichet bancaire partenaire. L’agent comptable rapprochera votre versement.'
                  : 'Votre transaction a été enregistrée et votre reçu officiel numéroté est disponible.'}
              </p>
            </div>

            <div className="border border-[#DCE3EB] bg-[#F6F8FA] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#52657A]">Reçu n°</span>
                <span className="font-mono font-semibold text-[#0B2545]">{receipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52657A]">Réf. opérateur</span>
                <span className="font-mono text-[#0B2545]">{receipt.providerRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52657A]">Moyen</span>
                <span className="font-medium text-[#0B2545]">{PAYMENT_METHOD_LABEL[receipt.method]}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                <span className="font-semibold text-[#0B2545]">Montant</span>
                <span className="font-bold text-[#008080] tabular-nums">{formatFcfa(receipt.amount)}</span>
              </div>
            </div>

            <Button variant="primary" className="w-full" onClick={handleClose}>
              Fermer et mettre à jour mon dossier
            </Button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between p-4 bg-[#F5F7FA] border border-[#DDE3EA] border-t-[3px] border-t-[#0B2545]">
              <div>
                <p className="text-xs text-[#52657A]">Référence unique</p>
                <p className="font-mono text-sm font-semibold text-[#0B2545]">{reference}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#52657A]">À régler</p>
                <p className="text-xl font-extrabold text-[#0B2545] tabular-nums">{formatFcfa(amount)}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#0B2545]">Choisissez votre moyen de paiement</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {METHODS.map((m) => {
                  const Icon = m.icon;
                  const active = method === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMethod(m.id)}
                      className={`text-left p-3.5 border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0B2545] border-t-[3px] border-t-[#008080] bg-[#F5F7FA]'
                          : 'border-[#DCE3EB] bg-white hover:border-[#0B2545]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Icon className={`w-4 h-4 ${active ? 'text-[#008080]' : 'text-[#52657A]'}`} />
                        {m.instant && (
                          <span className="text-[9px] font-mono uppercase tracking-[0.06em] text-[#005252] bg-[#F0F8F8] border border-[#B6DCDB] px-1.5 py-0.5">
                            Instantané
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-[#0B2545]">{m.title}</p>
                      <p className="text-[11px] text-[#52657A] leading-snug mt-0.5">{m.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {(method === 'tmoney' || method === 'flooz') && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#0B2545]">Numéro de téléphone Mobile Money</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] text-sm font-mono focus:outline-none focus:border-[#008080]"
                  placeholder="+228 90 XX XX XX"
                />
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-[#52657A] bg-[#F5F7FA] px-3 py-2.5 border border-[#DDE3EA]">
              <Lock className="w-3.5 h-3.5 text-[#008080] shrink-0" />
              <span>Paiement de démonstration : aucun prélèvement réel n’est effectué.</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button variant="outline" onClick={handleClose}>
                Annuler
              </Button>
              <Button variant="teal" onClick={handlePay} disabled={processing}>
                <ShieldCheck className="w-4 h-4" />
                {processing ? 'Validation en cours…' : `Confirmer (${formatFcfa(amount)})`}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
