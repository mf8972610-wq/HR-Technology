import { ExpenseVoucher, DatabaseConfig } from '../types';

export interface JsonBackupPayload {
  exportMetadata: {
    system: string;
    version: string;
    exportDate: string;
    exportTimestamp: number;
    trigger: string;
    database: {
      id: string;
      name: string;
      catalog: string;
      server: string;
    };
    recordCount: number;
    totalAmount: number;
    lastActionVoucher?: {
      voucherNo: string;
      action: 'Created' | 'Updated' | 'Manual';
      amount: number;
      accountHead: string;
      paidTo: string;
    };
  };
  vouchers: ExpenseVoucher[];
}

export function downloadJsonBackupFile(
  vouchers: ExpenseVoucher[],
  activeDb: DatabaseConfig,
  triggerInfo?: {
    voucherNo: string;
    action: 'Created' | 'Updated' | 'Manual';
    voucher?: ExpenseVoucher;
  }
): boolean {
  try {
    const now = new Date();
    const dateFormatted = now.toISOString().replace(/[:.]/g, '-');
    const totalAmount = vouchers.reduce((sum, v) => sum + v.amount, 0);

    const payload: JsonBackupPayload = {
      exportMetadata: {
        system: 'Technology @ HR',
        version: '1.0.0',
        exportDate: now.toISOString(),
        exportTimestamp: now.getTime(),
        trigger: triggerInfo
          ? `Auto-Backup on Voucher ${triggerInfo.action} (${triggerInfo.voucherNo})`
          : 'Manual JSON Backup Download',
        database: {
          id: activeDb.id,
          name: activeDb.name,
          catalog: activeDb.catalog,
          server: activeDb.server,
        },
        recordCount: vouchers.length,
        totalAmount,
        lastActionVoucher: triggerInfo?.voucher
          ? {
              voucherNo: triggerInfo.voucher.voucherNo,
              action: triggerInfo.action,
              amount: triggerInfo.voucher.amount,
              accountHead: triggerInfo.voucher.accountHead,
              paidTo: triggerInfo.voucher.paidTo,
            }
          : undefined,
      },
      vouchers,
    };

    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const suffix = triggerInfo
      ? `AutoBackup_${triggerInfo.action}_${triggerInfo.voucherNo}`
      : 'Full_Backup';
    link.href = url;
    link.download = `TechHR_${activeDb.catalog}_${suffix}_${dateFormatted}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return true;
  } catch (err) {
    console.error('Failed to trigger JSON backup download:', err);
    return false;
  }
}
