import { isValidElement, useEffect } from 'react';

export { StatusBadge } from './StatusBadge';
export { StatCard } from './StatCard';
export { DataTable } from './DataTable';
export { FormInput, FormTextarea, FormSelect, FormCheckbox, FormSwitch, FileUpload } from './Form';
export { Modal } from './Modal';

export function LoadingSkeleton({ className = '', width = '100%', height = '16px', rounded = true }) {
  return (
    <div className={`animate-pulse rounded-md bg-muted ${rounded ? 'rounded-lg' : ''} ${className}`} style={{ width, height }} />
  );
}

export function SkeletonLine({ className = '', count = 3, lastWidth = '60%' }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count - 1 }).map((_, i) => (
        <LoadingSkeleton key={i} className={className} />
      ))}
      <LoadingSkeleton className={className} width={lastWidth} />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-white/60 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <LoadingSkeleton width="40%" height="12px" />
          <LoadingSkeleton width="70%" height="24px" />
        </div>
        <div className="h-10 w-10 rounded-lg bg-muted animate-pulse" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="rounded-xl border border-white/60 bg-white shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr>
            {[1, 2, 3, 4, 5, 6].map((_, i) => (
              <th key={i} className="h-10 px-4 text-left font-medium text-muted-foreground uppercase tracking-wider text-xs border-b border-white/30">
                <LoadingSkeleton width="60%" height="10px" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/30">
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <tr key={rowIdx} className="h-16 hover:bg-white/30 transition-colors">
              {[1, 2, 3, 4, 5, 6].map((_, colIdx) => (
                <td key={colIdx} className="px-4 py-3">
                  <LoadingSkeleton width={colIdx === 0 ? '8%' : colIdx === 1 ? '25%' : '18%'} height="12px" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PageSkeleton({ className = '' }) {
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex flex-col gap-4">
        <LoadingSkeleton className="h-6 w-3/4" />
        <LoadingSkeleton className="h-4 w-1/2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <TableSkeleton />
    </div>
  );
}

export function EmptyState({ title, description, icon: Icon, action, actionLabel }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center rounded-xl border border-dashed border-white/60 bg-white/30">
      {Icon && (
        <div className="mb-4 p-3 rounded-lg bg-white/50">
          {isValidElement(Icon) ? Icon : <Icon size={32} strokeWidth={2} />}
        </div>
      )}
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground max-w-md">{description}</p>
      {action && actionLabel && (
        <button className="mt-6 inline-flex items-center gap-2 rounded-md border border-white/60 bg-white px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors" onClick={action}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({ title, message, onRetry, retryLabel = 'Try Again' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center rounded-xl border border-dashed border-red-100 bg-red-50/30">
      <div className="mb-4 p-3 rounded-lg bg-red-100/30">
        <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground max-w-md">{message}</p>
      {onRetry && (
        <button className="mt-6 inline-flex items-center gap-2 rounded-md border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function ConfirmDialog({ isOpen, title, description, onConfirm, onCancel, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <button type="button" className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onCancel} aria-label="Close confirmation dialog" />
      <div className="relative w-full max-w-md p-6">
        <div className="bg-white rounded-xl border border-white/60 shadow-lg p-6">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          <div className="mt-8 flex flex-row-reverse gap-3">
            <button type="button" onClick={onCancel} className="flex items-center gap-2 rounded-md border border-white/60 bg-white px-4 py-2 text-sm font-medium text-foreground hover:bg-white/50 transition-colors">
              {cancelLabel}
            </button>
            <button type="button" onClick={onConfirm} className={`flex items-center gap-2 rounded-md bg-${danger ? 'red-600' : 'blue-600'} px-4 py-2 text-sm font-medium text-white hover:${danger ? 'bg-red-700' : 'bg-blue-700'} transition-colors`}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toast({ isOpen, type = 'success', title, description, onClose, autoHide = true }) {
  useEffect(() => {
    if (!isOpen || !autoHide) return undefined;
    const timeoutId = window.setTimeout(onClose, 4500);
    return () => window.clearTimeout(timeoutId);
  }, [autoHide, isOpen, onClose]);

  if (!isOpen) return null;
  const icons = {
    success: <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
    error: <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>,
    info: <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    warning: <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  };
  const typeMap = {
    success: { bg: 'bg-green-50', border: 'border-green-100', text: 'text-green-600' },
    error: { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600' },
    info: { bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600' },
    warning: { bg: 'bg-amber-50', border: 'border-amber-100', text: 'text-amber-600' },
  };
  const t = typeMap[type] || typeMap.success;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none">
      <div className="mx-auto flex w-full max-w-md flex-row items-center gap-4 rounded-xl border border-white/60 bg-white p-4 shadow-lg" style={{ pointerEvents: 'auto' }}>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${t.bg}`}>
          {icons[type] || icons.info}
        </div>
        <div className="flex flex-col gap-1">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        <button type="button" className="flex items-center gap-1 rounded-md p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors" onClick={onClose}>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
    </div>
  );
}
