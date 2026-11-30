import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export default function PdfPreview({ src, title, className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [previewState, setPreviewState] = useState({ src: '', status: 'loading' });
  const status = previewState.src === src ? previewState.status : 'loading';

  useEffect(() => {
    let cancelled = false;
    let documentTask;
    let renderTask;

    const renderFirstPage = async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
        documentTask = pdfjs.getDocument({ url: src, disableRange: true, disableStream: true });
        const pdfDocument = await documentTask.promise;
        if (cancelled) return;
        const page = await pdfDocument.getPage(1);
        const container = containerRef.current;
        const canvas = canvasRef.current;

        if (!container || !canvas || cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(
          container.clientWidth / baseViewport.width,
          container.clientHeight / baseViewport.height,
        );
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: scale * pixelRatio });
        const context = canvas.getContext('2d');

        if (!context) {
          throw new Error('Canvas is unavailable for PDF preview');
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.style.width = `${Math.ceil(viewport.width / pixelRatio)}px`;
        canvas.style.height = `${Math.ceil(viewport.height / pixelRatio)}px`;

        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;

        if (!cancelled) {
          setPreviewState({ src, status: 'ready' });
        }
      } catch (error) {
        if (!cancelled) {
          console.error(`Failed to render certificate PDF preview: ${src}`, error);
          setPreviewState({ src, status: 'error' });
        }
      }
    };

    renderFirstPage();

    return () => {
      cancelled = true;
      renderTask?.cancel();
      documentTask?.destroy();
    };
  }, [src]);

  return (
    <div ref={containerRef} className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={title}
        className={status === 'ready' ? 'block' : 'invisible'}
      />
      {status === 'loading' && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 text-xs text-slate-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-cyan-primary" />
          Loading preview
        </div>
      )}
      {status === 'error' && (
        <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 px-2 text-center text-xs text-slate-500">
          <FileText size={24} className="text-cyan-primary" />
          PDF preview unavailable
        </div>
      )}
    </div>
  );
}
