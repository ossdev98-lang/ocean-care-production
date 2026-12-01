import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export function Modal({ isOpen, title, onClose, children, className = '' }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return createPortal(
    (
      <div
        className="admin-modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          type="button"
          className="fixed inset-0 h-full w-full border-0 bg-slate-950/50 backdrop-blur-sm"
          onClick={onClose}
          aria-label="Close modal"
        />
        <div
          className={`relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl ${className}`}
          tabIndex={0}
        >
          <div className="rounded-xl border border-white/60 bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground" id="modal-title">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close modal"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {children}
          </div>
        </div>
      </div>
    ),
    document.body
  );
}
