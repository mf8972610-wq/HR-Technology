import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Printer,
  X,
  FileSpreadsheet,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileCheck2,
} from 'lucide-react';
import {
  SALARY_PRINT_PREVIEW_EVENT,
  SalaryPrintPreviewPayload,
  buildPrintableVoucherDocument,
  extractPrintableVoucherMarkup,
  printPreviewIframe,
} from '../utils/salaryPrintPreview';

export const SalaryPrintPreviewModal: React.FC = () => {
  const [previewState, setPreviewState] = useState<SalaryPrintPreviewPayload | null>(null);
  const [zoomPercent, setZoomPercent] = useState<number>(95);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const handleOpenPreview = (event: Event) => {
      const customEvent = event as CustomEvent<SalaryPrintPreviewPayload>;
      if (customEvent.detail) {
        setPreviewState(customEvent.detail);
        setZoomPercent(95);
      }
    };

    window.addEventListener(SALARY_PRINT_PREVIEW_EVENT, handleOpenPreview);
    return () => {
      window.removeEventListener(SALARY_PRINT_PREVIEW_EVENT, handleOpenPreview);
    };
  }, []);

  // Keyboard shortcuts while Print Preview Window is open (Esc to close, Ctrl/Cmd+P to print)
  useEffect(() => {
    if (!previewState) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewState(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        printPreviewIframe(iframeRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewState]);

  const handleToggleFooter = () => {
    if (!previewState) return;
    const nextShowFooter = !previewState.showLegalFooter;
    const refreshedMarkup =
      extractPrintableVoucherMarkup(nextShowFooter) ?? previewState.voucherHtml;
    setPreviewState({
      ...previewState,
      showLegalFooter: nextShowFooter,
      voucherHtml: refreshedMarkup,
    });
  };

  const srcDoc = useMemo(() => {
    if (!previewState) return '';
    return buildPrintableVoucherDocument(previewState);
  }, [previewState]);

  if (!previewState) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[160] flex flex-col bg-slate-950/90 backdrop-blur-md print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Salary Sheet Print Preview - ${previewState.month}`}
    >
      {/* Print Preview Window Top Chrome */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white truncate">
              Salary Sheet Print Preview — {previewState.month}
            </h2>
            <p className="text-[11px] text-slate-400 truncate">
              Displaying only <span className="font-mono text-slate-300">#printable-voucher</span> ·{' '}
              {previewState.paperSize} {previewState.orientation === 'landscape' ? 'Landscape' : 'Portrait'}
            </p>
          </div>
        </div>

        {/* Preview Formatting & Print Controls */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          {/* Paper Size Toggle */}
          <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 p-0.5">
            {(['A4', 'Letter'] as const).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setPreviewState({ ...previewState, paperSize: size })}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  previewState.paperSize === size
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {/* Orientation Toggle */}
          <div className="flex items-center bg-slate-800 rounded-lg border border-slate-700 p-0.5">
            {(['landscape', 'portrait'] as const).map((orient) => (
              <button
                key={orient}
                type="button"
                onClick={() => setPreviewState({ ...previewState, orientation: orient })}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  previewState.orientation === orient
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {orient}
              </button>
            ))}
          </div>

          {/* Footer Toggle */}
          <button
            type="button"
            onClick={handleToggleFooter}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              previewState.showLegalFooter
                ? 'bg-slate-800 border-amber-500/40 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle print footer visibility"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Footer: {previewState.showLegalFooter ? 'On' : 'Off'}</span>
          </button>

          {/* Zoom Controls */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-800 rounded-lg border border-slate-700 px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => setZoomPercent((z) => Math.max(65, z - 10))}
              className="p-1 text-slate-300 hover:text-white rounded cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-slate-200 w-10 text-center tabular-nums">
              {zoomPercent}%
            </span>
            <button
              type="button"
              onClick={() => setZoomPercent((z) => Math.min(130, z + 10))}
              className="p-1 text-slate-300 hover:text-white rounded cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomPercent(95)}
              className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
              title="Reset zoom"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Primary Print Action */}
          <button
            type="button"
            onClick={() => printPreviewIframe(iframeRef.current)}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow-md flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print Salary Sheet</span>
          </button>

          {/* Close Window */}
          <button
            type="button"
            onClick={() => setPreviewState(null)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            title="Close Print Preview (Esc)"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Isolated Print Preview Viewport */}
      <div className="flex-1 overflow-auto bg-slate-800/80 flex justify-center p-3 sm:p-5">
        <div
          className="w-full h-full flex justify-center origin-top transition-transform duration-150"
          style={{
            transform: `scale(${zoomPercent / 100})`,
            minHeight: `${Math.round(100 / (zoomPercent / 100))}%`,
          }}
        >
          <iframe
            ref={iframeRef}
            title={`Printable Salary Voucher Preview - ${previewState.month}`}
            srcDoc={srcDoc}
            className="w-full max-w-[1280px] h-full min-h-[820px] bg-slate-300 rounded-lg border border-slate-700 shadow-2xl"
          />
        </div>
      </div>
    </div>
  );
};
