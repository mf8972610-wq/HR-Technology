import React from 'react';
import { X, Download, FileText } from 'lucide-react';

interface ReceiptImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
  voucherNo?: string;
  payee?: string;
}

export const ReceiptImageViewerModal: React.FC<ReceiptImageViewerModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  voucherNo = 'Voucher',
  payee,
}) => {
  if (!isOpen || !imageUrl) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `Receipt_${voucherNo.replace(/[^a-zA-Z0-9_-]/g, '_')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      id="receipt-image-viewer-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="receipt-image-viewer-content"
        className="bg-slate-900 border border-slate-700 text-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-slate-800/90 border-b border-slate-700 px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            <span className="font-bold text-xs text-slate-100">
              Receipt Photo: <span className="font-mono text-blue-300">{voucherNo}</span>
              {payee && <span className="text-slate-400 font-normal"> · {payee}</span>}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 text-xs flex items-center gap-1 transition-colors cursor-pointer"
              title="Download Receipt Image"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="text-[11px] hidden sm:inline">Save Image</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors cursor-pointer"
              title="Close"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-black flex items-center justify-center p-4 min-h-[300px] max-h-[70vh]">
          <img
            src={imageUrl}
            alt={`Physical Receipt for ${voucherNo}`}
            className="max-h-full max-w-full object-contain rounded"
          />
        </div>
      </div>
    </div>
  );
};
