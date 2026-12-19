export interface SellRecordItem {
  id: string;
  sellDate: string;
  sellInvoice: string;
  products: string;
  quantity: number;
  purchasePrice: number;
  vatPercent: number;
  vatAmount: number;
  totalSaleAmount: number;
  customer: string;
  department?: string;
  category?: string;
  sellRate?: number;
  costRate?: number;
  unit?: string;
}

export interface SellInvoiceItem {
  id: string;
  serialNo: number;
  sellInvoice: string;
  date: string;
  total: number;
  discount: string;
  deposit: string;
  depositAmount: number;
  due: number;
  mobile: string;
  customerName: string;
  customerAddress: string;
  memo: string;
  items: Array<{
    id: string;
    productName: string;
    department: string;
    qty: number;
    sellRate: number;
    editableTotalPercent: number;
    total: number;
  }>;
}

export const INITIAL_SELL_RECORDS: SellRecordItem[] = [];

export const INITIAL_SELL_INVOICES: SellInvoiceItem[] = [];
