export type PaymentMode = 'Cash' | 'Bank Transfer' | 'Cheque' | 'bKash/MFS';

export type VoucherStatus = 'Approved' | 'Pending' | 'Draft';

export interface ExpenseVoucher {
  id: string;
  voucherNo: string;
  date: string;
  accountHead: string;
  category: string;
  paidTo: string;
  customerName?: string;
  paymentMode: PaymentMode;
  amount: number;
  remarks: string;
  databaseName: string;
  referenceNo?: string;
  approvedBy: string;
  status: VoucherStatus;
  createdAt: string;
  receiptImage?: string; // Captured photo of physical receipt (data URL)
}

export interface AccountHeadItem {
  id: string;
  code: string;
  name: string;
  category: 'Administrative' | 'Factory & Production' | 'Fleet & Transport' | 'Staff Welfare' | 'Utilities & IT';
  monthlyBudget: number;
  description: string;
}

export interface DatabaseConfig {
  id: string;
  name: string;
  catalog: string;
  server: string;
  port: number;
  userId: string;
  integratedSecurity?: boolean;
  isActive: boolean;
  description: string;
  logoUrl?: string;
}

export interface BackupHistoryItem {
  id: string;
  databaseName: string;
  timestamp: string;
  bakFileName: string;
  zipFileName: string;
  sizeMb: string;
  status: 'Completed' | 'Failed' | 'In Progress';
  log: string[];
}

export interface Sale {
  id: string;
  databaseName?: string;
  invoiceNo: string;
  date: string;
  customerName: string;
  customerAddress?: string;
  customerPhone?: string;
  rackTableNo?: string;
  totalAmount: number;
  status: 'Draft' | 'Paid' | 'Unpaid';
  items: Array<{
    description: string;
    modelNo?: string;
    serialNo?: string;
    rackNo?: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export interface Purchase {
  id: string;
  databaseName?: string;
  poNumber: string;
  date: string;
  vendorName: string;
  vendorAddress?: string;
  vendorPhone?: string;
  totalAmount: number;
  depositAmount?: number;
  dueAmount?: number;
  status: 'Pending' | 'Completed';
  items: Array<{
    description: string;
    modelNo?: string;
    serialNo?: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export interface PdfTemplateConfig {
  showRemarks: boolean;
  showApprovedBy: boolean;
  showReferenceNo: boolean;
}

export interface Employee {
  id: string;
  empId: string; // e.g. "ITA-101"
  name: string;
  bengaliName?: string;
  position?: string;
  designation: string;
  department: string;
  phone: string;
  nid?: string;
  joiningDate: string;
  basicSalary: number;
  houseRent: number;
  foodAllowance: number;
  conveyance: number;
  overtimeHourlyRate: number;
  paymentMethod: 'Cash' | 'bKash' | 'Nagad' | 'Bank Transfer';
  accountDetails?: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  rowColor?: string;
  avatarUrl?: string;
  notes?: string;
}

export interface SalaryAdvance {
  id: string;
  advanceNo: string; // e.g. "ADV-2026-09-01"
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  month: string; // e.g. "2026-09"
  amount: number;
  reason: string;
  paymentMode: 'Cash' | 'bKash' | 'Bank Transfer';
  approvedBy: string;
  status: 'Approved' | 'Pending' | 'Deducted';
  deductionMonth: string; // Month to deduct from salary
  receiptVoucherNo?: string;
  notes?: string;
}

export interface SalarySheetEntry {
  id: string;
  month: string; // "2026-09"
  employeeId: string;
  empCode: string;
  employeeName: string;
  designation: string;
  department: string;
  basicSalary: number;
  houseRent: number;
  foodAllowance: number;
  conveyance: number;
  totalAllowance: number;
  workingDaysInMonth: number;
  dutyDays: number;
  absentDays: number;
  absentDeduction: number;
  overtimeHours: number;
  overtimeHourlyRate: number;
  overtimeAmount: number;
  bonusAmount: number;
  grossPayable: number;
  advanceDeduction: number;
  otherDeductions: number;
  totalDeductions: number;
  netPayable: number;
  paymentStatus: 'Paid' | 'Unpaid' | 'Partial';
  paymentDate?: string;
  paymentMode: 'Cash' | 'bKash' | 'Bank Transfer';
  voucherNo?: string;
  rowColor?: string;
  paidSignature?: boolean;
  remarks?: string;
}

export interface CompanyProfile {
  name: string;
  bengaliName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  proprietor: string;
  accountant: string;
  manager: string;
  logoUrl?: string;
}

export interface ReturnRecord {
  id: string;
  returnNo: string;
  date: string;
  type: 'Sales Return' | 'Purchase Return';
  partyName: string;
  partyPhone?: string;
  partyAddress?: string;
  referenceInvoiceNo?: string;
  totalAmount: number;
  deductionAmount: number;
  netRefundAmount: number;
  paymentMode: 'Cash Refund' | 'Adjusted to Due' | 'Credit Note';
  status: 'Completed' | 'Pending' | 'Rejected';
  reason: string;
  condition: 'Resellable' | 'Damaged/Scrapped';
  remarks?: string;
  items: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    amount: number;
    reason?: string;
  }>;
}

export type ActiveTab = 
  | 'salarySheet' 
  | 'employees' 
  | 'advanceEntries' 
  | 'printSalarySheet' 
  | 'vouchers' 
  | 'chartOfAccounts' 
  | 'sqlBackup' 
  | 'reports' 
  | 'sales' 
  | 'purchases' 
  | 'returns'
  | 'dashboard';

