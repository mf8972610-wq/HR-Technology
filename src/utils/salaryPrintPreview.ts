export interface SalaryPrintPreviewOptions {
  month?: string;
  companyName?: string;
  paperSize?: 'A4' | 'Letter';
  orientation?: 'landscape' | 'portrait';
  showLegalFooter?: boolean;
}

export interface SalaryPrintPreviewPayload {
  month: string;
  companyName: string;
  paperSize: 'A4' | 'Letter';
  orientation: 'landscape' | 'portrait';
  showLegalFooter: boolean;
  voucherHtml: string;
}

export const SALARY_PRINT_PREVIEW_EVENT = 'open-salary-print-preview';
export const REQUEST_SALARY_SHEET_PREVIEW_EVENT = 'request-salary-sheet-print-preview';

/**
 * Extracts and sanitizes ONLY the #printable-voucher element from the current DOM
 * so that screen-only utility classes (such as `hidden` or `.print:hidden` buttons)
 * do not hide or clutter the voucher inside the print preview window.
 */
export function extractPrintableVoucherMarkup(showLegalFooter = true): string | null {
  const voucherEl = document.getElementById('printable-voucher');
  if (!voucherEl) {
    return null;
  }

  const clone = voucherEl.cloneNode(true) as HTMLElement;

  // Ensure the root #printable-voucher element is visible in both screen preview and print output
  clone.classList.remove('hidden', 'print:flex', 'print:block');
  clone.classList.add('flex', 'flex-col', 'items-center', 'w-full', 'bg-white', 'text-slate-900');

  // Remove any interactive controls marked as hidden in print (e.g., inline Payslip buttons)
  clone.querySelectorAll('.print\\:hidden').forEach((el) => el.remove());

  // Normalize print footer visibility according to user preference
  clone
    .querySelectorAll<HTMLElement>('[data-print-footer="true"], .print-only-footer-disclaimer')
    .forEach((footerEl) => {
      if (showLegalFooter) {
        footerEl.classList.remove('hidden');
        footerEl.style.display = 'block';
      } else {
        footerEl.classList.add('hidden');
        footerEl.style.display = 'none';
      }
    });

  return clone.outerHTML;
}

/**
 * Collects active stylesheet links and style blocks from the host document
 * so Tailwind CSS v4 utilities render identically inside the isolated preview window.
 */
function collectHostStyles(): string {
  const nodes = Array.from(document.head.querySelectorAll('link[rel="stylesheet"], style'));
  return nodes
    .filter((node) => {
      if (node.tagName.toLowerCase() === 'style') {
        const injectedBy = node.getAttribute('data-injected-by');
        if (injectedBy === 'SalarySheetView') {
          return false;
        }
      }
      return true;
    })
    .map((node) => {
      if (node.tagName.toLowerCase() === 'link') {
        const link = node as HTMLLinkElement;
        const href = link.href;
        return `<link rel="stylesheet" href="${href}" />`;
      }
      return `<style>${node.innerHTML}</style>`;
    })
    .join('\n');
}

/**
 * Builds a complete, standalone HTML document containing ONLY #printable-voucher
 * with dedicated print and preview typography, borders, tabular numerals, and page geometry.
 */
export function buildPrintableVoucherDocument(payload: SalaryPrintPreviewPayload): string {
  const { month, companyName, paperSize, orientation, showLegalFooter, voucherHtml } = payload;
  const hostStyles = collectHostStyles();

  const pageSizeCss = `${paperSize} ${orientation}`;
  const pageMarginCss =
    paperSize === 'Letter'
      ? showLegalFooter
        ? '5mm 5mm 15mm 5mm'
        : '6mm'
      : showLegalFooter
        ? '6mm 6mm 16mm 6mm'
        : '7mm';

  // Realistic sheet preview dimensions on screen
  const previewSheetWidth =
    orientation === 'landscape'
      ? paperSize === 'Letter'
        ? '1056px'
        : '1122px'
      : paperSize === 'Letter'
        ? '816px'
        : '794px';

  const previewSheetMinHeight =
    orientation === 'landscape'
      ? paperSize === 'Letter'
        ? '760px'
        : '740px'
      : paperSize === 'Letter'
        ? '1000px'
        : '1060px';

  const cellFontSize =
    orientation === 'portrait'
      ? paperSize === 'Letter'
        ? '6.8px'
        : '6.4px'
      : paperSize === 'Letter'
        ? '7.5px'
        : '8.5px';

  const cellPadding =
    orientation === 'portrait'
      ? '2px 2.5px'
      : paperSize === 'Letter'
        ? '2.5px 3.5px'
        : '3.5px 5px';

  const safeTitle = `${companyName || 'Company'} - Salary Sheet (${month || 'Current Month'})`
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    ${hostStyles}
    <style>
      @page {
        size: ${pageSizeCss};
        margin: ${pageMarginCss};
      }

      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      html, body {
        margin: 0 !important;
        padding: 0 !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-variant-numeric: tabular-nums;
        color: #0f172a !important;
      }

      /* Screen appearance inside Print Preview Window */
      @media screen {
        html, body {
          background-color: #cbd5e1 !important;
          min-height: 100vh;
        }
        body {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: 24px 16px 40px 16px !important;
        }
        #printable-voucher {
          display: flex !important;
          visibility: visible !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: flex-start !important;
          width: ${previewSheetWidth} !important;
          max-width: ${previewSheetWidth} !important;
          min-width: ${previewSheetWidth} !important;
          min-height: ${previewSheetMinHeight} !important;
          margin: 0 auto !important;
          padding: 24px 28px !important;
          background: #ffffff !important;
          color: #0f172a !important;
          border: 1px solid #94a3b8 !important;
          border-radius: 2px !important;
          box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25) !important;
        }
      }

      /* Ensure ONLY #printable-voucher is ever displayed or printed */
      body > *:not(#printable-voucher) {
        display: none !important;
        visibility: hidden !important;
      }

      #printable-voucher > * {
        width: 100% !important;
        max-width: 100% !important;
        align-self: center !important;
      }

      #printable-voucher .overflow-x-auto {
        overflow: visible !important;
        width: 100% !important;
      }

      #printable-voucher table {
        width: 100% !important;
        max-width: 100% !important;
        border-collapse: collapse !important;
        border: 1.5px solid #1e293b !important;
        table-layout: auto !important;
        font-variant-numeric: tabular-nums !important;
      }

      #printable-voucher th,
      #printable-voucher td {
        border: 1px solid #475569 !important;
        padding: ${cellPadding} !important;
        font-size: ${cellFontSize} !important;
        line-height: 1.25 !important;
        font-variant-numeric: tabular-nums !important;
      }

      #printable-voucher thead {
        display: table-header-group !important;
      }

      #printable-voucher thead tr,
      #printable-voucher thead th {
        background-color: #e2e8f0 !important;
        color: #0f172a !important;
        font-weight: 700 !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      #printable-voucher tbody tr {
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      #printable-voucher tfoot {
        display: table-footer-group !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      #printable-voucher tfoot tr,
      #printable-voucher tfoot td {
        background-color: #e2e8f0 !important;
        color: #0f172a !important;
        font-weight: 800 !important;
      }

      #printable-voucher [data-signatures-footer="true"],
      #printable-voucher .signature-section {
        display: grid !important;
        grid-template-columns: repeat(4, 1fr) !important;
        gap: 16px !important;
        text-align: center !important;
        margin-top: 22px !important;
        padding-top: 12px !important;
        border-top: 1.5px solid #475569 !important;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      #printable-voucher [data-print-footer="true"],
      #printable-voucher .print-only-footer-disclaimer {
        display: ${showLegalFooter ? 'block' : 'none'} !important;
        visibility: ${showLegalFooter ? 'visible' : 'hidden'} !important;
        margin-top: auto !important;
        padding-top: 10px !important;
      }

      /* Physical Print Rules */
      @media print {
        html, body {
          background: #ffffff !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          height: auto !important;
          overflow: visible !important;
        }

        body * {
          visibility: hidden !important;
        }

        #printable-voucher,
        #printable-voucher * {
          visibility: visible !important;
        }

        #printable-voucher {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: flex-start !important;
          position: relative !important;
          top: 0 !important;
          left: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          min-width: 100% !important;
          min-height: 0 !important;
          margin: 0 auto !important;
          padding: ${showLegalFooter ? '2mm 2mm 14mm 2mm' : '2mm'} !important;
          border: none !important;
          box-shadow: none !important;
          background: #ffffff !important;
          overflow: visible !important;
        }

        #printable-voucher [data-print-footer="true"],
        #printable-voucher .print-only-footer-disclaimer {
          display: ${showLegalFooter ? 'block' : 'none'} !important;
          visibility: ${showLegalFooter ? 'visible' : 'hidden'} !important;
          position: fixed !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          width: 100% !important;
          background: #ffffff !important;
          border-top: 1.5px solid #334155 !important;
          padding: 2mm 4mm 1mm 4mm !important;
        }
      }
    </style>
  </head>
  <body>
    ${voucherHtml}
  </body>
</html>`;
}

/**
 * Triggers a dedicated Print Preview Window for the current month's salary sheet,
 * ensuring that ONLY the #printable-voucher element is displayed and styled for printing.
 *
 * Uses an in-app isolated iframe preview window (sandbox-safe, avoiding blocked window.open popups).
 */
export function triggerSalarySheetPrintPreview(options: SalaryPrintPreviewOptions = {}): boolean {
  const paperSize = options.paperSize ?? 'A4';
  const orientation = options.orientation ?? 'landscape';
  const showLegalFooter = options.showLegalFooter ?? true;
  const month = options.month ?? 'Current Month';
  const companyName = options.companyName ?? '';

  const voucherHtml = extractPrintableVoucherMarkup(showLegalFooter);

  if (!voucherHtml) {
    // Request host shell to mount the current month's salary sheet #printable-voucher and retry
    window.dispatchEvent(
      new CustomEvent<SalaryPrintPreviewOptions>(REQUEST_SALARY_SHEET_PREVIEW_EVENT, {
        detail: { month, companyName, paperSize, orientation, showLegalFooter },
      })
    );
    return false;
  }

  const payload: SalaryPrintPreviewPayload = {
    month,
    companyName,
    paperSize,
    orientation,
    showLegalFooter,
    voucherHtml,
  };

  window.dispatchEvent(
    new CustomEvent<SalaryPrintPreviewPayload>(SALARY_PRINT_PREVIEW_EVENT, {
      detail: payload,
    })
  );

  return true;
}

/**
 * Sends ONLY the isolated #printable-voucher preview document to the browser print dialog.
 */
export function printPreviewIframe(iframe: HTMLIFrameElement | null): void {
  if (iframe && iframe.contentWindow) {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    return;
  }
  window.print();
}
