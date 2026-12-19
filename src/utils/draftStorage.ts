import { ExpenseVoucher } from '../types';

export interface VoucherDraft {
  formData: Partial<ExpenseVoucher>;
  updatedAt: number; // timestamp in ms
  databaseName: string;
  isEdit: boolean;
  originalId?: string;
  summary: {
    voucherNo?: string;
    paidTo?: string;
    amount?: number;
    accountHead?: string;
  };
}

/**
 * Generates a storage key scoped to the database and edit/new mode
 */
export function getDraftStorageKey(databaseName: string, isEdit: boolean, originalId?: string): string {
  const sanitizedDb = (databaseName || 'default').replace(/\s+/g, '_').toLowerCase();
  if (isEdit && originalId) {
    return `devexpress_voucher_draft_${sanitizedDb}_edit_${originalId}`;
  }
  return `devexpress_voucher_draft_${sanitizedDb}_new`;
}

/**
 * Checks if the draft contains meaningful user input (not just blank defaults)
 */
export function hasMeaningfulDraftData(
  formData: Partial<ExpenseVoucher>,
  suggestedVoucherNo?: string
): boolean {
  if (!formData) return false;

  const hasPayee = Boolean(formData.paidTo && formData.paidTo.trim().length > 0);
  const hasAmount = Boolean(formData.amount && Number(formData.amount) > 0);
  const hasRemarks = Boolean(formData.remarks && formData.remarks.trim().length > 0);
  const hasRef = Boolean(formData.referenceNo && formData.referenceNo.trim().length > 0);
  const hasReceiptImage = Boolean(formData.receiptImage && formData.receiptImage.length > 0);
  const hasCustomVoucherNo = Boolean(
    formData.voucherNo &&
    formData.voucherNo.trim().length > 0 &&
    suggestedVoucherNo &&
    formData.voucherNo.trim() !== suggestedVoucherNo
  );

  return hasPayee || hasAmount || hasRemarks || hasRef || hasReceiptImage || hasCustomVoucherNo;
}

/**
 * Persists draft to localStorage safely
 */
export function saveVoucherDraft(
  databaseName: string,
  isEdit: boolean,
  originalId: string | undefined,
  formData: Partial<ExpenseVoucher>
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;

  try {
    const key = getDraftStorageKey(databaseName, isEdit, originalId);
    const draft: VoucherDraft = {
      formData,
      updatedAt: Date.now(),
      databaseName,
      isEdit,
      originalId,
      summary: {
        voucherNo: formData.voucherNo,
        paidTo: formData.paidTo,
        amount: formData.amount ? Number(formData.amount) : 0,
        accountHead: formData.accountHead,
      },
    };
    window.localStorage.setItem(key, JSON.stringify(draft));
    return true;
  } catch (err) {
    console.warn('Failed to save voucher draft to localStorage:', err);
    return false;
  }
}

/**
 * Loads draft from localStorage safely
 */
export function loadVoucherDraft(
  databaseName: string,
  isEdit: boolean,
  originalId?: string
): VoucherDraft | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;

  try {
    const key = getDraftStorageKey(databaseName, isEdit, originalId);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: VoucherDraft = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.warn('Failed to parse voucher draft from localStorage:', err);
    return null;
  }
}

/**
 * Removes draft from localStorage
 */
export function clearVoucherDraft(
  databaseName: string,
  isEdit: boolean,
  originalId?: string
): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const key = getDraftStorageKey(databaseName, isEdit, originalId);
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn('Failed to clear voucher draft from localStorage:', err);
  }
}

/**
 * Formats draft timestamp into human-readable time (e.g., "10:45 AM" or "Today at 10:45 AM")
 */
export function formatDraftTime(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  if (isToday) {
    return `Today at ${timeStr}`;
  }
  return `${date.toLocaleDateString()} ${timeStr}`;
}
