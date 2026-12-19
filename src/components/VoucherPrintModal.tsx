import React, { useState, useEffect } from 'react';
import { X, Printer, CheckCircle, FileDown, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { ExpenseVoucher } from '../types';
import { exportSingleVoucherToPdf, exportBatchVouchersToPdf, numberToWords } from '../utils/pdfExport';

interface VoucherPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  voucher: ExpenseVoucher | null;
  vouchers?: ExpenseVoucher[] | null;
  companyName: string;
  companyLogo?: string;
}

export const VoucherPrintModal: React.FC<VoucherPrintModalProps> = ({
  isOpen,
  onClose,
  voucher,
  vouchers,
  companyName,
  companyLogo,
}) => {
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [showRemarks, setShowRemarks] = useState(true);
  const [showApprovedBy, setShowApprovedBy] = useState(true);

  // Keyboard shortcut listener while modal is open: Escape to close, Ctrl+P to trigger window.print()
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const key = e.key ? e.key.toLowerCase() : '';
      if (isCtrlOrCmd && (key === 'p' || e.code === 'KeyP')) {
        e.preventDefault();
        window.print();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Resolve voucher list (either array of vouchers or single voucher)
  const voucherList = vouchers && vouchers.length > 0 ? vouchers : voucher ? [voucher] : [];
  if (voucherList.length === 0) return null;

  const isBatchMode = voucherList.length > 1;
  const currentVoucher = voucherList[Math.min(activePageIndex, voucherList.length - 1)] || voucherList[0];
  const totalBatchAmount = voucherList.reduce((sum, v) => sum + v.amount, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportPdf = () => {
    const config = { showRemarks, showApprovedBy, showReferenceNo: true };
    if (isBatchMode) {
      exportBatchVouchersToPdf(voucherList, companyName, companyLogo, config);
    } else if (currentVoucher) {
      exportSingleVoucherToPdf(currentVoucher, companyName, companyLogo, config);
    }
  };

  const renderVoucherPaper = (item: ExpenseVoucher, idx?: number) => (
    <div
      key={item.id}
      className={`p-8 bg-white text-slate-900 font-sans ${
        isBatchMode ? 'print:break-after-page mb-6 print:mb-0 border-b border-slate-200 print:border-none' : ''
      }`}
    >
      {/* Company Title */}
      <div className="pb-4 border-b-2 border-slate-900 text-center">
        {companyLogo ? (
          <div className="flex items-center justify-center gap-4 mb-2">
            <img
              src={companyLogo}
              alt="Company Logo"
              className="h-14 max-w-[130px] object-contain shrink-0"
            />
            <div className="text-left">
              <h1 className="text-xl font-bold uppercase tracking-wider text-slate-900 leading-tight">
                {companyName || 'Technology @ HR'}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Corporate Office & Factory Operations • Integrated Enterprise Solutions
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-xl font-bold uppercase tracking-wider text-slate-900">
              {companyName || 'Technology @ HR'}
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Corporate Office & Factory Operations • Integrated Enterprise Solutions
            </p>
          </div>
        )}
        <div className="inline-block mt-2 px-4 py-1 bg-slate-100 border border-slate-400 rounded text-xs font-bold uppercase tracking-widest text-slate-900">
          DEBIT / EXPENSE VOUCHER {isBatchMode && idx !== undefined ? `(#${idx + 1})` : ''}
        </div>
      </div>

      {/* Meta Info: Voucher No & Date */}
      <div className="grid grid-cols-2 gap-4 my-4 text-xs">
        <div className="space-y-1">
          <div className="flex">
            <span className="w-28 text-slate-500 font-medium">Voucher No:</span>
            <span className="font-mono font-bold text-slate-900">{item.voucherNo}</span>
          </div>
          <div className="flex">
            <span className="w-28 text-slate-500 font-medium">Database:</span>
            <span className="font-medium text-blue-800">{item.databaseName || companyName}</span>
          </div>
          <div className="flex">
            <span className="w-28 text-slate-500 font-medium">Payment Mode:</span>
            <span className="font-semibold text-slate-800">{item.paymentMode}</span>
          </div>
        </div>
        <div className="space-y-1 text-right">
          <div className="flex justify-end">
            <span className="text-slate-500 font-medium mr-2">Date:</span>
            <span className="font-mono font-bold text-slate-900">{item.date}</span>
          </div>
          {item.referenceNo && (
            <div className="flex justify-end">
              <span className="text-slate-500 font-medium mr-2">Ref / Inv No:</span>
              <span className="font-mono text-slate-800">{item.referenceNo}</span>
            </div>
          )}
          <div className="flex justify-end">
            <span className="text-slate-500 font-medium mr-2">Status:</span>
            <span className="text-emerald-700 font-bold uppercase text-[11px]">Approved</span>
          </div>
        </div>
      </div>

      {/* Details Table */}
      <div className="border border-slate-300 rounded overflow-hidden mb-4">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-100 border-b border-slate-300 font-semibold text-slate-700">
            <tr>
              <th className="p-2 border-r border-slate-300 w-12 text-center">SL</th>
              <th className="p-2 border-r border-slate-300">Account Head & Narration</th>
              <th className="p-2 border-r border-slate-300 w-36">Payee / Paid To</th>
              <th className="p-2 text-right w-32">Amount (৳)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="p-3 border-r border-slate-300 text-center font-mono text-slate-500">
                01
              </td>
              <td className="p-3 border-r border-slate-300">
                <div className="font-bold text-sm text-slate-900">{item.accountHead}</div>
                {showRemarks && (
                  <div className="text-[11px] text-slate-600 mt-1">{item.remarks || 'No remarks entered.'}</div>
                )}
                <div className="text-[10px] text-slate-400 mt-1">Classification: {item.category}</div>
              </td>
              <td className="p-3 border-r border-slate-300 font-medium text-slate-800">
                {item.paidTo}
              </td>
              <td className="p-3 text-right font-mono font-bold text-sm text-slate-900">
                ৳ {item.amount.toLocaleString('en-US')}.00
              </td>
            </tr>
            {/* Total Row */}
            <tr className="bg-slate-50 font-bold">
              <td colSpan={3} className="p-2.5 text-right border-r border-slate-300 text-slate-700">
                Total Debit Amount:
              </td>
              <td className="p-2.5 text-right font-mono text-base text-slate-900">
                ৳ {item.amount.toLocaleString('en-US')}.00
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* In Words */}
      <div className="bg-slate-100 p-2.5 rounded border border-slate-300 text-xs mb-8">
        <span className="font-semibold text-slate-600">In Words: </span>
        <span className="font-bold text-slate-900 italic">
          {numberToWords(item.amount)}
        </span>
      </div>

      {/* Authorization Signatures */}
      <div className={`grid ${showApprovedBy ? 'grid-cols-4' : 'grid-cols-3'} gap-4 pt-12 border-t border-slate-200 text-center text-[11px]`}>
        <div>
          <div className="border-t border-slate-400 pt-1 font-medium text-slate-700">
            Prepared By
          </div>
          <div className="text-[10px] text-slate-400">Accounts Assistant</div>
        </div>
        <div>
          <div className="border-t border-slate-400 pt-1 font-medium text-slate-700">
            Checked By
          </div>
          <div className="text-[10px] text-slate-400">Sr. Accountant</div>
        </div>
        {showApprovedBy && (
          <div>
            <div className="border-t border-slate-400 pt-1 font-medium text-slate-700">
              Approved By
            </div>
            <div className="text-[10px] text-slate-400">{item.approvedBy}</div>
          </div>
        )}
        <div>
          <div className="border-t border-slate-400 pt-1 font-medium text-slate-700">
            Received By
          </div>
          <div className="text-[10px] text-slate-400">Payee Signature</div>
        </div>
      </div>

      {/* Attached Physical Receipt Photo */}
      {item.receiptImage && (
        <div className="mt-8 pt-4 border-t border-dashed border-slate-300 print:break-inside-avoid">
          <div className="text-[11px] font-bold text-slate-700 mb-2">
            Attached Physical Receipt / Cash Memo Photo (ক্যাশ মেমো / রসিদ কপি):
          </div>
          <div className="max-w-xs border border-slate-300 rounded p-1 bg-white">
            <img
              src={item.receiptImage}
              alt={`Physical receipt for ${item.voucherNo}`}
              className="max-h-48 w-auto object-contain mx-auto rounded"
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 select-none overflow-y-auto">
      <div className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-3xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150 max-h-[95vh] flex flex-col">
        {/* Top Window Bar */}
        <div className="bg-slate-850 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-700 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-blue-400" />
            <div>
              <span className="font-semibold text-sm">
                {isBatchMode ? `Batch Voucher Print Preview (${voucherList.length} Items)` : 'Voucher Print Preview (প্রিন্ট কপি)'}
              </span>
              {isBatchMode && (
                <span className="ml-2 text-xs font-mono text-emerald-400 font-bold">
                  Total: ৳ {totalBatchAmount.toLocaleString('en-US')}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="print-modal-export-pdf-btn"
              onClick={handleExportPdf}
              className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-600 cursor-pointer"
              title={isBatchMode ? "Download multi-page PDF for all selected vouchers" : "Download print-ready PDF for this voucher"}
            >
              <FileDown className="w-3.5 h-3.5 text-rose-400" />
              <span>{isBatchMode ? `Export All (${voucherList.length}) PDF` : 'Export PDF'}</span>
            </button>
            <button
              id="print-modal-print-btn"
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Print Voucher (Ctrl+P)"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isBatchMode ? `Print All (${voucherList.length}) (Ctrl+P)` : 'Print Now (Ctrl+P)'}</span>
            </button>
            <button
              id="print-modal-close-btn"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Print Settings Toolbar */}
        <div className="bg-slate-50 border-b border-slate-300 px-4 py-2 flex flex-wrap items-center gap-6 text-xs print:hidden shrink-0">
          <span className="font-semibold text-slate-700">Print Options:</span>
          <label className="flex items-center gap-1.5 cursor-pointer hover:text-blue-700 transition-colors">
            <input
              type="checkbox"
              checked={showRemarks}
              onChange={(e) => setShowRemarks(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer w-3.5 h-3.5"
            />
            <span className="font-medium text-slate-700">Show Remarks</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer hover:text-blue-700 transition-colors">
            <input
              type="checkbox"
              checked={showApprovedBy}
              onChange={(e) => setShowApprovedBy(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer w-3.5 h-3.5"
            />
            <span className="font-medium text-slate-700">Show 'Approved By'</span>
          </label>
        </div>

        {/* Batch Navigation Toolbar (Only in Batch Mode on Screen) */}
        {isBatchMode && (
          <div className="bg-slate-100 border-b border-slate-300 px-4 py-2 flex items-center justify-between text-xs print:hidden shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-700">
                Viewing Voucher <strong className="text-slate-900">{activePageIndex + 1}</strong> of{' '}
                <strong className="text-slate-900">{voucherList.length}</strong>
              </span>
              <span className="text-slate-300">|</span>
              <span className="font-mono text-blue-700 font-bold">
                {currentVoucher.voucherNo} — ৳ {currentVoucher.amount.toLocaleString('en-US')}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setActivePageIndex((prev) => Math.max(0, prev - 1))}
                disabled={activePageIndex === 0}
                className="px-2 py-1 bg-white border border-slate-300 rounded font-medium disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>Previous</span>
              </button>

              {/* Quick Jump Buttons if <= 6 */}
              {voucherList.length <= 8 && (
                <div className="flex items-center gap-1 mx-1">
                  {voucherList.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActivePageIndex(idx)}
                      className={`w-6 h-6 rounded text-xs font-mono font-bold transition-colors cursor-pointer ${
                        activePageIndex === idx
                          ? 'bg-blue-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={() => setActivePageIndex((prev) => Math.min(voucherList.length - 1, prev + 1))}
                disabled={activePageIndex === voucherList.length - 1}
                className="px-2 py-1 bg-white border border-slate-300 rounded font-medium disabled:opacity-40 hover:bg-slate-50 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Printable Section */}
        <div className="flex-1 overflow-y-auto bg-slate-50 print:bg-white" id="printable-voucher-container">
          {/* On screen, display the selected voucher in batch mode; In print mode, render ALL vouchers */}
          <div className="print:hidden">
            {renderVoucherPaper(currentVoucher, activePageIndex)}
          </div>
          <div className="hidden print:block">
            {voucherList.map((item, idx) => renderVoucherPaper(item, idx))}
          </div>
        </div>

        {/* Footer print action */}
        <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between border-t border-slate-200 print:hidden shrink-0">
          <div className="text-xs text-slate-500">
            {isBatchMode ? (
              <span>
                Ready to print <strong className="text-slate-800">{voucherList.length}</strong> vouchers. Use <strong>Print All</strong> or <strong>Export All PDF</strong>.
              </span>
            ) : (
              <span>Ready for official office filing or vendor payment acknowledgment.</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-200 text-xs font-medium cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Print Voucher (Ctrl+P)"
            >
              <Printer className="w-4 h-4" />
              <span>{isBatchMode ? `Print All (${voucherList.length}) (Ctrl+P)` : 'Print Voucher (Ctrl+P)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
