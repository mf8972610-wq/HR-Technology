import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { Sale } from '../types';

export interface EnrichedSale extends Sale {
  paidAmount?: number;
  dueAmount?: number;
  discount?: number;
  discountPercent?: number;
  discountAmount?: number;
  lessAmount?: number;
  deposit?: number;
  notes?: string;
  createdAt?: string;
  syncedToServer?: boolean;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  timestamp: string;
}

function logFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    timestamp: new Date().toISOString(),
  };
  console.warn('Firestore Operation Notice:', JSON.stringify(errInfo));
}

const ASTGD_SALES_KEY = 'astgd_sales';
const SALES_HISTORY_KEY = 'sales_history';
const MASTER_INVOICES_KEY = 'astgd_master_invoices';
const HIDDEN_NEW_INVOICES_KEY = 'astgd_hidden_from_new_invoice';
const PERMANENTLY_DELETED_KEY = 'astgd_permanently_deleted_invoices';

export function sanitizeDocId(rawId: string): string {
  const cleaned = String(rawId || 'inv')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned || `inv_${Date.now()}`;
}

function readJsonArray<T = any>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readIdSet(key: string): Set<string> {
  return new Set(readJsonArray<string>(key).map(String));
}

function writeIdSet(key: string, set: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch (e) {
    console.error(`Failed writing ${key}`, e);
  }
}

function normalizeHistoryEntry(h: any): EnrichedSale {
  const netTotal = Number(h.netTotal ?? h.totalAmount ?? 0);
  const paidTotal = Number(h.paidTotal ?? h.paidAmount ?? h.cashPaid ?? 0);
  const dueAmt = Number(h.dueAmount ?? Math.max(0, netTotal - paidTotal));
  return {
    id: String(h.id || `hist-${h.invoiceNo || Date.now()}`),
    databaseName: h.databaseName || '',
    invoiceNo: String(h.invoiceNo || 'N/A'),
    date: String(h.date || ''),
    customerName: String(h.customerName || 'Walk In Customer'),
    customerPhone: String(h.customerPhone || ''),
    customerAddress: String(h.customerAddress || ''),
    rackTableNo: h.rackTableNo ? String(h.rackTableNo) : '',
    totalAmount: netTotal,
    paidAmount: paidTotal,
    dueAmount: dueAmt,
    discount: Number(h.discount || 0),
    discountPercent: h.discountPercent !== undefined ? Number(h.discountPercent) : undefined,
    discountAmount: h.discountAmount !== undefined ? Number(h.discountAmount) : undefined,
    lessAmount: h.lessAmount !== undefined ? Number(h.lessAmount) : undefined,
    deposit: Number(h.deposit || 0),
    notes: String(h.notes || ''),
    createdAt: h.createdAt || undefined,
    syncedToServer: Boolean(h.syncedToServer),
    status: dueAmt <= 0 ? 'Paid' : 'Unpaid',
    items: Array.isArray(h.items)
      ? h.items.map((it: any) => ({
          description: String(it.description || 'Item'),
          modelNo: String(it.modelNo || ''),
          serialNo: String(it.serialNo || ''),
          rackNo: String(it.rackNo || ''),
          quantity: Number(it.quantity || 1),
          unitPrice: Number(it.unitPrice ?? it.total ?? 0),
        }))
      : [],
  };
}

function mergeSaleLists(sources: EnrichedSale[][]): EnrichedSale[] {
  const merged = new Map<string, EnrichedSale>();
  sources.forEach((list) => {
    list.forEach((item) => {
      const existingById = merged.get(item.id);
      const existingByNo = Array.from(merged.values()).find(
        (v) => v.invoiceNo && item.invoiceNo && v.invoiceNo === item.invoiceNo && v.date === item.date
      );
      const existing = existingById || existingByNo;
      if (!existing) {
        merged.set(item.id, item);
      } else {
        merged.set(existing.id, {
          ...existing,
          ...item,
          id: existing.id,
          paidAmount: item.paidAmount ?? existing.paidAmount ?? (item.status === 'Paid' ? item.totalAmount : 0),
          dueAmount:
            item.dueAmount ??
            existing.dueAmount ??
            (item.status === 'Paid' ? 0 : item.totalAmount),
          items: item.items && item.items.length > 0 ? item.items : existing.items,
          syncedToServer: Boolean(existing.syncedToServer || item.syncedToServer),
        });
      }
    });
  });

  return Array.from(merged.values()).sort((a, b) => {
    const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
}

function isInvoiceMarkedInSet(inv: Pick<EnrichedSale, 'id' | 'invoiceNo'>, idSet: Set<string>): boolean {
  return idSet.has(String(inv.id)) || (Boolean(inv.invoiceNo) && idSet.has(`no:${inv.invoiceNo}`));
}

/**
 * Ensures any invoice present in astgd_sales or sales_history (and not permanently deleted
 * from the server) is safely preserved in astgd_master_invoices.
 */
export function backfillMasterInvoicesFromLocal(): EnrichedSale[] {
  const permanentlyDeleted = readIdSet(PERMANENTLY_DELETED_KEY);
  const astgdRaw = readJsonArray<any>(ASTGD_SALES_KEY).map(normalizeHistoryEntry);
  const histRaw = readJsonArray<any>(SALES_HISTORY_KEY).map(normalizeHistoryEntry);
  const masterRaw = readJsonArray<any>(MASTER_INVOICES_KEY).map(normalizeHistoryEntry);

  const combined = mergeSaleLists([masterRaw, astgdRaw, histRaw]).filter(
    (inv) => !isInvoiceMarkedInSet(inv, permanentlyDeleted)
  );

  try {
    localStorage.setItem(MASTER_INVOICES_KEY, JSON.stringify(combined));
  } catch (e) {
    console.error('Failed persisting master invoices', e);
  }
  return combined;
}

/**
 * Returns invoices shown in the "New Invoice" working list.
 * Invoices deleted from New Invoice are hidden here, while staying intact in Master Archive / Invoice List.
 */
export function getWorkingNewInvoices(): EnrichedSale[] {
  // First ensure everything is safely backed up to Master Archive before filtering working view
  backfillMasterInvoicesFromLocal();

  const hiddenFromNew = readIdSet(HIDDEN_NEW_INVOICES_KEY);
  const permanentlyDeleted = readIdSet(PERMANENTLY_DELETED_KEY);
  const astgdRaw = readJsonArray<any>(ASTGD_SALES_KEY).map(normalizeHistoryEntry);
  const histRaw = readJsonArray<any>(SALES_HISTORY_KEY).map(normalizeHistoryEntry);

  return mergeSaleLists([astgdRaw, histRaw]).filter(
    (inv) =>
      !isInvoiceMarkedInSet(inv, hiddenFromNew) &&
      !isInvoiceMarkedInSet(inv, permanentlyDeleted)
  );
}

/**
 * Returns ALL created invoices preserved in the Master Archive (for Invoice List & Server Control).
 */
export function getMasterInvoiceList(): EnrichedSale[] {
  return backfillMasterInvoicesFromLocal();
}

/**
 * Saves/archives a newly created invoice into Master Archive (localStorage) AND Firestore server.
 */
export async function archiveInvoiceToServerAndMaster(rawInvoice: any): Promise<EnrichedSale> {
  const normalized = normalizeHistoryEntry({
    ...rawInvoice,
    createdAt: rawInvoice.createdAt || new Date().toISOString(),
  });

  // Remove from permanently deleted if reused
  const permDeleted = readIdSet(PERMANENTLY_DELETED_KEY);
  permDeleted.delete(String(normalized.id));
  if (normalized.invoiceNo) permDeleted.delete(`no:${normalized.invoiceNo}`);
  writeIdSet(PERMANENTLY_DELETED_KEY, permDeleted);

  const masterList = readJsonArray<any>(MASTER_INVOICES_KEY).map(normalizeHistoryEntry);
  const updatedMaster = mergeSaleLists([[normalized], masterList]);
  try {
    localStorage.setItem(MASTER_INVOICES_KEY, JSON.stringify(updatedMaster));
  } catch (e) {
    console.error('Failed saving master invoice locally', e);
  }

  // Push to Firestore Server (collection: 'invoices')
  const docId = sanitizeDocId(normalized.id);
  const docPath = `invoices/${docId}`;
  try {
    const cleanPayload = JSON.parse(
      JSON.stringify({
        ...normalized,
        syncedToServer: true,
        updatedAt: new Date().toISOString(),
      })
    );
    await setDoc(doc(db, 'invoices', docId), cleanPayload, { merge: true });

    // Mark synced locally
    const marked = updatedMaster.map((m) =>
      m.id === normalized.id ? { ...m, syncedToServer: true } : m
    );
    localStorage.setItem(MASTER_INVOICES_KEY, JSON.stringify(marked));
  } catch (error) {
    logFirestoreError(error, OperationType.WRITE, docPath);
  }

  window.dispatchEvent(new Event('storage'));
  return normalized;
}

/**
 * Deletes an invoice ONLY from the "New Invoice" working list.
 * GUARANTEES that the invoice remains untouched in "Invoice List" (Master Archive) & Server!
 */
export function deleteFromNewInvoiceOnly(invoice: EnrichedSale): void {
  // 1. Guarantee it exists in Master Archive BEFORE removing from working storage
  const masterList = backfillMasterInvoicesFromLocal();
  const ensuredMaster = mergeSaleLists([[invoice], masterList]);
  localStorage.setItem(MASTER_INVOICES_KEY, JSON.stringify(ensuredMaster));

  // 2. Mark hidden from New Invoice working list
  const hiddenSet = readIdSet(HIDDEN_NEW_INVOICES_KEY);
  hiddenSet.add(String(invoice.id));
  if (invoice.invoiceNo) hiddenSet.add(`no:${invoice.invoiceNo}`);
  writeIdSet(HIDDEN_NEW_INVOICES_KEY, hiddenSet);

  // 3. Remove from New Invoice working caches (astgd_sales & sales_history)
  try {
    const astgd = readJsonArray<any>(ASTGD_SALES_KEY);
    localStorage.setItem(
      ASTGD_SALES_KEY,
      JSON.stringify(
        astgd.filter((s) => s.id !== invoice.id && s.invoiceNo !== invoice.invoiceNo)
      )
    );
  } catch (e) {
    console.error('Error updating astgd_sales', e);
  }

  try {
    const hist = readJsonArray<any>(SALES_HISTORY_KEY);
    localStorage.setItem(
      SALES_HISTORY_KEY,
      JSON.stringify(
        hist.filter((s) => s.id !== invoice.id && s.invoiceNo !== invoice.invoiceNo)
      )
    );
  } catch (e) {
    console.error('Error updating sales_history', e);
  }

  window.dispatchEvent(new Event('storage'));
}

/**
 * Permanently deletes an invoice from BOTH the Software Server (Firestore) & Master Archive (Invoice List),
 * as well as working lists. Reserved strictly for the Core Server / Database Control section!
 */
export async function permanentlyDeleteFromServerAndMaster(
  invoice: EnrichedSale
): Promise<{ serverDeleted: boolean; error?: string }> {
  // 1. Record permanent deletion so old caches never re-hydrate it
  const permDeleted = readIdSet(PERMANENTLY_DELETED_KEY);
  permDeleted.add(String(invoice.id));
  if (invoice.invoiceNo) permDeleted.add(`no:${invoice.invoiceNo}`);
  writeIdSet(PERMANENTLY_DELETED_KEY, permDeleted);

  // 2. Remove from local master archive & working storages
  const filterOut = (arr: any[]) =>
    arr.filter((s) => s.id !== invoice.id && s.invoiceNo !== invoice.invoiceNo);

  try {
    localStorage.setItem(MASTER_INVOICES_KEY, JSON.stringify(filterOut(readJsonArray(MASTER_INVOICES_KEY))));
    localStorage.setItem(ASTGD_SALES_KEY, JSON.stringify(filterOut(readJsonArray(ASTGD_SALES_KEY))));
    localStorage.setItem(SALES_HISTORY_KEY, JSON.stringify(filterOut(readJsonArray(SALES_HISTORY_KEY))));
  } catch (e) {
    console.error('Failed cleaning local invoice stores', e);
  }

  // 3. Delete from Firestore server
  const docId = sanitizeDocId(invoice.id);
  const docPath = `invoices/${docId}`;
  let serverDeleted = false;
  let errorMsg: string | undefined;

  try {
    await deleteDoc(doc(db, 'invoices', docId));
    // Also check if another doc in 'invoices' has the same invoiceNo
    const snap = await getDocs(collection(db, 'invoices'));
    for (const d of snap.docs) {
      const data = d.data();
      if (data && (data.id === invoice.id || (invoice.invoiceNo && data.invoiceNo === invoice.invoiceNo))) {
        await deleteDoc(doc(db, 'invoices', d.id));
      }
    }
    serverDeleted = true;
  } catch (error) {
    logFirestoreError(error, OperationType.DELETE, docPath);
    errorMsg = error instanceof Error ? error.message : String(error);
  }

  window.dispatchEvent(new Event('storage'));
  return { serverDeleted, error: errorMsg };
}

/**
 * Tests Firestore server connectivity and bi-directionally syncs Master Invoices.
 */
export async function syncMasterInvoicesWithServer(): Promise<{
  connected: boolean;
  invoices: EnrichedSale[];
  error?: string;
}> {
  const localMaster = backfillMasterInvoicesFromLocal();
  const permDeleted = readIdSet(PERMANENTLY_DELETED_KEY);

  try {
    // Verify connection
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch {
      // ignore missing test doc; collection query below confirms live access
    }

    const snap = await getDocs(collection(db, 'invoices'));
    const serverInvoices: EnrichedSale[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data) {
        const normalized = normalizeHistoryEntry({
          ...data,
          id: data.id || docSnap.id,
          syncedToServer: true,
        });
        if (!isInvoiceMarkedInSet(normalized, permDeleted)) {
          serverInvoices.push(normalized);
        }
      }
    });

    // Push any local-only master invoices to Firestore
    const serverIds = new Set(serverInvoices.map((s) => s.id));
    for (const localInv of localMaster) {
      if (!serverIds.has(localInv.id) && !isInvoiceMarkedInSet(localInv, permDeleted)) {
        const docId = sanitizeDocId(localInv.id);
        try {
          const cleanPayload = JSON.parse(
            JSON.stringify({
              ...localInv,
              syncedToServer: true,
              updatedAt: new Date().toISOString(),
            })
          );
          await setDoc(doc(db, 'invoices', docId), cleanPayload, { merge: true });
          localInv.syncedToServer = true;
        } catch (err) {
          logFirestoreError(err, OperationType.WRITE, `invoices/${docId}`);
        }
      }
    }

    const merged = mergeSaleLists([serverInvoices, localMaster]).filter(
      (inv) => !isInvoiceMarkedInSet(inv, permDeleted)
    );
    localStorage.setItem(MASTER_INVOICES_KEY, JSON.stringify(merged));
    return { connected: true, invoices: merged };
  } catch (error) {
    logFirestoreError(error, OperationType.LIST, 'invoices');
    return {
      connected: false,
      invoices: localMaster,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
