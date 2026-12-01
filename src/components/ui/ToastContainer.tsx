import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

export function ToastContainer() {
  const toasts = useUiStore((s) => s.toasts);
  const removeToast = useUiStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const style =
          toast.variant === 'success'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
            : toast.variant === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-950'
              : 'border-sand-border bg-cream-surface text-ink';

        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error'
              ? AlertCircle
              : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${style}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded p-0.5 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
