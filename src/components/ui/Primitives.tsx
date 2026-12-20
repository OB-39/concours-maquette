import React from 'react';
import { useApp } from '../../context/AppContext';

export type BadgeTone = 'neutral' | 'teal' | 'success' | 'warning' | 'danger' | 'info' | 'navy';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F1F5F9] text-[#334155]',
  teal: 'bg-[#E9F5F5] text-[#005252]',
  success: 'bg-[#EBF7F0] text-[#065F46]',
  warning: 'bg-[#FDF4E2] text-[#92400E]',
  danger: 'bg-[#FCEAEA] text-[#991B1B]',
  info: 'bg-[#EAF1FA] text-[#0B2545]',
  navy: 'bg-[#EDF2F7] text-[#0B2545]',
};

/** Clean flat rectilinear status tag without vertical accent bar */
export function Badge({
  children,
  tone = 'neutral',
  className = '',
  dot = false,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
  dot?: boolean;
}) {
  const dotColors: Record<BadgeTone, string> = {
    neutral: 'bg-[#64748B]',
    teal: 'bg-[#008080]',
    success: 'bg-[#059669]',
    warning: 'bg-[#B45309]',
    danger: 'bg-[#B91C1C]',
    info: 'bg-[#1D4ED8]',
    navy: 'bg-[#0B2545]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold tracking-[0.01em] whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 shrink-0 ${dotColors[tone]}`} />}
      {children}
    </span>
  );
}

/** Optional technical CdC requirement reference, hidden by default for clean presentations */
export function CdcRef({ code, className = '' }: { code: string; className?: string }) {
  const { state } = useApp();
  if (!state.showCdcRefs) return null;
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium bg-[#F3F6FA] text-[#355070] border border-[#DDE3EA] tracking-[0.02em] whitespace-nowrap ${className}`}
      title={`Exigence du cahier des charges v02 : ${code}`}
    >
      {code}
    </span>
  );
}

/** Crisp rectilinear institutional button, natural sentence/title weight like ETH Zürich / EPFL */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'teal' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-[#0B2545] text-white hover:bg-[#071A32] border border-[#0B2545]',
    teal: 'bg-[#008080] text-white hover:bg-[#006666] border border-[#008080]',
    outline: 'bg-white text-[#0B2545] border border-[#0B2545] hover:bg-[#F3F6FA]',
    ghost: 'bg-transparent text-[#334155] hover:bg-[#F5F7FA] hover:text-[#0B2545] border border-transparent',
    danger: 'bg-[#FCF1F1] text-[#991B1B] border border-[#F5C6C6] hover:bg-[#F9E1E1]',
  };
  const sizes = {
    sm: 'px-3.5 py-2 text-xs gap-1.5',
    md: 'px-4.5 py-2.5 text-[13px] gap-2',
    lg: 'px-6 py-3.5 text-sm gap-2.5',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  cdc,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  cdc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#0B2545]">
      <div className="space-y-1.5">
        {(eyebrow || cdc) && (
          <div className="flex items-center gap-2.5 flex-wrap">
            {eyebrow && (
              <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#008080]">
                {eyebrow}
              </span>
            )}
            {cdc && <CdcRef code={cdc} />}
          </div>
        )}
        <h2 className="text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-[#0B2545] leading-tight">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-[#506176] max-w-2xl leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = 'navy',
  cdc,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'navy' | 'teal' | 'warning' | 'success';
  cdc?: string;
}) {
  const topBar = {
    navy: 'border-t-2 border-t-[#0B2545]',
    teal: 'border-t-2 border-t-[#008080]',
    warning: 'border-t-2 border-t-[#B45309]',
    success: 'border-t-2 border-t-[#059669]',
  };
  const iconColor = {
    navy: 'text-[#0B2545]',
    teal: 'text-[#008080]',
    warning: 'text-[#B45309]',
    success: 'text-[#059669]',
  };
  return (
    <div className={`bg-white border border-[#DDE3EA] ${topBar[accent]} p-5 flex items-start justify-between gap-3`}>
      <div className="min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-xs font-medium text-[#506176]">{label}</p>
          {cdc && <CdcRef code={cdc} />}
        </div>
        <p className="text-2xl font-bold tracking-[-0.02em] text-[#0B2545] tabular-nums leading-none">
          {value}
        </p>
        {sub && <p className="text-xs text-[#64748B] pt-0.5">{sub}</p>}
      </div>
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor[accent]}`} />
    </div>
  );
}
