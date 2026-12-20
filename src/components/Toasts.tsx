import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  const styles = {
    success: 'bg-white border border-[#DCE3EB] border-t-[3px] border-t-[#059669] text-[#0B2545]',
    info: 'bg-white border border-[#DCE3EB] border-t-[3px] border-t-[#008080] text-[#0B2545]',
    warning: 'bg-white border border-[#DCE3EB] border-t-[3px] border-t-[#B45309] text-[#0B2545]',
    danger: 'bg-white border border-[#DCE3EB] border-t-[3px] border-t-[#B91C1C] text-[#0B2545]',
  };
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
    info: <Info className="w-4 h-4 text-[#008080] shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
    danger: <XCircle className="w-4 h-4 text-rose-600 shrink-0" />,
  };

  return (
    <div className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-[360px] z-[60] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start gap-2.5 p-3.5 shadow-sm ${styles[t.tone]}`}
        >
          {icons[t.tone]}
          <p className="text-xs sm:text-sm leading-snug flex-1">{t.message}</p>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-[#94A3B8] hover:text-[#0B2545] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
