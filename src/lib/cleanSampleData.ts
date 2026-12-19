const CLEANUP_FLAG = 'it_sample_data_cleaned_v1';

function readArray<T = any>(key: string): T[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeFiltered(key: string, predicate: (item: any) => boolean) {
  const arr = readArray(key);
  if (!arr) return;
  const filtered = arr.filter(predicate);
  try {
    localStorage.setItem(key, JSON.stringify(filtered));
  } catch {
    // ignore storage errors
  }
}

const SAMPLE_CUSTOMER_IDS = new Set(['cust-1', 'cust-2', 'cust-3', 'cust-4', 'cust-5']);
const SAMPLE_SUPPLIER_IDS = new Set(['supp-1', 'supp-2', 'supp-3', 'supp-4', 'supp-5']);
const SAMPLE_EMPLOYEE_IDS = new Set(Array.from({ length: 13 }, (_, i) => `emp-${i + 1}`));
const SAMPLE_ADVANCE_IDS = new Set(['adv-1', 'adv-2', 'adv-3']);
const SAMPLE_VOUCHER_IDS = new Set(Array.from({ length: 22 }, (_, i) => `vch-${101 + i}`));
const SAMPLE_BOOKING_IDS = new Set(['bk-1', 'bk-2', 'bk-3']);
const SAMPLE_PRODUCT_IDS = new Set(['p-1', 'p-2', 'p-3', 'p-4', 'p-5', 'p-6', 'p-7', 'p-8']);
const SAMPLE_RETURN_IDS = new Set(['ret-1', 'ret-2', 'ret-3', 'ret-4']);
const SAMPLE_SELL_RECORD_IDS = new Set(Array.from({ length: 25 }, (_, i) => `sr-${i + 1}`));
const SAMPLE_SELL_INVOICE_IDS = new Set(Array.from({ length: 25 }, (_, i) => `inv-${i + 1}`));
const SAMPLE_CASHBOOK_IDS = new Set(['cb-0', 'cb-1', 'cb-2']);
const SAMPLE_TERIZ_STOCK_NAMES = new Set([
  '৪০*৪০ পপলিন গ্রে',
  'সুপর্ণা পপলিন',
  'মুক্তা মদিনা ভয়েল',
  'প্রিমিয়াম স্পেশাল পপলিন',
  'প্রিমিয়াম ডিলাক্স ভয়েল',
  'আবেদ সিলভার পপলিন',
  'আবেদ সিলভার ভয়েল',
  'রি-ডাইং পপলিন',
  'রি-ডাইং ভয়েল',
  'কাটপিছ',
  'রয়েল পপলিন',
  'সাদা রয়েল পপলিন',
  'রয়েল ভয়েল',
  'সাদা ভয়েল',
  'সাদা পাপড়ি পপলিন',
  'পাপড়ি পপলিন',
  'ব্লু পপলিন',
  'রয়েল পপলিন আনসাইজ',
  'মুক্তা ভয়েল আনসাইজ',
  'সুপর্ণা পপলিন আনসাইজ',
  'পাপড়ি পপলিন আনসাইজ',
  'কাটপিছ ভয়েল',
  'কাটপিছ পপলিন',
  'চায়না বোৰ্ড',
  'ফিতা/ভয়েল',
  'ফটো ভয়েল',
]);

const SAMPLE_BANK_BALANCES: Record<string, number> = {
  cash: 35000,
  bkash: 65000,
  citybank: 180000,
  dbbl: 140000,
};

/**
 * One-time safe cleanup that removes ONLY known built-in sample/demo records
 * previously seeded into localStorage, while preserving 100% of real user entries.
 */
export function cleanCachedSampleDataOnce(): void {
  try {
    if (localStorage.getItem(CLEANUP_FLAG) === '1') return;

    writeFiltered('astgd_customers', (c) => !SAMPLE_CUSTOMER_IDS.has(String(c?.id || '')));
    writeFiltered('astgd_suppliers', (s) => !SAMPLE_SUPPLIER_IDS.has(String(s?.id || '')));
    writeFiltered('it_salary_employees', (e) => !SAMPLE_EMPLOYEE_IDS.has(String(e?.id || '')));
    writeFiltered('it_salary_advances', (a) => !SAMPLE_ADVANCE_IDS.has(String(a?.id || '')));
    writeFiltered(
      'it_salary_entries',
      (e) => !SAMPLE_EMPLOYEE_IDS.has(String(e?.employeeId || ''))
    );
    writeFiltered('astgd_vouchers', (v) => !SAMPLE_VOUCHER_IDS.has(String(v?.id || '')));
    writeFiltered('astgd_bookings', (b) => !SAMPLE_BOOKING_IDS.has(String(b?.id || '')));
    writeFiltered('astgd_products', (p) => !SAMPLE_PRODUCT_IDS.has(String(p?.id || '')));
    writeFiltered('astgd_product_returns', (r) => !SAMPLE_RETURN_IDS.has(String(r?.id || '')));
    writeFiltered('it_returns_records', (r) => !SAMPLE_RETURN_IDS.has(String(r?.id || '')));
    writeFiltered('devexpress_sell_records', (r) => !SAMPLE_SELL_RECORD_IDS.has(String(r?.id || '')));
    writeFiltered('devexpress_sell_invoices', (r) => !SAMPLE_SELL_INVOICE_IDS.has(String(r?.id || '')));
    writeFiltered('teriz_cash_book', (c) => !SAMPLE_CASHBOOK_IDS.has(String(c?.id || '')));
    writeFiltered('teriz_stock_list', (s) => !SAMPLE_TERIZ_STOCK_NAMES.has(String(s?.name || '')));

    writeFiltered('staffs', (st) => {
      const id = String(st?.id ?? '');
      const name = String(st?.name || '');
      if (id === '1' && name === 'Rubel') return false;
      if (id === '2' && name === 'Ahsanul Haque') return false;
      if (id === '3' && name === 'Likhon') return false;
      return true;
    });

    writeFiltered('expenses', (ex) => {
      const note = String(ex?.note || '');
      if (note === 'Aluminium Profile Extrusion Batch #44') return false;
      if (note === 'Tempered Float Glass 10mm Clear Crate') return false;
      return true;
    });

    const banks = readArray('bank_accounts');
    if (banks) {
      const zeroed = banks.map((b) => {
        const id = String(b?.id || '');
        if (id in SAMPLE_BANK_BALANCES && Number(b?.balance) === SAMPLE_BANK_BALANCES[id]) {
          return { ...b, balance: 0 };
        }
        return b;
      });
      localStorage.setItem('bank_accounts', JSON.stringify(zeroed));
    }

    localStorage.setItem(CLEANUP_FLAG, '1');
  } catch {
    // ignore storage errors
  }

  // One-time brand migration: update untouched default company profile to HR Technology
  try {
    const BRAND_MIGRATION_FLAG = 'it_brand_migrated_hr_tech_v1';
    if (localStorage.getItem(BRAND_MIGRATION_FLAG) !== '1') {
      const rawProfile = localStorage.getItem('it_company_profile');
      if (rawProfile) {
        const profile = JSON.parse(rawProfile);
        if (profile && typeof profile === 'object') {
          let changed = false;
          if (profile.name === 'Inter Thai Aluminium & Glass House') {
            profile.name = 'HR Technology';
            changed = true;
          }
          if (profile.bengaliName === 'ইন্টার থাই অ্যালুমিনিয়াম অ্যান্ড গ্লাস হাউস') {
            profile.bengaliName = 'HR Technology';
            changed = true;
          }
          if (changed) {
            localStorage.setItem('it_company_profile', JSON.stringify(profile));
          }
        }
      }
      localStorage.setItem(BRAND_MIGRATION_FLAG, '1');
    }
  } catch {
    // ignore storage errors
  }
}
