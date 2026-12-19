import { ExpenseVoucher } from '../types';

export interface VoucherSequenceInfo {
  suggestedVoucherNo: string;
  highestExistingVoucherNo: string | null;
  highestNumber: number;
  prefix: string;
  padding: number;
  totalVouchersInDb: number;
}

/**
 * Parses a voucher number string to extract prefix, numerical component, value, and digit padding.
 * Handles patterns like "VCH-2026-0490", "VCH-0125", "EXP-99", "1001", etc.
 */
export function parseVoucherNumber(voucherNo: string): {
  prefix: string;
  numStr: string;
  numVal: number;
  padding: number;
} | null {
  if (!voucherNo || typeof voucherNo !== 'string') return null;
  const trimmed = voucherNo.trim();
  if (!trimmed) return null;

  // Pattern 1: Standard trailing digits after prefix: e.g. "VCH-2026-0490", "EXP-01", "1001"
  const endDigitsMatch = trimmed.match(/^(.*?)(\d+)$/);
  if (endDigitsMatch) {
    const prefix = endDigitsMatch[1];
    const numStr = endDigitsMatch[2];
    const numVal = parseInt(numStr, 10);
    return {
      prefix,
      numStr,
      numVal,
      padding: numStr.length,
    };
  }

  // Pattern 2: Multiple number groups (e.g. delimited like VCH-2026-0490-A) - take the last number group
  const numberMatches = Array.from(trimmed.matchAll(/\d+/g));
  if (numberMatches.length > 0) {
    const lastMatch = numberMatches[numberMatches.length - 1];
    const numStr = lastMatch[0];
    const numVal = parseInt(numStr, 10);
    const prefix = trimmed.slice(0, lastMatch.index);
    return {
      prefix,
      numStr,
      numVal,
      padding: numStr.length,
    };
  }

  return null;
}

/**
 * Analyzes the existing vouchers for the specified active database and determines
 * the highest sequential voucher number, automatically suggesting the next logical number.
 */
export function getNextSequentialVoucherNo(
  existingVouchers: ExpenseVoucher[],
  activeDatabaseName: string
): VoucherSequenceInfo {
  const currentYear = new Date().getFullYear();
  const defaultPrefix = `VCH-${currentYear}-`;
  const defaultPadding = 4;

  // Filter vouchers belonging to the active database (or unassigned/global if activeDb matches default)
  const dbVouchers = existingVouchers.filter((v) => {
    if (!v.voucherNo) return false;
    if (v.databaseName) {
      return v.databaseName.toLowerCase() === activeDatabaseName.toLowerCase();
    }
    return true; // legacy/unassigned vouchers default to active
  });

  if (dbVouchers.length === 0) {
    return {
      suggestedVoucherNo: `${defaultPrefix}${String(1).padStart(defaultPadding, '0')}`,
      highestExistingVoucherNo: null,
      highestNumber: 0,
      prefix: defaultPrefix,
      padding: defaultPadding,
      totalVouchersInDb: 0,
    };
  }

  // Iterate over existing vouchers in the database to find the highest number
  let maxNumber = -1;
  let highestVoucherNo: string | null = null;
  let bestPrefix = defaultPrefix;
  let bestPadding = defaultPadding;

  for (const voucher of dbVouchers) {
    const parsed = parseVoucherNumber(voucher.voucherNo);
    if (parsed) {
      if (parsed.numVal > maxNumber) {
        maxNumber = parsed.numVal;
        highestVoucherNo = voucher.voucherNo;
        bestPrefix = parsed.prefix;
        bestPadding = Math.max(parsed.padding, 3);
      }
    }
  }

  // If no parseable number was found in this database, start from 1
  if (maxNumber < 0) {
    return {
      suggestedVoucherNo: `${defaultPrefix}${String(1).padStart(defaultPadding, '0')}`,
      highestExistingVoucherNo: null,
      highestNumber: 0,
      prefix: defaultPrefix,
      padding: defaultPadding,
      totalVouchersInDb: dbVouchers.length,
    };
  }

  const nextNumber = maxNumber + 1;
  const nextNumStr = String(nextNumber).padStart(bestPadding, '0');
  const suggestedVoucherNo = `${bestPrefix}${nextNumStr}`;

  return {
    suggestedVoucherNo,
    highestExistingVoucherNo: highestVoucherNo,
    highestNumber: maxNumber,
    prefix: bestPrefix,
    padding: bestPadding,
    totalVouchersInDb: dbVouchers.length,
  };
}

/**
 * Checks if a given voucher number already exists within the active database
 */
export function isVoucherNoDuplicate(
  voucherNo: string,
  existingVouchers: ExpenseVoucher[],
  activeDatabaseName: string,
  currentEditingId?: string
): { isDuplicate: boolean; existingVoucher?: ExpenseVoucher } {
  const normalized = voucherNo.trim().toLowerCase();
  if (!normalized) return { isDuplicate: false };

  const match = existingVouchers.find((v) => {
    if (currentEditingId && v.id === currentEditingId) return false;
    const sameDb = !v.databaseName || v.databaseName.toLowerCase() === activeDatabaseName.toLowerCase();
    return sameDb && v.voucherNo.trim().toLowerCase() === normalized;
  });

  return {
    isDuplicate: Boolean(match),
    existingVoucher: match,
  };
}
