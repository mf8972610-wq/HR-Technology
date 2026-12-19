import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Save,
  FileText,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Hash,
  Camera,
  Eye,
  Trash2,
  Upload
} from 'lucide-react';
import { ExpenseVoucher, AccountHeadItem, PaymentMode } from '../types';
import {
  getNextSequentialVoucherNo,
  isVoucherNoDuplicate,
  VoucherSequenceInfo
} from '../utils/voucherSequence';
import {
  VoucherDraft,
  saveVoucherDraft,
  loadVoucherDraft,
  clearVoucherDraft,
  hasMeaningfulDraftData,
  formatDraftTime
} from '../utils/draftStorage';
import { ReceiptCameraModal } from './ReceiptCameraModal';
import { ReceiptImageViewerModal } from './ReceiptImageViewerModal';

interface VoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (voucher: ExpenseVoucher) => void;
  editingVoucher: ExpenseVoucher | null;
  accountHeads: AccountHeadItem[];
  activeDatabaseName: string;
  existingVouchers?: ExpenseVoucher[];
}

export const VoucherModal: React.FC<VoucherModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingVoucher,
  accountHeads,
  activeDatabaseName,
  existingVouchers = [],
}) => {
  // Compute sequence suggestions based on active database
  const sequenceInfo = useMemo<VoucherSequenceInfo>(() => {
    return getNextSequentialVoucherNo(existingVouchers, activeDatabaseName);
  }, [existingVouchers, activeDatabaseName]);

  const [formData, setFormData] = useState<Partial<ExpenseVoucher>>({
    voucherNo: '',
    date: new Date().toISOString().split('T')[0],
    accountHead: accountHeads[0]?.name || 'Electric Bill',
    category: accountHeads[0]?.category || 'Utilities & IT',
    paidTo: '',
    paymentMode: 'Cash',
    amount: 0,
    remarks: '',
    referenceNo: '',
    approvedBy: 'Managing Director',
    status: 'Approved',
    receiptImage: undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Receipt Camera & Viewer states
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isPreviewImageOpen, setIsPreviewImageOpen] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReceiptCaptured = (imageDataUrl: string) => {
    setFormData((prev) => ({
      ...prev,
      receiptImage: imageDataUrl,
    }));
  };

  const handleRemoveReceipt = () => {
    setFormData((prev) => ({
      ...prev,
      receiptImage: undefined,
    }));
  };

  // Draft recovery and auto-save states
  const [recoveredDraft, setRecoveredDraft] = useState<VoucherDraft | null>(null);
  const [isDraftBannerDismissed, setIsDraftBannerDismissed] = useState<boolean>(false);
  const [lastAutoSavedTime, setLastAutoSavedTime] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState<boolean>(false);

  useEffect(() => {
    if (editingVoucher) {
      setFormData(editingVoucher);
    } else {
      // Auto-suggest next sequential voucher number based on highest in active database
      setFormData({
        voucherNo: sequenceInfo.suggestedVoucherNo,
        date: new Date().toISOString().split('T')[0],
        accountHead: 'Labour wages',
        category: 'Factory & Production',
        paidTo: '',
        paymentMode: 'Cash',
        amount: 0,
        remarks: '',
        referenceNo: '',
        approvedBy: 'Managing Director',
        status: 'Approved',
        receiptImage: undefined,
      });
    }
    setErrors({});
  }, [editingVoucher, isOpen, accountHeads, sequenceInfo.suggestedVoucherNo]);

  // Check for saved draft in localStorage whenever modal opens
  useEffect(() => {
    if (!isOpen) {
      setRecoveredDraft(null);
      setIsDraftBannerDismissed(false);
      return;
    }

    const draft = loadVoucherDraft(activeDatabaseName, Boolean(editingVoucher), editingVoucher?.id);
    if (draft && hasMeaningfulDraftData(draft.formData, sequenceInfo.suggestedVoucherNo)) {
      setRecoveredDraft(draft);
      setIsDraftBannerDismissed(false);
    } else {
      setRecoveredDraft(null);
    }
  }, [isOpen, activeDatabaseName, editingVoucher, sequenceInfo.suggestedVoucherNo]);

  // Auto-save draft progress to localStorage as user edits
  useEffect(() => {
    if (!isOpen) return;

    if (!hasMeaningfulDraftData(formData, sequenceInfo.suggestedVoucherNo)) {
      return;
    }

    setIsAutoSaving(true);
    const timer = setTimeout(() => {
      saveVoucherDraft(activeDatabaseName, Boolean(editingVoucher), editingVoucher?.id, formData);
      setIsAutoSaving(false);
      const now = new Date();
      setLastAutoSavedTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 450);

    return () => clearTimeout(timer);
  }, [formData, isOpen, activeDatabaseName, editingVoucher, sequenceInfo.suggestedVoucherNo]);

  // Keyboard shortcut listener: Escape key closes modal safely
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Track if current voucher number is an override vs suggested sequence
  const currentVoucherNo = formData.voucherNo?.trim() || '';
  const isOverridden = !editingVoucher && currentVoucherNo !== sequenceInfo.suggestedVoucherNo;

  // Collision / duplicate check within active database
  const duplicateCheck = useMemo(() => {
    if (!currentVoucherNo) return { isDuplicate: false };
    return isVoucherNoDuplicate(
      currentVoucherNo,
      existingVouchers,
      activeDatabaseName,
      editingVoucher?.id
    );
  }, [currentVoucherNo, existingVouchers, activeDatabaseName, editingVoucher]);

  const handleRestoreDraft = () => {
    if (!recoveredDraft) return;
    setFormData((prev) => ({
      ...prev,
      ...recoveredDraft.formData,
    }));
    setIsDraftBannerDismissed(true);
    setLastAutoSavedTime(formatDraftTime(recoveredDraft.updatedAt));
  };

  const handleDiscardDraft = () => {
    clearVoucherDraft(activeDatabaseName, Boolean(editingVoucher), editingVoucher?.id);
    setRecoveredDraft(null);
    setIsDraftBannerDismissed(true);
    setLastAutoSavedTime(null);
  };

  if (!isOpen) return null;

  const handleAccountHeadChange = (headName: string) => {
    const matched = accountHeads.find((h) => h.name === headName);
    setFormData((prev) => ({
      ...prev,
      accountHead: headName,
      category: matched ? matched.category : 'Administrative',
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.voucherNo?.trim()) newErrors.voucherNo = 'Voucher No is required';
    if (!formData.paidTo?.trim()) newErrors.paidTo = 'Payee / Paid To is required';
    if (!formData.amount || Number(formData.amount) <= 0) newErrors.amount = 'Valid amount is required';
    if (!formData.accountHead) newErrors.accountHead = 'Select an account head';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const savedItem: ExpenseVoucher = {
      id: editingVoucher ? editingVoucher.id : `vch-${Date.now()}`,
      voucherNo: formData.voucherNo!.trim(),
      date: formData.date || new Date().toISOString().split('T')[0],
      accountHead: formData.accountHead!,
      category: formData.category || 'Administrative',
      paidTo: formData.paidTo!.trim(),
      paymentMode: (formData.paymentMode as PaymentMode) || 'Cash',
      amount: Number(formData.amount),
      remarks: formData.remarks?.trim() || '',
      referenceNo: formData.referenceNo?.trim() || '',
      approvedBy: formData.approvedBy || 'Managing Director',
      status: 'Approved',
      databaseName: activeDatabaseName,
      createdAt: editingVoucher?.createdAt || new Date().toISOString(),
      receiptImage: formData.receiptImage,
    };

    // Clear draft from localStorage on successful save
    clearVoucherDraft(activeDatabaseName, Boolean(editingVoucher), editingVoucher?.id);
    setRecoveredDraft(null);

    onSave(savedItem);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 select-none">
      <div className="bg-white rounded-md shadow-2xl border border-slate-300 w-full max-w-xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Window Header (Windows / DevExpress style) */}
        <div className="bg-slate-850 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700 shrink-0">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-sm">
              {editingVoucher ? 'Edit Debit Voucher' : 'New Debit / Expense Voucher (ডেবিট ভাউচার)'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unsaved Draft Recovery Alert Banner */}
        {recoveredDraft && !isDraftBannerDismissed && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-between gap-3 text-amber-900 animate-in fade-in slide-in-from-top-1 duration-150 shrink-0">
            <div className="flex items-start gap-2 min-w-0">
              <RotateCcw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs min-w-0">
                <div className="font-semibold text-amber-900 flex items-center gap-1.5 flex-wrap">
                  <span>Unsaved Draft Recovered</span>
                  <span className="text-[10px] font-normal text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200">
                    {formatDraftTime(recoveredDraft.updatedAt)}
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 truncate mt-0.5">
                  Payee: <strong className="text-amber-950">{recoveredDraft.summary.paidTo || 'Not specified'}</strong>
                  {Boolean(recoveredDraft.summary.amount) && (
                    <span> • Amount: <strong>৳ {recoveredDraft.summary.amount?.toLocaleString()}</strong></span>
                  )}
                  {Boolean(recoveredDraft.summary.voucherNo) && (
                    <span> • Voucher: <strong>{recoveredDraft.summary.voucherNo}</strong></span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRestoreDraft}
                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold flex items-center gap-1 shadow-2xs cursor-pointer transition-colors"
                title="Restore your draft inputs into the form"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restore Draft</span>
              </button>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 rounded text-xs font-medium cursor-pointer transition-colors"
                title="Discard this draft and start with a fresh blank voucher"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs text-slate-800">
          {/* Row 1: Voucher No & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-semibold text-slate-700 flex items-center gap-1">
                  <Hash className="w-3 h-3 text-slate-500" />
                  <span>Voucher No *</span>
                </label>

                {editingVoucher ? (
                  <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    Existing Record
                  </span>
                ) : isOverridden ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-800 bg-amber-50 border border-amber-300 px-1.5 py-0.5 rounded shadow-2xs">
                    Manual Override
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded shadow-2xs">
                    <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                    Auto-Suggested
                  </span>
                )}
              </div>

              <div className="relative flex items-center">
                <input
                  type="text"
                  value={formData.voucherNo || ''}
                  onChange={(e) => setFormData({ ...formData, voucherNo: e.target.value })}
                  className={`w-full bg-slate-50 border rounded px-2.5 py-1.5 font-mono font-bold text-xs focus:bg-white focus:outline-none transition-colors ${
                    duplicateCheck.isDuplicate
                      ? 'border-amber-400 focus:border-amber-500 text-amber-950 bg-amber-50/40 pr-28'
                      : isOverridden
                      ? 'border-indigo-300 focus:border-indigo-500 text-indigo-950 pr-28'
                      : 'border-slate-300 focus:border-blue-500 text-slate-900 pr-2'
                  }`}
                  placeholder="e.g. VCH-2026-0491"
                />

                {/* Reset / Re-apply Suggested Button if overridden or editing */}
                {isOverridden && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        voucherNo: sequenceInfo.suggestedVoucherNo,
                      }))
                    }
                    title={`Reset to suggested sequence: ${sequenceInfo.suggestedVoucherNo}`}
                    className="absolute right-1 px-1.5 py-0.5 text-[10px] bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-800 border border-slate-300 hover:border-blue-300 rounded font-semibold flex items-center gap-1 shadow-2xs transition-colors"
                  >
                    <RotateCcw className="w-3 h-3 text-blue-600" />
                    <span>Use {sequenceInfo.suggestedVoucherNo}</span>
                  </button>
                )}
              </div>

              {/* Sequence Helper Context */}
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500">
                {sequenceInfo.highestExistingVoucherNo ? (
                  <span>
                    Highest in records:{' '}
                    <span className="font-mono font-semibold text-slate-800 bg-slate-100 px-1 py-0.5 rounded border border-slate-200">
                      {sequenceInfo.highestExistingVoucherNo}
                    </span>{' '}
                    &rarr; Next:{' '}
                    <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200">
                      {sequenceInfo.suggestedVoucherNo}
                    </span>
                  </span>
                ) : (
                  <span>
                    First voucher (Starts at{' '}
                    <strong className="font-mono text-emerald-700">{sequenceInfo.suggestedVoucherNo}</strong>)
                  </span>
                )}

                {!isOverridden && !editingVoucher && (
                  <span className="text-slate-400 italic">Editable: edit to override</span>
                )}
              </div>

              {/* Duplicate notice if manually overridden to an already existing voucher number */}
              {duplicateCheck.isDuplicate && (
                <div className="mt-1 p-1.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[10px] flex items-start gap-1.5 animate-in fade-in">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span>
                      <strong>Notice:</strong> Voucher <strong>{currentVoucherNo}</strong> already exists
                      {duplicateCheck.existingVoucher?.paidTo && (
                        <> (Paid to: <em>{duplicateCheck.existingVoucher.paidTo}</em>, ৳{duplicateCheck.existingVoucher.amount.toLocaleString()})</>
                      )}
                      . You can save if intentional, or revert to suggested.
                    </span>
                  </div>
                </div>
              )}

              {errors.voucherNo && (
                <span className="text-[10px] text-rose-600 mt-0.5 block">{errors.voucherNo}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                value={formData.date || ''}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Row 2: Account Head (from the 33 heads) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-semibold text-slate-700">
                Expense Account Head (খরচের খাত - ৩৩টি তালিকা থেকে) *
              </label>
              <span className="text-[10px] text-blue-600 font-medium">
                Category: {formData.category}
              </span>
            </div>
            <select
              value={formData.accountHead || ''}
              onChange={(e) => handleAccountHeadChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 font-medium focus:bg-white focus:outline-none focus:border-blue-500"
            >
              {accountHeads.map((head) => (
                <option key={head.id} value={head.name}>
                  {head.name} ({head.category})
                </option>
              ))}
            </select>
          </div>

          {/* Row 3: Paid To / Beneficiary & Payment Mode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Paid To (প্রাপকের নাম / প্রতিষ্ঠান) *
              </label>
              <input
                type="text"
                value={formData.paidTo || ''}
                onChange={(e) => setFormData({ ...formData, paidTo: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                placeholder="e.g. Padma Oil, Harun Miah, DPDC..."
              />
              {errors.paidTo && (
                <span className="text-[10px] text-rose-600 mt-0.5 block">{errors.paidTo}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Payment Mode (পরিশোধের মাধ্যম) *
              </label>
              <select
                value={formData.paymentMode || 'Cash'}
                onChange={(e) =>
                  setFormData({ ...formData, paymentMode: e.target.value as PaymentMode })
                }
                className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 font-medium focus:bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="Cash">Cash (নগদ টাকা)</option>
                <option value="Bank Transfer">Bank Transfer (ব্যাংক ট্রান্সফার)</option>
                <option value="Cheque">Cheque (ব্যাংক চেক)</option>
                <option value="bKash/MFS">bKash / Nagad / MFS</option>
              </select>
            </div>
          </div>

          {/* Row 4: Amount & Reference No */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Amount (টাকা ৳) *
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-slate-400 font-bold">৳</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-300 rounded pl-7 pr-2.5 py-1.5 font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-blue-500"
                  placeholder="0.00"
                />
              </div>
              {errors.amount && (
                <span className="text-[10px] text-rose-600 mt-0.5 block">{errors.amount}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Ref / Invoice / Slip No (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={formData.referenceNo || ''}
                onChange={(e) => setFormData({ ...formData, referenceNo: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
                placeholder="e.g. BILL-4412 or Cheque# 99201"
              />
            </div>
          </div>

          {/* Row 5: Remarks / Description */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Remarks / Description (বিবরণ ও উদ্দেশ্য)
            </label>
            <textarea
              rows={2}
              value={formData.remarks || ''}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
              placeholder="Enter detailed narration of the expense..."
            />
          </div>

          {/* Physical Receipt Photo Attachment with Camera */}
          <div className="bg-slate-50/90 border border-slate-200 rounded p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-[11px] text-slate-700">
                <Camera className="w-3.5 h-3.5 text-blue-600" />
                <span>Physical Receipt / Cash Memo Photo (রসিদ / মেমোর ছবি)</span>
              </div>
              {formData.receiptImage ? (
                <span className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded font-medium flex items-center gap-1 shadow-2xs">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Receipt Photo Attached</span>
                </span>
              ) : (
                <span className="text-[10px] text-slate-400">Optional</span>
              )}
            </div>

            {formData.receiptImage ? (
              <div className="flex items-center justify-between bg-white border border-slate-300 rounded p-2 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Clickable Thumbnail */}
                  <div
                    onClick={() => setIsPreviewImageOpen(true)}
                    className="relative w-14 h-14 rounded border border-slate-300 overflow-hidden bg-slate-100 cursor-pointer group shrink-0 shadow-2xs"
                    title="Click to view full-resolution receipt photo"
                  >
                    <img
                      src={formData.receiptImage}
                      alt="Physical Receipt Thumbnail"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="text-xs min-w-0">
                    <div className="font-semibold text-slate-800 text-[11px] flex items-center gap-1">
                      <span>Receipt Photo Attached</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Saved inside voucher object ({formData.voucherNo || 'New Voucher'}).
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsPreviewImageOpen(true)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-medium hover:underline cursor-pointer flex items-center gap-1 mt-0.5"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View Full Image</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    title="Retake photo using camera"
                  >
                    <Camera className="w-3.5 h-3.5 text-blue-600" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveReceipt}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Remove receipt photo"
                    aria-label="Remove receipt photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {/* The 'Camera' button allowing users to capture photo of physical receipt */}
                <button
                  id="voucher-open-camera-btn"
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                  title="Capture a photo of physical receipt using device camera"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera (ক্যামেরা)</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-2.5 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                  title="Upload receipt image file from device"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-500" />
                  <span>Upload File</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      const dataUrl = event.target?.result as string;
                      if (dataUrl) {
                        handleReceiptCaptured(dataUrl);
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                />

                <span className="text-[10px] text-slate-500">
                  Take a photo of physical paper bill or cash memo to store with this voucher
                </span>
              </div>
            )}
          </div>

          {/* Row 6: Approved By */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Approved By
              </label>
              <select
                value={formData.approvedBy || 'Managing Director'}
                onChange={(e) => setFormData({ ...formData, approvedBy: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 focus:bg-white focus:outline-none focus:border-blue-500"
              >
                <option value="Managing Director">Managing Director</option>
                <option value="Director (Finance)">Director (Finance)</option>
                <option value="General Manager">General Manager</option>
                <option value="Accounts Officer">Accounts Officer</option>
                <option value="Factory In-Charge">Factory In-Charge</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Voucher Status
              </label>
              <div className="flex items-center gap-2 pt-1 text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Approved & Posted to Ledger</span>
              </div>
            </div>
          </div>

          {/* Form Actions Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              {isAutoSaving ? (
                <span className="inline-flex items-center gap-1.5 text-blue-600 font-medium animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                  <span>Auto-saving draft...</span>
                </span>
              ) : lastAutoSavedTime ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium" title="Draft progress saved in browser localStorage">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Draft saved ({lastAutoSavedTime})</span>
                </span>
              ) : (
                <span className="text-slate-400 text-[10px]">
                  Auto-save enabled (localStorage)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{editingVoucher ? 'Update Voucher' : 'Save & Post (সংরক্ষণ)'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Camera Capture Modal */}
      <ReceiptCameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleReceiptCaptured}
      />

      {/* Full-resolution Receipt Image Viewer Lightbox */}
      <ReceiptImageViewerModal
        isOpen={isPreviewImageOpen}
        onClose={() => setIsPreviewImageOpen(false)}
        imageUrl={formData.receiptImage || null}
        voucherNo={formData.voucherNo}
        payee={formData.paidTo}
      />
    </div>
  );
};
