export interface StockItem {
  id: string;
  name: string; // মালের নাম
  inQty: number; // আমদানী
  outQty: number; // বিক্রয়
  currentStock: number; // বর্তমান মজুদ
  inValue: number; // আমদানী মূল্য
  outValue: number; // বিক্রয় মূল্য
  stockValue: number; // মজুদ মূল্য
  unit?: string;
}

export interface CashBookEntry {
  id: string;
  voucherNo: string;
  date: string;
  description: string;
  subHead: string;
  receiptNo: string;
  deposit: number; // জমা
  expense: number; // খরচ
  balance: number; // ব্যালান্স
}

export interface JournalBookEntry {
  depositName: string;
  depositAmount: number;
  expenseName: string;
  expenseAmount: number;
}

export interface LedgerEntry {
  id: string;
  date: string;
  voucherNo: string;
  memoNo: string;
  challanNo: string;
  itemName: string;
  quantity: number;
  rate: number;
  totalPrice: number;
  head: string;
  description: string;
  deposit: number;
  expense: number;
  balance: number;
}

export interface SalesRegisterItem {
  id: string;
  date: string;
  challanNo: string;
  itemCode: string;
  partyOrItemName: string;
  quantity: number;
  price: number;
  unitPrice: number;
  discount: number;
  labor: number;
  cashReceived: number;
  returnItemName?: string;
  returnQty?: number;
  totalPrice: number;
  grossProfit: number;
  manufacturer?: string;
}

export const TERIZ_STOCK_DATA: StockItem[] = [];

export const TERIZ_CASH_BOOK_ENTRIES: CashBookEntry[] = [];

export const TERIZ_JOURNAL_DATA = {
  dateBn: '',
  dateEn: '',
  income: {
    title: '',
    item: '',
    amount: 0,
    totalIncome: 0,
    prevBalance: 0,
    grandTotal: 0,
  },
  expense: {
    title: '',
    item: '',
    amount: 0,
    totalExpense: 0,
    currentBalance: 0,
    grandTotal: 0,
  },
  balancingFund: {
    formerDeposit: 0,
    todayDeposit: 0,
    depositDue: 0,
    depositTotal: 0,
    formerLoan: 0,
    todayLoan: 0,
    loanDue: 0,
    loanTotal: 0,
    formerCheque: 0,
    todayCheque: 0,
    chequeDue: 0,
    chequeTotal: 0,
    formerSlip: 0,
    todaySlip: 0,
    slipDue: 0,
    slipTotal: 0,
  },
};

export const TERIZ_LEDGER_ENTRIES: LedgerEntry[] = [];

export const TERIZ_SALES_REGISTER: SalesRegisterItem[] = [];

export const TERIZ_REGIONS = [
  'মেঘনা:অঞ্চল-২৮',
  'শেখেরচর:অঞ্চল-০৩',
  'কেন্দুয়া:অঞ্চল-২৪',
  'কোম্পানীগঞ্জ:অঞ্চল-০৯',
  'সৈয়দপুর:অঞ্চল-০৭',
  'নওগাঁ:অঞ্চল-৩৫',
  'নওয়াপাড়া:অঞ্চল-১৯',
  'নরসিংদী:অঞ্চল-১০',
  'নারায়ণগঞ্জ:অঞ্চল-৪১',
  'খুলনা:অঞ্চল-১৫',
  'বগুড়া:অঞ্চল-০২',
  'চট্টগ্রাম:অঞ্চল-২২',
];
