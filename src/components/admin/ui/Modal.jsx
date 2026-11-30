export function Modal({ isOpen, title, onClose, children, className = '' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button type="button" className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-label="Close modal" />
      <div className={`relative m-4 max-h-[90vh] w-full max-w-2xl overflow-y-auto p-4 ${className}`}>
        <div className="rounded-xl border border-white/60 bg-white p-5 shadow-xl sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-foreground" id="modal-title">{title}</h3>
            <button type="button" onClick={onClose} className="rounded-md p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors" aria-label="Close modal">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
