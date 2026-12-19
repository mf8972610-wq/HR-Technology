export interface StockItem {
  id: string;
  name: string; // Item name
  inQty: number; // Purchased qty
  outQty: number; // Sold qty
  currentStock: number; // Current stock
  inValue: number; // Purchase value
  outValue: number; // Sales value
  stockValue: number; // Stock value
  unit?: string;
}

export interface CashBookEntry {
  id: string;
  voucherNo: string;
  date: string;
  description: string;
  subHead: string;
  receiptNo: string;
  deposit: number; // Deposit / Income
  expense: number; // Expense
  balance: number; // Balance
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
  'Meghna: Zone-28',
  'Shekherchar: Zone-03',
  'Kendua: Zone-24',
  'Companiganj: Zone-09',
  'Saidpur: Zone-07',
  'Naogaon: Zone-35',
  'Noapara: Zone-19',
  'Narsingdi: Zone-10',
  'Narayanganj: Zone-41',
  'Khulna: Zone-15',
  'Bogura: Zone-02',
  'Chattogram: Zone-22',
];
