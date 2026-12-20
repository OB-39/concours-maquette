import type { ApplicationStatus, PaymentMethod, PaymentStatus } from '../types';

export function formatFcfa(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(Math.round(amount))} FCFA`;
}

export function formatDateFr(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeFr(iso?: string): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; tone: 'neutral' | 'teal' | 'success' | 'warning' | 'danger' | 'info' }
> = {
  brouillon: { label: 'Brouillon', tone: 'neutral' },
  soumise: { label: 'Soumise', tone: 'info' },
  en_controle: { label: 'En contrôle', tone: 'info' },
  piece_manquante: { label: 'Pièce manquante', tone: 'danger' },
  recevable: { label: 'Recevable', tone: 'teal' },
  preselectionne: { label: 'Présélectionné', tone: 'teal' },
  admis: { label: 'Admis', tone: 'success' },
  liste_attente: { label: 'Liste d’attente', tone: 'warning' },
  refuse: { label: 'Non retenu', tone: 'danger' },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; tone: 'neutral' | 'teal' | 'success' | 'warning' | 'danger' | 'info' }
> = {
  non_paye: { label: 'Non payé', tone: 'danger' },
  en_attente: { label: 'En attente', tone: 'warning' },
  paye: { label: 'Payé', tone: 'teal' },
  rapproche: { label: 'Rapproché', tone: 'success' },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  tmoney: 'Mixx by Yas (TMoney)',
  flooz: 'Flooz (Moov Money)',
  carte: 'Carte bancaire (Visa/MC)',
  banque: 'Versement bancaire',
};

export function generateReceiptNumber(): string {
  return `REC-2026-${Math.floor(1100 + Math.random() * 8800)}`;
}

export function generateProviderRef(method: PaymentMethod): string {
  const prefixes: Record<PaymentMethod, string> = {
    tmoney: 'TM',
    flooz: 'FLZ',
    carte: 'VIS',
    banque: 'UTB-2026',
  };
  return `${prefixes[method]}-${Math.floor(10000000 + Math.random() * 89999999)}`;
}

export function generateCsvDownload(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(';'), ...rows.map((r) => r.map(escape).join(';'))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
