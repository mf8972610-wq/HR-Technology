import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  TrendingUp,
  FilePlus2,
  X,
  Save,
  Share,
  LayoutGrid,
  ArrowUp,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsLeft,
  Printer,
  FileSearch,
  Link2,
  Unlink2,
  Bell,
  Plus,
  Check,
  Search,
  DollarSign,
  RotateCcw,
  ShoppingBag,
  FileText,
  Wrench,
  MoveHorizontal,
  MinusSquare,
  PlusSquare,
  Lock,
} from "lucide-react";
import { cn } from "../lib/utils";
import { archiveInvoiceToServerAndMaster, getMasterInvoiceList } from "../lib/invoiceStore";
import { CompanyProfile, Sale } from "../types";
import {
  INITIAL_PRODUCTS,
  ProductItem,
  ensureProductModelAndSerial,
  INITIAL_PRODUCT_RETURNS,
  ProductReturnItem,
} from "./EnterpriseOptionViews";
import {
  SellInvoiceContextMenu,
  SellInvoiceCustomizationWindow,
  ALL_SELL_INVOICE_FIELD_MAP,
  createDefaultSellInvoiceLayoutRows,
  LayoutRow,
  LayoutCell,
  DragSourcePayload,
  SavedInvoiceLayoutState,
  TextPositionOption,
  SizeConstraintOption,
  StructuralItemType,
} from "./SellInvoiceLayoutCustomizer";
import {
  DEFAULT_VISIBLE_SELL_COLUMN_IDS,
  SELL_GRID_COLUMN_MAP,
  mergeLookupProducts,
  ProductsLookupPopover,
  SellRecordsToolbarContextMenu,
  SellRecordsGridBodyContextMenu,
  SellRecordsColumnHeaderContextMenu,
  SellRecordColumnChooserWindow,
  SellRecordsBarCustomizationModal,
  ExpandedCustomizationCategoryStrip,
  CustomToolbarEntry,
  SellRecordDetailModal,
  SellRecordDetailDraft,
  SellRecordFilterEditorModal,
  ErpNativeConfirmModal,
  ErpValidationErrorModal,
} from "./SellRecordsGridFeatures";

export interface AutoInvoiceCustomer {
  id: string;
  name: string;
  bengaliName?: string;
  phone: string;
  address: string;
  totalBilled: number;
  totalPaid: number;
  dueAmount: number;
  lastPaymentDate?: string;
}

interface SellLineItem {
  id: string;
  productCode?: string;
  productName: string;
  modelNo?: string;
  serialNo?: string;
  rackNo?: string;
  department: string;
  qty: string;
  sellRate: string;
  editableTotal: string;
  manualTotalOverride: boolean;
  extraCols?: Record<string, string>;
}

interface ReferralItem {
  id: string;
  name: string;
  mobile: string;
}

interface LedgerPaymentRow {
  id: string;
  ledger: string;
  amount: string;
}

interface InvoiceTabDraft {
  tabId: string;
  rows: SellLineItem[];
  focusedRowIdx: number;
  focusedCol: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  rackTableNo: string;
  memoNo: string;
  dateIso: string;
  referrals: ReferralItem[];
  selectedReferralIdx: number;
  ledgers: LedgerPaymentRow[];
  selectedLedgerIdx: number;
  notes: string;
  discount: number;
  lessAmount: number;
  deposit: number;
  totalCashPaid: number;
  extraFields: Record<string, string | number | boolean>;
}

export interface AutoSellInvoiceSavePayload {
  sale: Sale;
  historyEntry: {
    id: string;
    invoiceNo: string;
    date: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    rackTableNo?: string;
    subTotal: number;
    discount: number;
    discountPercent?: number;
    discountAmount?: number;
    lessAmount?: number;
    deposit: number;
    ledgerPaid: number;
    cashPaid: number;
    changeAmount: number;
    netTotal: number;
    paidTotal: number;
    dueAmount: number;
    notes: string;
    items: Array<{
      description: string;
      department: string;
      modelNo?: string;
      serialNo?: string;
      rackNo?: string;
      quantity: number;
      unitPrice: number;
      total: number;
    }>;
  };
}

interface AutoSellInvoiceViewProps {
  companyProfile: CompanyProfile;
  customers: AutoInvoiceCustomer[];
  onCloseToHome: () => void;
  onNavigateQuickPurchase?: () => void;
  onNavigateQuickReturn?: () => void;
  onNavigateInvoiceList?: () => void;
  onInvoiceSaved?: (payload: AutoSellInvoiceSavePayload) => void;
}

const DEFAULT_DEPARTMENTS = [
  "Clear Glass",
  "Tempered Glass",
  "Reflective Glass",
  "Aluminium Profile",
  "Silicon & Hardware",
  "Sliding Window",
  "General",
];

const DEFAULT_LEDGERS = [
  "Cash in Hand",
  "bKash Merchant",
  "Nagad Merchant",
  "Dutch-Bangla Bank",
  "City Bank Ltd",
  "Islami Bank BD",
  "Card POS",
];

const PRESET_REFERRALS = [
  { name: "Engr. Tanvir Ahmed", mobile: "01711-223344" },
  { name: "Ostad Khalilur Rahman", mobile: "01819-556677" },
  { name: "Ar. Mahmudul Hasan", mobile: "01912-889900" },
  { name: "Md. Shahadat Hossain", mobile: "01715-334411" },
];

export function generateAutoMemoNo(
  dateIso?: string,
  existingSales?: Array<{ invoiceNo?: string; date?: string }>
): string {
  const d = dateIso ? new Date(dateIso) : new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const prefix = `${yy}${mm}${dd}`;

  let maxSeq = 0;
  let salesList: Array<{ invoiceNo?: string }> = existingSales ? [...existingSales] : [];
  try {
    if (typeof localStorage !== "undefined") {
      const rawSales = localStorage.getItem("astgd_sales");
      if (rawSales) {
        const parsed = JSON.parse(rawSales);
        if (Array.isArray(parsed)) salesList = [...salesList, ...parsed];
      }
      const rawMaster = localStorage.getItem("astgd_master_invoices");
      if (rawMaster) {
        const parsedMaster = JSON.parse(rawMaster);
        if (Array.isArray(parsedMaster)) salesList = [...salesList, ...parsedMaster];
      }
    }
  } catch {
    // ignore
  }

  for (const s of salesList) {
    if (s.invoiceNo && s.invoiceNo.startsWith(prefix)) {
      const parts = s.invoiceNo.split("-");
      const seqPart = parseInt(parts[1], 10);
      if (!Number.isNaN(seqPart) && seqPart > maxSeq) {
        maxSeq = seqPart;
      }
    }
  }
  const nextSeq = maxSeq + 1;
  const seqStr = String(nextSeq).padStart(2, "0");
  return `${prefix}-${seqStr}`;
}

function createBlankRow(): SellLineItem {
  return {
    id: "row-" + Math.random().toString(36).slice(2, 10),
    productName: "",
    modelNo: "",
    serialNo: "",
    rackNo: "",
    department: "",
    qty: "",
    sellRate: "",
    editableTotal: "",
    manualTotalOverride: false,
    extraCols: {
      productModelNo: "",
      productSerialNo: "",
    },
  };
}

function createFreshDraft(tabId?: string, existingSales?: Sale[]): InvoiceTabDraft {
  const todayIso = new Date().toISOString().split("T")[0];
  const autoMemo = generateAutoMemoNo(todayIso, existingSales);
  return {
    tabId: tabId || "tab-" + Date.now().toString(36),
    rows: [createBlankRow()],
    focusedRowIdx: 0,
    focusedCol: "productName",
    customerName: "",
    customerMobile: "Walk In Customer",
    customerAddress: "",
    rackTableNo: "",
    memoNo: autoMemo,
    dateIso: todayIso,
    referrals: [],
    selectedReferralIdx: 0,
    ledgers: [
      {
        id: "ldg-" + Math.random().toString(36).slice(2, 9),
        ledger: "",
        amount: "",
      },
    ],
    selectedLedgerIdx: 0,
    notes: "",
    discount: 0,
    lessAmount: 0,
    deposit: 0,
    totalCashPaid: 0,
    extraFields: {
      customerCanHaveDue: true,
      syncedField: false,
      invoiceSynced: false,
      isCreditInvoice: false,
      statusField: "Active",
      warehouseName: "Main Warehouse",
      cashInHandVariable: "",
    },
  };
}

function numberToTakaWords(amount: number): string {
  const n = Math.round(Math.max(0, amount));
  if (n === 0) return "Zero Taka Only";
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const twoDigits = (num: number): string =>
    num < 20
      ? ones[num]
      : `${tens[Math.floor(num / 10)]}${num % 10 ? " " + ones[num % 10] : ""}`;

  const parts: string[] = [];
  let rem = n;
  if (rem >= 100000) {
    parts.push(`${twoDigits(Math.floor(rem / 100000))} Lakh`);
    rem %= 100000;
  }
  if (rem >= 1000) {
    parts.push(`${twoDigits(Math.floor(rem / 1000))} Thousand`);
    rem %= 1000;
  }
  if (rem >= 100) {
    parts.push(`${ones[Math.floor(rem / 100)]} Hundred`);
    rem %= 100;
  }
  if (rem > 0) {
    parts.push(twoDigits(rem));
  }
  return `${parts.join(" ")} Taka Only`;
}

function formatDateDdMmYyyy(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getRowEffectiveTotal(row: SellLineItem): number {
  const parsedEditable = parseFloat(row.editableTotal);
  if (!Number.isNaN(parsedEditable) && row.editableTotal.trim() !== "") {
    return parsedEditable;
  }
  const q = parseFloat(row.qty) || 0;
  const r = parseFloat(row.sellRate) || 0;
  return q * r;
}

function isRowTouched(row: SellLineItem): boolean {
  return (
    row.productName.trim() !== "" ||
    (row.modelNo || "").trim() !== "" ||
    (row.serialNo || "").trim() !== "" ||
    row.department.trim() !== "" ||
    row.qty.trim() !== "" ||
    row.sellRate.trim() !== "" ||
    row.editableTotal.trim() !== ""
  );
}

interface CurrencySpinnerFieldProps {
  value: number;
  onChange: (val: number) => void;
  step?: number;
  max?: number;
  readOnly?: boolean;
  size?: "md" | "lg";
  formatMode?: "currency" | "integer" | "percent";
  ariaLabel: string;
}

function CurrencySpinnerField({
  value,
  onChange,
  step = 10,
  max,
  readOnly = false,
  size = "md",
  formatMode = "currency",
  ariaLabel,
}: CurrencySpinnerFieldProps) {
  const [focused, setFocused] = useState(false);
  const [rawText, setRawText] = useState("");

  const clampVal = (v: number) => {
    const nonNeg = Math.max(0, v);
    return max !== undefined ? Math.min(max, nonNeg) : nonNeg;
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (readOnly) return;
    setFocused(true);
    setRawText(
      value === 0
        ? formatMode === "integer" || formatMode === "percent"
          ? "0"
          : "0."
        : String(value)
    );
    const target = e.target;
    window.setTimeout(() => target.select(), 0);
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseFloat(rawText);
    onChange(Number.isNaN(parsed) ? 0 : clampVal(parsed));
  };

  const increment = () => {
    if (readOnly) return;
    onChange(clampVal(Number((value + step).toFixed(2))));
  };

  const decrement = () => {
    if (readOnly) return;
    onChange(clampVal(Number((value - step).toFixed(2))));
  };

  const formattedDisplay =
    formatMode === "percent"
      ? `${Number.isInteger(value) ? String(value) : value.toFixed(2)}%`
      : formatMode === "integer"
        ? Number.isInteger(value)
          ? String(value)
          : value.toFixed(2)
        : `${value.toFixed(2)}৳`;

  return (
    <div className="flex items-stretch w-full bg-white border border-[#9ebce0] focus-within:border-[#4b89dc] h-[30px]">
      <input
        type="text"
        inputMode="decimal"
        readOnly={readOnly}
        aria-label={ariaLabel}
        value={focused && !readOnly ? rawText : formattedDisplay}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={(e) => {
          setRawText(e.target.value);
          const num = parseFloat(e.target.value);
          if (!Number.isNaN(num)) {
            onChange(clampVal(num));
          } else if (e.target.value.trim() === "") {
            onChange(0);
          }
        }}
        className={cn(
          "flex-1 min-w-0 px-2 text-right font-sans tabular-nums text-[#111827] bg-white focus:outline-none selection:bg-[#0078d7] selection:text-white",
          size === "lg" ? "text-[17px] font-normal" : "text-[15px] font-normal"
        )}
      />
      <div className="flex flex-col w-[16px] shrink-0 border-l border-[#9ebce0] bg-gradient-to-b from-[#eaf2fc] to-[#cbdff6]">
        <button
          type="button"
          tabIndex={-1}
          onClick={increment}
          disabled={readOnly}
          title="Increase"
          className="flex-1 flex items-center justify-center hover:bg-[#b8d4f5] active:bg-[#9cc0ec] border-b border-[#9ebce0] text-[#1e3a5f] cursor-pointer disabled:opacity-50"
        >
          <ChevronUp size={10} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          onClick={decrement}
          disabled={readOnly}
          title="Decrease"
          className="flex-1 flex items-center justify-center hover:bg-[#b8d4f5] active:bg-[#9cc0ec] text-[#1e3a5f] cursor-pointer disabled:opacity-50"
        >
          <ChevronDown size={10} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

export const AutoSellInvoiceView: React.FC<AutoSellInvoiceViewProps> = ({
  companyProfile,
  customers,
  onCloseToHome,
  onNavigateQuickPurchase,
  onNavigateQuickReturn,
  onNavigateInvoiceList,
  onInvoiceSaved,
}) => {
  const [tabs, setTabs] = useState<InvoiceTabDraft[]>(() => [createFreshDraft("tab-main")]);
  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);

  // Catalog products synced with localStorage
  const [catalogProducts, setCatalogProducts] = useState<ProductItem[]>(() => {
    try {
      const saved = localStorage.getItem("astgd_products");
      const list: any[] = saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
      return list.map((p, idx) => ensureProductModelAndSerial(p, idx + 1));
    } catch {
      return INITIAL_PRODUCTS.map((p, idx) => ensureProductModelAndSerial(p, idx + 1));
    }
  });

  // UI popovers & modals
  const [openMenu, setOpenMenu] = useState<
    null | "quickPurchase" | "quickReturn" | "printMenu" | "tabMenu" | "referralLink" | "datePicker"
  >(null);
  const [calendarCursor, setCalendarCursor] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [showProductSuggestRow, setShowProductSuggestRow] = useState<number | null>(null);
  const [showCustomerSuggest, setShowCustomerSuggest] = useState(false);
  const [referralSortAsc, setReferralSortAsc] = useState(true);

  // Quick Purchase inline modal state
  const [showInlineQuickPurchase, setShowInlineQuickPurchase] = useState(false);
  const [qpName, setQpName] = useState("");
  const [qpModelNo, setQpModelNo] = useState("");
  const [qpSerialNo, setQpSerialNo] = useState("");
  const [qpDept, setQpDept] = useState("Tempered Glass");
  const [qpQty, setQpQty] = useState("10");
  const [qpBuyRate, setQpBuyRate] = useState("250");
  const [qpSellRate, setQpSellRate] = useState("340");

  // Quick Return inline modal state
  const [showInlineQuickReturn, setShowInlineQuickReturn] = useState(false);
  const [qrProductName, setQrProductName] = useState("");
  const [qrQty, setQrQty] = useState("1");
  const [qrRate, setQrRate] = useState("340");
  const [qrReason, setQrReason] = useState("Size change / return adjustment");

  // Print preview modal state
  const [printPreviewMode, setPrintPreviewMode] = useState<null | "a4" | "pos">(null);
  const [printSource, setPrintSource] = useState<"draft" | "saved">("draft");
  const [lastSavedInvoice, setLastSavedInvoice] = useState<AutoSellInvoiceSavePayload["historyEntry"] | null>(null);
  const [savedNotificationCount, setSavedNotificationCount] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [statusType, setStatusType] = useState<"idle" | "success" | "warning">("idle");
  const [showSavedListDrawer, setShowSavedListDrawer] = useState(false);

  // ==============================================================
  // LAYOUT CUSTOMIZATION STATE (Right-Click -> Customize / Reset)
  // ==============================================================
  const LAYOUT_STORAGE_KEY = "astgd_sell_invoice_layout_v1";
  const [layoutState, setLayoutState] = useState<SavedInvoiceLayoutState>(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SavedInvoiceLayoutState;
        if (Array.isArray(parsed.rows) && parsed.rows.length > 0) {
          const hasRack = parsed.rows.some((r) =>
            r.cells.some((c) => c.type === "field" && c.fieldId === "rackTableNo")
          );
          if (!hasRack) {
            const memoIdx = parsed.rows.findIndex((r) =>
              r.cells.some((c) => c.type === "field" && c.fieldId === "memoNo")
            );
            const rackRow: LayoutRow = {
              rowId: "row-rack-table",
              cells: [{ cellId: "cell-rack-table", type: "field", fieldId: "rackTableNo" }],
            };
            if (memoIdx >= 0) {
              parsed.rows.splice(memoIdx, 0, rackRow);
            } else {
              parsed.rows.push(rackRow);
            }
          }
          const hasLess = parsed.rows.some((r) =>
            r.cells.some((c) => c.type === "field" && c.fieldId === "lessAmount")
          );
          if (!hasLess) {
            const discountIdx = parsed.rows.findIndex((r) =>
              r.cells.some((c) => c.type === "field" && c.fieldId === "discount")
            );
            const lessRow: LayoutRow = {
              rowId: "row-less",
              cells: [{ cellId: "cell-less", type: "field", fieldId: "lessAmount" }],
            };
            if (discountIdx >= 0) {
              parsed.rows.splice(discountIdx + 1, 0, lessRow);
            } else {
              parsed.rows.push(lessRow);
            }
          }
          return {
            rows: parsed.rows,
            leftTopRows: parsed.leftTopRows || [],
            extraHiddenTabTitles: parsed.extraHiddenTabTitles || [],
            addedObjectModelFieldIds: parsed.addedObjectModelFieldIds || [],
          };
        }
      }
    } catch {
      // ignore corrupted layout cache
    }
    return {
      rows: createDefaultSellInvoiceLayoutRows(),
      leftTopRows: [],
      extraHiddenTabTitles: [],
      addedObjectModelFieldIds: [],
    };
  });
  const [undoStack, setUndoStack] = useState<SavedInvoiceLayoutState[]>([]);
  const [redoStack, setRedoStack] = useState<SavedInvoiceLayoutState[]>([]);
  const [isCustomizingLayout, setIsCustomizingLayout] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState<{
    xPct: number;
    yPct: number;
  } | null>(null);
  const [contextMenuTarget, setContextMenuTarget] = useState<{
    rowId: string;
    cellId: string;
  } | null>(null);
  const [selectedFormCellId, setSelectedFormCellId] = useState<string | null>(null);
  const [renamingCellId, setRenamingCellId] = useState<string | null>(null);
  const [renameDraftText, setRenameDraftText] = useState<string>("");
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const [activeDragSource, setActiveDragSource] = useState<DragSourcePayload | null>(
    null
  );
  const [dropIndicator, setDropIndicator] = useState<{
    rowId: string;
    cellId: string;
    zone: "top" | "bottom" | "left" | "right" | "intoTabbedGroup";
  } | null>(null);
  const [isLeftTopDropOver, setIsLeftTopDropOver] = useState<string | null>(null);
  const [isRightSidebarCollapsed, setIsRightSidebarCollapsed] = useState(false);
  const [activeLookupFieldId, setActiveLookupFieldId] = useState<string | null>(null);

  // ==============================================================
  // SELL RECORDS GRID, TOOLBAR, COLUMN CHOOSER & MODAL STATES
  // ==============================================================
  const [toolbars, setToolbars] = useState<CustomToolbarEntry[]>([
    { id: "main", name: "Toolbar", visible: true, builtIn: true },
  ]);
  const showSellRecordsToolbar =
    toolbars.find((t) => t.id === "main")?.visible ?? true;
  const [showBarCustomizeModal, setShowBarCustomizeModal] = useState(false);
  const [toolbarMenuPos, setToolbarMenuPos] = useState<{
    xPct: number;
    yPct: number;
  } | null>(null);
  const [gridBodyMenuPos, setGridBodyMenuPos] = useState<{
    xPct: number;
    yPct: number;
  } | null>(null);
  const [colHeaderMenu, setColHeaderMenu] = useState<{
    xPct: number;
    yPct: number;
    colId: string;
  } | null>(null);
  const [visibleGridColIds, setVisibleGridColIds] = useState<string[]>(
    DEFAULT_VISIBLE_SELL_COLUMN_IDS
  );
  const [chooserColIds, setChooserColIds] = useState<string[]>([]);
  const [showColumnChooser, setShowColumnChooser] = useState(false);
  const [draggingChooserColId, setDraggingChooserColId] = useState<string | null>(null);
  const [gridSort, setGridSort] = useState<{
    colId: string;
    dir: "asc" | "desc";
  } | null>(null);
  const [groupedByColId, setGroupedByColId] = useState<string | null>(null);
  const [showGroupByBox, setShowGroupByBox] = useState(false);
  const [showFindPanel, setShowFindPanel] = useState(false);
  const [findPanelQuery, setFindPanelQuery] = useState("");
  const [showAutoFilterRow, setShowAutoFilterRow] = useState(false);
  const [colFilters, setColFilters] = useState<Record<string, string>>({});
  const [showFilterEditorModal, setShowFilterEditorModal] = useState(false);
  const [showSellRecordDetailModal, setShowSellRecordDetailModal] = useState(false);
  const [confirmDialogState, setConfirmDialogState] = useState<
    | null
    | { kind: "resetLayout" }
    | { kind: "deleteRow" }
    | { kind: "unsavedClose"; closeTarget: "home" | { tabIdx: number } }
  >(null);
  const [validationErrorPopup, setValidationErrorPopup] = useState<{
    contextLabel: string;
    errorMessage: string;
  } | null>(null);

  const allLookupProducts = useMemo(
    () => mergeLookupProducts(catalogProducts),
    [catalogProducts]
  );

  const commitLayoutChange = (next: SavedInvoiceLayoutState) => {
    setUndoStack((prev) => [...prev.slice(-24), layoutState]);
    setRedoStack([]);
    setLayoutState(next);
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  };

  const updateCellById = (
    targetCellId: string,
    updater: (cell: LayoutCell) => LayoutCell
  ) => {
    const nextRows = layoutState.rows.map((r) => ({
      ...r,
      cells: r.cells.map((c) => (c.cellId === targetCellId ? updater(c) : c)),
    }));
    const nextLeftTopRows = (layoutState.leftTopRows || []).map((r) => ({
      ...r,
      cells: r.cells.map((c) => (c.cellId === targetCellId ? updater(c) : c)),
    }));
    commitLayoutChange({
      ...layoutState,
      rows: nextRows,
      leftTopRows: nextLeftTopRows,
    });
  };

  const contextTargetCellObj = useMemo<LayoutCell | null>(() => {
    if (!contextMenuTarget) return null;
    for (const r of [...(layoutState.leftTopRows || []), ...layoutState.rows]) {
      const found = r.cells.find((c) => c.cellId === contextMenuTarget.cellId);
      if (found) return found;
    }
    return null;
  }, [contextMenuTarget, layoutState.leftTopRows, layoutState.rows]);

  const startInlineRenameForCell = (cell: LayoutCell) => {
    const initialLabel =
      cell.groupWrapperTitle
        ? cell.groupWrapperTitle
        : cell.type === "tabbedGroup"
          ? cell.tabs[0]?.title || cell.customLabel || cell.groupId
          : cell.type === "field"
            ? cell.customLabel ??
              ALL_SELL_INVOICE_FIELD_MAP[cell.fieldId]?.label ??
              `${cell.fieldId}:`
            : cell.customLabel ?? cell.customText ?? "Label";

    setRenamingCellId(cell.cellId);
    setRenameDraftText(initialLabel);
    window.setTimeout(() => {
      if (renameInputRef.current) {
        renameInputRef.current.focus();
        renameInputRef.current.select();
      }
    }, 15);
  };

  const commitInlineRenameForCell = (cellId: string) => {
    const trimmed = renameDraftText.trim();
    setRenamingCellId(null);
    if (!trimmed) return;
    updateCellById(cellId, (cell) => {
      if (cell.groupWrapperTitle) {
        return { ...cell, groupWrapperTitle: trimmed };
      }
      if (cell.type === "tabbedGroup") {
        if (cell.tabs.length > 0) {
          const [first, ...rest] = cell.tabs;
          return {
            ...cell,
            tabs: [{ ...first, title: trimmed }, ...rest],
          };
        }
        return { ...cell, customLabel: trimmed };
      }
      if (cell.type === "structural") {
        return { ...cell, customText: trimmed, customLabel: trimmed };
      }
      return { ...cell, customLabel: trimmed };
    });
  };

  const handleBestFitLayout = () => {
    const nextRows = layoutState.rows.map((r) => ({
      ...r,
      cells: r.cells.map((c) => ({ ...c, sizeConstraint: "default" as const })),
    }));
    commitLayoutChange({
      ...layoutState,
      rows: nextRows,
    });
    showToast("Layout Best Fit applied", "success");
  };

  const handleSetCellSizeConstraint = (
    cellId: string,
    mode: SizeConstraintOption
  ) => {
    updateCellById(cellId, (c) => ({
      ...c,
      sizeConstraint: mode,
    }));
  };

  const handleToggleCellHideText = (cellId: string) => {
    updateCellById(cellId, (cell) => {
      if (cell.type === "tabbedGroup" && cell.tabs.length > 0) {
        const [first, ...rest] = cell.tabs;
        return {
          ...cell,
          tabs: [{ ...first, showInnerText: !first.showInnerText }, ...rest],
        };
      }
      return {
        ...cell,
        hideText: !cell.hideText,
      };
    });
  };

  const handleToggleCellCollapsePlaceholder = (cellId: string) => {
    updateCellById(cellId, (cell) => {
      if (cell.type === "tabbedGroup" && cell.tabs.length > 0) {
        const [first, ...rest] = cell.tabs;
        const nextVal = first.collapseInnerTextPlaceholder === false ? true : false;
        return {
          ...cell,
          tabs: [{ ...first, collapseInnerTextPlaceholder: nextVal }, ...rest],
        };
      }
      const nextVal = cell.collapseTextPlaceholder === false ? true : false;
      return {
        ...cell,
        collapseTextPlaceholder: nextVal,
      };
    });
  };

  const handleSetCellTextPosition = (cellId: string, pos: TextPositionOption) => {
    updateCellById(cellId, (cell) => ({
      ...cell,
      hideText: false,
      textPosition: pos,
    }));
  };

  const handleHideSpecificCell = (cellId: string) => {
    let hiddenTabNames: string[] = [...layoutState.extraHiddenTabTitles];
    const filterRowsHelper = (list: LayoutRow[]) =>
      list
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => {
            if (c.cellId !== cellId) return true;
            if (c.type === "tabbedGroup") {
              for (const tb of c.tabs) {
                if (tb.title && !hiddenTabNames.includes(tb.title)) {
                  hiddenTabNames.push(tb.title);
                }
              }
            }
            return false;
          }),
        }))
        .filter((r) => r.cells.length > 0);

    const nextRows = filterRowsHelper(layoutState.rows);
    const nextLeftTopRows = filterRowsHelper(layoutState.leftTopRows || []);

    if (selectedFormCellId === cellId) setSelectedFormCellId(null);
    commitLayoutChange({
      ...layoutState,
      rows: nextRows,
      leftTopRows: nextLeftTopRows,
      extraHiddenTabTitles: hiddenTabNames,
    });
  };

  const handleGroupSpecificCell = (cellId: string) => {
    updateCellById(cellId, (cell) => ({
      ...cell,
      groupWrapperTitle: cell.groupWrapperTitle ? undefined : "Item",
      groupCollapsed: false,
    }));
  };

  const handleCreateTabbedGroupFromCell = (cellId: string) => {
    const uid = Math.random().toString(36).slice(2, 8);
    updateCellById(cellId, (cell) => {
      if (cell.type === "tabbedGroup") return cell;
      const baseTitle =
        cell.type === "field"
          ? (
              cell.customLabel ||
              ALL_SELL_INVOICE_FIELD_MAP[cell.fieldId]?.objectModelName ||
              cell.fieldId
            ).replace(/:?\*?$/, "")
          : cell.customText || "Group";
      return {
        cellId: `cell-tg-${uid}`,
        type: "tabbedGroup",
        groupId: `TabbedGroup(${uid.slice(0, 2)})`,
        tabs: [
          {
            tabId: `tab-${uid}`,
            title: baseTitle,
            fieldId: cell.type === "field" ? cell.fieldId : null,
            showInnerText: false,
            collapseInnerTextPlaceholder: true,
          },
        ],
      };
    });
  };

  const handleAddStructuralItemNearTarget = (
    targetRowId: string | null,
    itemType: StructuralItemType
  ) => {
    const uid = Math.random().toString(36).slice(2, 8);
    const newRow: LayoutRow = {
      rowId: `row-struct-${uid}`,
      cells: [
        {
          cellId: `cell-struct-${uid}`,
          type: "structural",
          structuralType: itemType,
          customText: itemType === "label" ? "Label" : undefined,
        },
      ],
    };
    const nextRows = [...layoutState.rows];
    if (!targetRowId) {
      nextRows.push(newRow);
    } else {
      const idx = nextRows.findIndex((r) => r.rowId === targetRowId);
      if (idx === -1) nextRows.push(newRow);
      else nextRows.splice(idx + 1, 0, newRow);
    }
    commitLayoutChange({
      ...layoutState,
      rows: nextRows,
    });
  };

  const handleUndoLayout = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [layoutState, ...r]);
    setLayoutState(prev);
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(prev));
    } catch {
      // ignore
    }
  };

  const handleRedoLayout = () => {
    if (redoStack.length === 0) return;
    const [next, ...rest] = redoStack;
    setRedoStack(rest);
    setUndoStack((s) => [...s, layoutState]);
    setLayoutState(next);
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const executeConfirmedResetLayout = () => {
    const fresh: SavedInvoiceLayoutState = {
      rows: createDefaultSellInvoiceLayoutRows(),
      leftTopRows: [],
      extraHiddenTabTitles: [],
      addedObjectModelFieldIds: [],
    };
    setUndoStack((prev) => [...prev.slice(-24), layoutState]);
    setRedoStack([]);
    setLayoutState(fresh);
    setSelectedFormCellId(null);
    setRenamingCellId(null);
    setToolbars((prev) =>
      prev.map((t) => (t.id === "main" ? { ...t, visible: true } : t))
    );
    try {
      localStorage.removeItem(LAYOUT_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast("Layout reset to default", "success");
  };

  const handleResetLayout = () => {
    setConfirmDialogState({ kind: "resetLayout" });
  };

  const closeAllContextMenus = () => {
    setContextMenuPos(null);
    setToolbarMenuPos(null);
    setGridBodyMenuPos(null);
    setColHeaderMenu(null);
  };

  const handleOpenContextMenu = (
    e: React.MouseEvent,
    targetRowId?: string,
    targetCellId?: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    closeAllContextMenus();
    const vw = Math.max(window.innerWidth, 320);
    const vh = Math.max(window.innerHeight, 320);
    const xPct = Math.max(2, Math.min(92, (e.clientX / vw) * 100));
    const yPct = Math.max(4, Math.min(86, (e.clientY / vh) * 100));
    if (targetRowId && targetCellId) {
      setContextMenuTarget({ rowId: targetRowId, cellId: targetCellId });
      if (isCustomizingLayout) {
        setSelectedFormCellId(targetCellId);
      }
    } else if (layoutState.rows.length > 0 && layoutState.rows[0].cells.length > 0) {
      setContextMenuTarget({
        rowId: layoutState.rows[0].rowId,
        cellId: layoutState.rows[0].cells[0].cellId,
      });
    } else {
      setContextMenuTarget(null);
    }
    setContextMenuPos({ xPct, yPct });
  };

  // Drop onto Left-Top area above Sell Records (e.g. _serialNo:, Serial No: in video 00:34 & 02:50)
  const handleDropOnLeftTopPane = (
    targetRowId?: string,
    insertMode: "before" | "after" = "after"
  ) => {
    if (!activeDragSource) return;
    const uid = Math.random().toString(36).slice(2, 8);
    let workingRightRows = layoutState.rows.map((r) => ({ ...r, cells: [...r.cells] }));
    let workingLeftTopRows = (layoutState.leftTopRows || []).map((r) => ({
      ...r,
      cells: [...r.cells],
    }));

    let cellToInsert: LayoutCell | null = null;
    if (activeDragSource.kind === "hiddenField") {
      cellToInsert = {
        cellId: `cell-lt-${uid}`,
        type: "field",
        fieldId: activeDragSource.fieldId,
        textPosition: "left",
      };
    } else if (activeDragSource.kind === "structural") {
      cellToInsert = {
        cellId: `cell-lt-st-${uid}`,
        type: "structural",
        structuralType: activeDragSource.structuralType,
        customText: activeDragSource.structuralType === "label" ? "Label" : undefined,
      };
    } else if (activeDragSource.kind === "formCell") {
      for (const r of workingRightRows) {
        const found = r.cells.find((c) => c.cellId === activeDragSource.cellId);
        if (found) {
          cellToInsert = { ...found, textPosition: "left" };
          break;
        }
      }
      workingRightRows = workingRightRows
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => c.cellId !== activeDragSource.cellId),
        }))
        .filter((r) => r.cells.length > 0);
    } else if (activeDragSource.kind === "leftTopFormCell") {
      if (targetRowId === activeDragSource.rowId) {
        setActiveDragSource(null);
        setIsLeftTopDropOver(null);
        return;
      }
      for (const r of workingLeftTopRows) {
        const found = r.cells.find((c) => c.cellId === activeDragSource.cellId);
        if (found) {
          cellToInsert = found;
          break;
        }
      }
      workingLeftTopRows = workingLeftTopRows
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => c.cellId !== activeDragSource.cellId),
        }))
        .filter((r) => r.cells.length > 0);
    }

    if (!cellToInsert) {
      setActiveDragSource(null);
      setIsLeftTopDropOver(null);
      return;
    }

    const newRow: LayoutRow = {
      rowId: `row-lt-${uid}`,
      cells: [cellToInsert],
    };

    if (!targetRowId) {
      workingLeftTopRows.push(newRow);
    } else {
      const idx = workingLeftTopRows.findIndex((r) => r.rowId === targetRowId);
      if (idx === -1) {
        workingLeftTopRows.push(newRow);
      } else {
        workingLeftTopRows.splice(insertMode === "before" ? idx : idx + 1, 0, newRow);
      }
    }

    setSelectedFormCellId(cellToInsert.cellId);
    commitLayoutChange({
      ...layoutState,
      rows: workingRightRows,
      leftTopRows: workingLeftTopRows,
    });
    setActiveDragSource(null);
    setIsLeftTopDropOver(null);
  };

  // Remove dragged form item into Hidden Items
  const handleDropFormItemToHidden = () => {
    if (!activeDragSource) return;
    if (activeDragSource.kind === "formCell") {
      const nextRows = layoutState.rows
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => c.cellId !== activeDragSource.cellId),
        }))
        .filter((r) => r.cells.length > 0);
      commitLayoutChange({
        ...layoutState,
        rows: nextRows,
      });
    } else if (activeDragSource.kind === "leftTopFormCell") {
      const nextLeftTopRows = (layoutState.leftTopRows || [])
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => c.cellId !== activeDragSource.cellId),
        }))
        .filter((r) => r.cells.length > 0);
      commitLayoutChange({
        ...layoutState,
        leftTopRows: nextLeftTopRows,
      });
    } else if (activeDragSource.kind === "tabInnerField") {
      const nextRows = layoutState.rows.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (c.type !== "tabbedGroup" || c.cellId !== activeDragSource.cellId) {
            return c;
          }
          return {
            ...c,
            tabs: c.tabs.map((tb) =>
              tb.tabId === activeDragSource.tabId ? { ...tb, fieldId: null } : tb
            ),
          };
        }),
      }));
      commitLayoutChange({
        ...layoutState,
        rows: nextRows,
      });
    } else if (activeDragSource.kind === "tabHeader") {
      let removedTitle = "";
      const nextRows = layoutState.rows.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (c.type !== "tabbedGroup" || c.cellId !== activeDragSource.cellId) {
            return c;
          }
          const found = c.tabs.find((tb) => tb.tabId === activeDragSource.tabId);
          if (found) removedTitle = found.title;
          return {
            ...c,
            tabs: c.tabs.filter((tb) => tb.tabId !== activeDragSource.tabId),
          };
        }),
      }));
      const nextHiddenTabs =
        removedTitle && !layoutState.extraHiddenTabTitles.includes(removedTitle)
          ? [...layoutState.extraHiddenTabTitles, removedTitle]
          : layoutState.extraHiddenTabTitles;
      commitLayoutChange({
        ...layoutState,
        rows: nextRows,
        extraHiddenTabTitles: nextHiddenTabs,
      });
    }
    setActiveDragSource(null);
    setDropIndicator(null);
    setIsLeftTopDropOver(null);
  };

  // Drop dragged item onto a target cell zone (top / bottom / left / right / intoTabbedGroup)
  const handleDropOnFormCell = (
    targetRowId: string,
    targetCellId: string,
    zone: "top" | "bottom" | "left" | "right" | "intoTabbedGroup"
  ) => {
    if (!activeDragSource) return;

    // Prevent dropping a formCell onto itself
    if (
      activeDragSource.kind === "formCell" &&
      activeDragSource.cellId === targetCellId
    ) {
      setActiveDragSource(null);
      setDropIndicator(null);
      return;
    }

    let workingRows = layoutState.rows.map((r) => ({
      ...r,
      cells: r.cells.map((c) =>
        c.type === "tabbedGroup" ? { ...c, tabs: [...c.tabs] } : { ...c }
      ),
    }));
    let nextHiddenTabs = [...layoutState.extraHiddenTabTitles];

    let workingLeftTopRows = (layoutState.leftTopRows || []).map((r) => ({
      ...r,
      cells: [...r.cells],
    }));

    let cellToInsert: LayoutCell | null = null;
    const uid = Math.random().toString(36).slice(2, 8);

    if (activeDragSource.kind === "hiddenField") {
      cellToInsert = {
        cellId: `cell-${uid}`,
        type: "field",
        fieldId: activeDragSource.fieldId,
      };
    } else if (activeDragSource.kind === "structural") {
      cellToInsert = {
        cellId: `cell-struct-${uid}`,
        type: "structural",
        structuralType: activeDragSource.structuralType,
        customText: activeDragSource.structuralType === "label" ? "Label" : undefined,
      };
    } else if (activeDragSource.kind === "hiddenTab") {
      nextHiddenTabs = nextHiddenTabs.filter((t) => t !== activeDragSource.tabTitle);
      if (zone === "intoTabbedGroup") {
        workingRows = workingRows.map((r) => ({
          ...r,
          cells: r.cells.map((c) => {
            if (c.cellId !== targetCellId || c.type !== "tabbedGroup") return c;
            return {
              ...c,
              tabs: [
                ...c.tabs,
                {
                  tabId: `tab-${uid}`,
                  title: activeDragSource.tabTitle,
                  fieldId: activeDragSource.fieldId,
                },
              ],
            };
          }),
        }));
        commitLayoutChange({
          ...layoutState,
          rows: workingRows,
          leftTopRows: workingLeftTopRows,
          extraHiddenTabTitles: nextHiddenTabs,
        });
        setActiveDragSource(null);
        setDropIndicator(null);
        return;
      }
      cellToInsert = {
        cellId: `cell-tg-${uid}`,
        type: "tabbedGroup",
        groupId: "TabbedGroup",
        tabs: [
          {
            tabId: `tab-${uid}`,
            title: activeDragSource.tabTitle,
            fieldId: activeDragSource.fieldId,
          },
        ],
      };
    } else if (activeDragSource.kind === "formCell") {
      for (const r of workingRows) {
        const found = r.cells.find((c) => c.cellId === activeDragSource.cellId);
        if (found) {
          cellToInsert = found;
          break;
        }
      }
      workingRows = workingRows
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => c.cellId !== activeDragSource.cellId),
        }))
        .filter((r) => r.cells.length > 0);
    } else if (activeDragSource.kind === "leftTopFormCell") {
      for (const r of workingLeftTopRows) {
        const found = r.cells.find((c) => c.cellId === activeDragSource.cellId);
        if (found) {
          const { textPosition: _oldPos, ...rest } = found;
          cellToInsert = rest;
          break;
        }
      }
      workingLeftTopRows = workingLeftTopRows
        .map((r) => ({
          ...r,
          cells: r.cells.filter((c) => c.cellId !== activeDragSource.cellId),
        }))
        .filter((r) => r.cells.length > 0);
    } else if (activeDragSource.kind === "tabInnerField") {
      cellToInsert = {
        cellId: `cell-${uid}`,
        type: "field",
        fieldId: activeDragSource.fieldId,
      };
      workingRows = workingRows.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (c.type !== "tabbedGroup" || c.cellId !== activeDragSource.cellId) return c;
          return {
            ...c,
            tabs: c.tabs.map((tb) =>
              tb.tabId === activeDragSource.tabId ? { ...tb, fieldId: null } : tb
            ),
          };
        }),
      }));
    } else if (activeDragSource.kind === "tabHeader") {
      let extractedTab: { tabId: string; title: string; fieldId: string | null } | null =
        null;
      workingRows = workingRows.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (c.type !== "tabbedGroup" || c.cellId !== activeDragSource.cellId) return c;
          const found = c.tabs.find((tb) => tb.tabId === activeDragSource.tabId);
          if (found) extractedTab = found;
          return {
            ...c,
            tabs: c.tabs.filter((tb) => tb.tabId !== activeDragSource.tabId),
          };
        }),
      }));
      if (extractedTab) {
        cellToInsert = {
          cellId: `cell-tg-${uid}`,
          type: "tabbedGroup",
          groupId: "TabbedGroup",
          tabs: [extractedTab],
        };
      }
    }

    if (!cellToInsert) {
      setActiveDragSource(null);
      setDropIndicator(null);
      return;
    }

    if (zone === "intoTabbedGroup" && cellToInsert.type === "field") {
      const fId = cellToInsert.fieldId;
      const tabTitle =
        fId === "modeOfPaymentInvoices"
          ? "Ledgers"
          : (ALL_SELL_INVOICE_FIELD_MAP[fId]?.objectModelName || fId);
      workingRows = workingRows.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (c.cellId !== targetCellId || c.type !== "tabbedGroup") return c;
          if (c.tabs.length === 1 && c.tabs[0].fieldId === null) {
            return {
              ...c,
              tabs: [{ ...c.tabs[0], fieldId: fId }],
            };
          }
          return {
            ...c,
            tabs: [...c.tabs, { tabId: `tab-${uid}`, title: tabTitle, fieldId: fId }],
          };
        }),
      }));
    } else if (zone === "top" || zone === "bottom") {
      const targetIdx = workingRows.findIndex((r) => r.rowId === targetRowId);
      const newRow: LayoutRow = {
        rowId: `row-${uid}`,
        cells: [cellToInsert],
      };
      if (targetIdx === -1) {
        workingRows.push(newRow);
      } else {
        workingRows.splice(zone === "top" ? targetIdx : targetIdx + 1, 0, newRow);
      }
    } else if (zone === "left" || zone === "right") {
      workingRows = workingRows.map((r) => {
        if (r.rowId !== targetRowId) return r;
        const cIdx = r.cells.findIndex((c) => c.cellId === targetCellId);
        if (cIdx === -1) return r;
        const nextCells = [...r.cells];
        nextCells.splice(zone === "left" ? cIdx : cIdx + 1, 0, cellToInsert!);
        return { ...r, cells: nextCells };
      });
    }

    setSelectedFormCellId(cellToInsert.cellId);
    commitLayoutChange({
      ...layoutState,
      rows: workingRows,
      leftTopRows: workingLeftTopRows,
      extraHiddenTabTitles: nextHiddenTabs,
    });
    setActiveDragSource(null);
    setDropIndicator(null);
  };

  // Double-click in Hidden Items appends directly to bottom of sidebar (or restores Ledgers tab)
  const handleQuickAppendFromHidden = (payload: DragSourcePayload) => {
    const uid = Math.random().toString(36).slice(2, 8);
    if (payload.kind === "hiddenTab") {
      let insertedIntoExistingGroup = false;
      const nextRows = layoutState.rows.map((r) => ({
        ...r,
        cells: r.cells.map((c) => {
          if (c.type === "tabbedGroup" && !insertedIntoExistingGroup) {
            insertedIntoExistingGroup = true;
            return {
              ...c,
              tabs: [
                ...c.tabs,
                {
                  tabId: `tab-${uid}`,
                  title: payload.tabTitle,
                  fieldId: payload.fieldId,
                },
              ],
            };
          }
          return c;
        }),
      }));
      if (!insertedIntoExistingGroup) {
        nextRows.push({
          rowId: `row-${uid}`,
          cells: [
            {
              cellId: `cell-tg-${uid}`,
              type: "tabbedGroup",
              groupId: "TabbedGroup",
              tabs: [
                {
                  tabId: `tab-${uid}`,
                  title: payload.tabTitle,
                  fieldId: payload.fieldId,
                },
              ],
            },
          ],
        });
      }
      commitLayoutChange({
        ...layoutState,
        rows: nextRows,
        extraHiddenTabTitles: layoutState.extraHiddenTabTitles.filter(
          (t) => t !== payload.tabTitle
        ),
      });
      return;
    }

    if (payload.kind === "hiddenField") {
      commitLayoutChange({
        ...layoutState,
        rows: [
          ...layoutState.rows,
          {
            rowId: `row-${uid}`,
            cells: [
              {
                cellId: `cell-${uid}`,
                type: "field",
                fieldId: payload.fieldId,
              },
            ],
          },
        ],
      });
    } else if (payload.kind === "structural") {
      commitLayoutChange({
        ...layoutState,
        rows: [
          ...layoutState.rows,
          {
            rowId: `row-${uid}`,
            cells: [
              {
                cellId: `cell-struct-${uid}`,
                type: "structural",
                structuralType: payload.structuralType,
                customText: payload.structuralType === "label" ? "Label" : undefined,
              },
            ],
          },
        ],
      });
    }
  };

  const productInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const currentDraft = tabs[activeTabIdx] || tabs[0];

  const updateCurrentDraft = (updater: (prev: InvoiceTabDraft) => InvoiceTabDraft) => {
    setTabs((prevTabs) =>
      prevTabs.map((t, i) => (i === activeTabIdx ? updater(t) : t))
    );
  };

  const setExtraFieldValue = (fieldId: string, val: string | number | boolean) => {
    updateCurrentDraft((d) => ({
      ...d,
      extraFields: {
        ...d.extraFields,
        [fieldId]: val,
      },
    }));
  };

  // Calculations
  const sumTotal = useMemo(() => {
    return currentDraft.rows.reduce((acc, row) => acc + getRowEffectiveTotal(row), 0);
  }, [currentDraft.rows]);

  const totalQtySum = useMemo(() => {
    return currentDraft.rows.reduce((acc, row) => acc + (parseFloat(row.qty) || 0), 0);
  }, [currentDraft.rows]);

  const ledgerPaidTotal = useMemo(() => {
    return currentDraft.ledgers.reduce((acc, l) => acc + (parseFloat(l.amount) || 0), 0);
  }, [currentDraft.ledgers]);

  const extraDiscountTotal = useMemo(() => {
    const d1 = Number(currentDraft.extraFields.specialDiscount) || 0;
    const d2 = Number(currentDraft.extraFields.specialCustomerDiscount) || 0;
    return d1 + d2;
  }, [currentDraft.extraFields]);

  const extraVatTotal = useMemo(() => {
    const v1 = Number(currentDraft.extraFields.vatField) || 0;
    const v2 = Number(currentDraft.extraFields.vatTotal) || 0;
    return v1 + v2;
  }, [currentDraft.extraFields]);

  const extraDigitalPaidTotal = useMemo(() => {
    const c = Number(currentDraft.extraFields.cardPayment) || 0;
    const b = Number(currentDraft.extraFields.bkash) || 0;
    const n = Number(currentDraft.extraFields.nagad) || 0;
    return c + b + n;
  }, [currentDraft.extraFields]);

  const discountPercent = useMemo(() => {
    return Math.max(0, Math.min(100, Number(currentDraft.discount) || 0));
  }, [currentDraft.discount]);

  const discountAmount = useMemo(() => {
    return Number(((sumTotal * discountPercent) / 100).toFixed(2));
  }, [sumTotal, discountPercent]);

  const lessAmount = useMemo(() => {
    return Math.max(0, Number(currentDraft.lessAmount) || 0);
  }, [currentDraft.lessAmount]);

  const totalWithVatComputed = useMemo(() => {
    return Math.max(
      0,
      sumTotal + extraVatTotal - discountAmount - lessAmount - extraDiscountTotal
    );
  }, [sumTotal, extraVatTotal, discountAmount, lessAmount, extraDiscountTotal]);

  const netPayableBeforeCash = useMemo(() => {
    return Math.max(
      0,
      totalWithVatComputed - currentDraft.deposit - ledgerPaidTotal - extraDigitalPaidTotal
    );
  }, [totalWithVatComputed, currentDraft.deposit, ledgerPaidTotal, extraDigitalPaidTotal]);

  const changeCalculated = useMemo(() => {
    if (currentDraft.totalCashPaid <= 0) return 0;
    return Math.max(0, currentDraft.totalCashPaid - netPayableBeforeCash);
  }, [currentDraft.totalCashPaid, netPayableBeforeCash]);

  const matchedCustomerRecord = useMemo(() => {
    const nameQ = currentDraft.customerName.trim().toLowerCase();
    const phoneQ = currentDraft.customerMobile.trim();
    return customers.find(
      (c) =>
        (nameQ && c.name.toLowerCase() === nameQ) ||
        (phoneQ && phoneQ !== "Walk In Customer" && c.phone === phoneQ)
    );
  }, [customers, currentDraft.customerName, currentDraft.customerMobile]);

  const showToast = (msg: string, type: "success" | "warning" = "success") => {
    setStatusMessage(msg);
    setStatusType(type);
    window.setTimeout(() => {
      setStatusType("idle");
    }, 4000);
  };

  const getCellDisplayValue = (row: SellLineItem, colId: string): string => {
    if (colId === "productName") return row.productName;
    if (colId === "productModelNo" || colId === "modelNo") {
      return row.modelNo || row.extraCols?.productModelNo || "";
    }
    if (colId === "productSerialNo" || colId === "serialNo") {
      return row.serialNo || row.extraCols?.productSerialNo || "";
    }
    if (colId === "rackNo" || colId === "rackTableNo") {
      return row.rackNo || row.extraCols?.rackNo || currentDraft.rackTableNo || "";
    }
    if (colId === "department") return row.department;
    if (colId === "qty") return row.qty;
    if (colId === "sellRate") {
      return row.sellRate.trim() !== ""
        ? `${(parseFloat(row.sellRate) || 0).toFixed(2)}৳`
        : "";
    }
    if (colId === "editableTotal") {
      return row.editableTotal.trim() !== ""
        ? `${(parseFloat(row.editableTotal) || 0).toFixed(2)}৳`
        : "";
    }
    if (colId === "total") {
      return isRowTouched(row) ? `${getRowEffectiveTotal(row).toFixed(2)}৳` : "";
    }
    if (colId === "sellInvoiceMemo") return currentDraft.memoNo;
    if (colId === "sellDate" || colId === "creationDate") {
      return formatDateDdMmYyyy(currentDraft.dateIso);
    }
    if (colId === "oid") return row.id;
    return row.extraCols?.[colId] || "";
  };

  const handleCopyFocusedCellValue = () => {
    const row = currentDraft.rows[currentDraft.focusedRowIdx];
    if (!row) return;
    const text = getCellDisplayValue(row, currentDraft.focusedCol);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`Copied: "${text || "(empty)"}"`, "success");
  };

  const requestDeleteSelectedRow = () => {
    const activeRow = currentDraft.rows[currentDraft.focusedRowIdx];
    if (activeRow && isRowTouched(activeRow)) {
      setConfirmDialogState({ kind: "deleteRow" });
    } else {
      handleDeleteRow();
    }
  };

  // Keyboard Ctrl+S, Ctrl+N, Ctrl+D, Ctrl+Shift+C shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSaveInvoice(false);
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        setShowSellRecordDetailModal(true);
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        requestDeleteSelectedRow();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        handleCopyFocusedCellValue();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // Row operations
  const handleAddRow = () => {
    const newRow = createBlankRow();
    updateCurrentDraft((d) => ({
      ...d,
      rows: [...d.rows, newRow],
      focusedRowIdx: d.rows.length,
      focusedCol: "productName",
    }));
    window.setTimeout(() => {
      productInputRefs.current[newRow.id]?.focus();
    }, 20);
  };

  const handleDeleteRow = () => {
    updateCurrentDraft((d) => {
      if (d.rows.length <= 1) {
        return {
          ...d,
          rows: [createBlankRow()],
          focusedRowIdx: 0,
          focusedCol: "productName",
        };
      }
      const nextRows = d.rows.filter((_, idx) => idx !== d.focusedRowIdx);
      const nextIdx = Math.min(d.focusedRowIdx, nextRows.length - 1);
      return {
        ...d,
        rows: nextRows,
        focusedRowIdx: nextIdx,
      };
    });
  };

  const handleMoveRow = (direction: -1 | 1) => {
    updateCurrentDraft((d) => {
      const idx = d.focusedRowIdx;
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= d.rows.length) return d;
      const copy = [...d.rows];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return {
        ...d,
        rows: copy,
        focusedRowIdx: targetIdx,
      };
    });
  };

  const handleResetForm = () => {
    updateCurrentDraft((d) => createFreshDraft(d.tabId));
    showToast("Invoice form reset", "success");
  };

  const handleResetGridViewSettings = () => {
    setVisibleGridColIds(DEFAULT_VISIBLE_SELL_COLUMN_IDS);
    setChooserColIds([]);
    setGridSort(null);
    setGroupedByColId(null);
    setShowGroupByBox(false);
    setShowFindPanel(false);
    setFindPanelQuery("");
    setShowAutoFilterRow(false);
    setColFilters({});
    setToolbars([{ id: "main", name: "Toolbar", visible: true, builtIn: true }]);
    showToast("Sell Records view settings reset", "success");
  };

  const handleExportGridRecords = (format: "csv" | "xls" | "html" | "txt") => {
    const activeRows = currentDraft.rows.filter(isRowTouched);
    const cols = visibleGridColIds
      .map((id) => SELL_GRID_COLUMN_MAP[id])
      .filter(Boolean);

    let content = "";
    let mime = "text/plain;charset=utf-8";
    if (format === "csv" || format === "txt") {
      const sep = format === "csv" ? "," : "\t";
      const header = cols.map((c) => `"${c.label}"`).join(sep);
      const body = activeRows
        .map((r) =>
          cols
            .map((c) => `"${getCellDisplayValue(r, c.id).replace(/"/g, '""')}"`)
            .join(sep)
        )
        .join("\n");
      content = `${header}\n${body}`;
      mime = format === "csv" ? "text/csv;charset=utf-8" : "text/plain;charset=utf-8";
    } else {
      const ths = cols.map((c) => `<th>${c.label}</th>`).join("");
      const trs = activeRows
        .map(
          (r) =>
            `<tr>${cols
              .map((c) => `<td>${getCellDisplayValue(r, c.id)}</td>`)
              .join("")}</tr>`
        )
        .join("");
      content = `<html><head><meta charset="utf-8"/></head><body><table border="1"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`;
      mime =
        format === "xls"
          ? "application/vnd.ms-excel;charset=utf-8"
          : "text/html;charset=utf-8";
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SellRecords_${currentDraft.memoNo || "Auto"}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Sell Records exported (.${format})`, "success");
  };

  const handleSaveFromSellRecordModal = (
    rec: SellRecordDetailDraft,
    closeAfter: boolean
  ) => {
    const gross = rec.quantity * rec.sellRate;
    const computed =
      rec.editableTotal > 0
        ? rec.editableTotal
        : gross * (1 - rec.discountPct / 100) * (1 + rec.vatPct / 100);
    const newItem: SellLineItem = {
      id: "row-" + Math.random().toString(36).slice(2, 9),
      productName: rec.productName || "Item",
      department: rec.category || "General",
      qty: String(rec.quantity || 1),
      sellRate: String(rec.sellRate || 0),
      editableTotal: String(Number(computed.toFixed(2))),
      manualTotalOverride: rec.editableTotal > 0,
      extraCols: {
        bonusQty: String(rec.bonusQuantity || 0),
        category: rec.category,
        costRate: String(rec.costRate || 0),
        discountPct: String(rec.discountPct || 0),
        vatPct: String(rec.vatPct || 0),
        measurementUnit: rec.measurementUnit,
        lastPurchasedFrom: rec.lastPurchasedFrom,
        sellDate: rec.sellDate,
        creationDate: rec.creationDate,
      },
    };
    updateCurrentDraft((d) => {
      const nonBlank = d.rows.filter(isRowTouched);
      const nextRows = [...nonBlank, newItem];
      return {
        ...d,
        rows: nextRows,
        focusedRowIdx: nextRows.length - 1,
      };
    });
    if (closeAfter) {
      setShowSellRecordDetailModal(false);
    }
    showToast("Sell Record added to list", "success");
  };

  const handleSelectCatalogProductForRow = (rowIndex: number, prod: ProductItem) => {
    updateCurrentDraft((d) => {
      const nextRows = d.rows.map((r, idx) => {
        if (idx !== rowIndex) return r;
        const currentQty = parseFloat(r.qty);
        const qtyNum = !Number.isNaN(currentQty) && currentQty > 0 ? currentQty : 1;
        const total = qtyNum * prod.sellingRate;
        return {
          ...r,
          productCode: prod.code,
          productName: prod.name,
          modelNo: prod.modelNo,
          serialNo: prod.serialNo,
          rackNo: prod.rackNo,
          department: prod.category,
          qty: String(qtyNum),
          sellRate: String(prod.sellingRate),
          editableTotal: String(Number(total.toFixed(2))),
          manualTotalOverride: false,
          extraCols: {
            ...(r.extraCols || {}),
            productModelNo: prod.modelNo || "",
            productSerialNo: prod.serialNo || "",
            rackNo: prod.rackNo || "",
          },
        };
      });
      return {
        ...d,
        rackTableNo: d.rackTableNo || prod.rackNo || "",
        rows: nextRows,
        focusedRowIdx: rowIndex,
      };
    });
    setShowProductSuggestRow(null);
    setShowCatalogModal(false);
  };

  const handleRowFieldChange = (
    rowIndex: number,
    field: string,
    val: string
  ) => {
    updateCurrentDraft((d) => {
      const nextRows = d.rows.map((r, idx) => {
        if (idx !== rowIndex) return r;
        if (field === "productName") {
          return { ...r, productName: val };
        }
        if (field === "productModelNo" || field === "modelNo") {
          return {
            ...r,
            modelNo: val,
            extraCols: {
              ...(r.extraCols || {}),
              productModelNo: val,
            },
          };
        }
        if (field === "productSerialNo" || field === "serialNo") {
          return {
            ...r,
            serialNo: val,
            extraCols: {
              ...(r.extraCols || {}),
              productSerialNo: val,
            },
          };
        }
        if (field === "rackNo") {
          return {
            ...r,
            rackNo: val,
            extraCols: {
              ...(r.extraCols || {}),
              rackNo: val,
            },
          };
        }
        if (field === "department") {
          return { ...r, department: val };
        }
        if (field === "qty") {
          const q = parseFloat(val);
          const rate = parseFloat(r.sellRate) || 0;
          const nextEditable =
            !Number.isNaN(q) && r.sellRate.trim() !== ""
              ? String(Number((q * rate).toFixed(2)))
              : val.trim() === ""
                ? ""
                : r.editableTotal;
          return {
            ...r,
            qty: val,
            editableTotal: nextEditable,
            manualTotalOverride: false,
          };
        }
        if (field === "sellRate") {
          const rate = parseFloat(val);
          const q = parseFloat(r.qty) || (val.trim() !== "" ? 1 : 0);
          const nextQty = r.qty.trim() === "" && val.trim() !== "" ? "1" : r.qty;
          const nextEditable = !Number.isNaN(rate)
            ? String(Number((q * rate).toFixed(2)))
            : "";
          return {
            ...r,
            qty: nextQty,
            sellRate: val,
            editableTotal: nextEditable,
            manualTotalOverride: false,
          };
        }
        if (field === "editableTotal") {
          return {
            ...r,
            editableTotal: val,
            manualTotalOverride: true,
          };
        }
        return {
          ...r,
          extraCols: {
            ...(r.extraCols || {}),
            [field]: val,
          },
        };
      });
      return { ...d, rows: nextRows };
    });
  };

  // Save Invoice handler (returns true if saved, false if blocked by validation)
  const handleSaveInvoice = (
    openPrintAfterSave: boolean,
    mode: "a4" | "pos" = "a4"
  ): boolean => {
    const validItems = currentDraft.rows.filter(
      (r) => r.productName.trim() !== "" || getRowEffectiveTotal(r) !== 0
    );

    if (validItems.length === 0) {
      showToast("Please add at least 1 product!", "warning");
      return false;
    }

    // Authentic DevExpress validation when Total <= 0 (matching video 02:29–02:30)
    if (sumTotal <= 0) {
      setValidationErrorPopup({
        contextLabel: `"${currentDraft.memoNo || "Auto"}" Sell Invoice\n${currentDraft.tabId}`,
        errorMessage: '"Total" must be greater than "0".',
      });
      return false;
    }

    const generatedMemo =
      currentDraft.memoNo.trim() === "" || currentDraft.memoNo.trim().toLowerCase() === "auto"
        ? generateAutoMemoNo(currentDraft.dateIso, recentSavedSales)
        : currentDraft.memoNo.trim();

    const netTotal = totalWithVatComputed;
    const cashApplied = Math.min(netPayableBeforeCash, currentDraft.totalCashPaid);
    const totalPaid =
      currentDraft.deposit + ledgerPaidTotal + extraDigitalPaidTotal + cashApplied;
    const dueAmount = Math.max(0, netTotal - totalPaid);

    if (dueAmount > 0 && currentDraft.extraFields.customerCanHaveDue === false) {
      showToast(
        "Due balance is not allowed for this customer (Customer Can Have Due is unchecked)!",
        "warning"
      );
      return false;
    }

    const resolvedCustomerName =
      currentDraft.customerName.trim() !== ""
        ? currentDraft.customerName.trim()
        : "Walk In Customer";

    const resolvedPhone =
      currentDraft.customerMobile.trim() !== "" &&
      currentDraft.customerMobile.trim() !== "Walk In Customer"
        ? currentDraft.customerMobile.trim()
        : "";

    const saleObj: Sale = {
      id: "sale-" + Date.now(),
      databaseName: companyProfile.name,
      invoiceNo: generatedMemo,
      date: currentDraft.dateIso,
      customerName: resolvedCustomerName,
      customerPhone: resolvedPhone,
      customerAddress: currentDraft.customerAddress.trim(),
      rackTableNo: currentDraft.rackTableNo?.trim() || undefined,
      totalAmount: netTotal,
      status: dueAmount <= 0 ? "Paid" : "Unpaid",
      items: validItems.map((r) => {
        const q = parseFloat(r.qty) || 1;
        const lineTotal = getRowEffectiveTotal(r);
        const unitPrice = q !== 0 ? Number((lineTotal / q).toFixed(2)) : lineTotal;
        return {
          description: r.department
            ? `${r.productName || "Item"} [${r.department}]`
            : r.productName || "Item",
          modelNo: r.modelNo || r.extraCols?.productModelNo || "",
          serialNo: r.serialNo || r.extraCols?.productSerialNo || "",
          rackNo: r.rackNo || currentDraft.rackTableNo?.trim() || "",
          quantity: q,
          unitPrice,
        };
      }),
    };

    // Persist to astgd_sales
    try {
      const existingRaw = localStorage.getItem("astgd_sales");
      const existingSales: Sale[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem("astgd_sales", JSON.stringify([saleObj, ...existingSales]));
    } catch (err) {
      console.error("Failed saving astgd_sales", err);
    }

    // Update product stock quantities if matched by code
    const updatedCatalog = catalogProducts.map((prod) => {
      const soldQty = validItems
        .filter((r) => r.productCode === prod.code)
        .reduce((s, r) => s + (parseFloat(r.qty) || 0), 0);
      if (soldQty > 0) {
        return { ...prod, stockQty: Math.max(0, prod.stockQty - soldQty) };
      }
      return prod;
    });
    setCatalogProducts(updatedCatalog);
    localStorage.setItem("astgd_products", JSON.stringify(updatedCatalog));

    const combinedDiscountTotal = Number(
      (discountAmount + lessAmount + extraDiscountTotal).toFixed(2)
    );

    const historyEntry: AutoSellInvoiceSavePayload["historyEntry"] = {
      id: saleObj.id,
      invoiceNo: generatedMemo,
      date: currentDraft.dateIso,
      customerName: resolvedCustomerName,
      customerPhone: resolvedPhone,
      customerAddress: currentDraft.customerAddress.trim(),
      rackTableNo: currentDraft.rackTableNo?.trim() || undefined,
      subTotal: sumTotal,
      discount: combinedDiscountTotal,
      discountPercent,
      discountAmount,
      lessAmount,
      deposit: currentDraft.deposit,
      ledgerPaid: ledgerPaidTotal,
      cashPaid: currentDraft.totalCashPaid,
      changeAmount: changeCalculated,
      netTotal,
      paidTotal: totalPaid,
      dueAmount,
      notes: currentDraft.notes,
      items: validItems.map((r) => {
        const q = parseFloat(r.qty) || 1;
        const tot = getRowEffectiveTotal(r);
        return {
          description: r.productName || "Item",
          department: r.department || "General",
          modelNo: r.modelNo || r.extraCols?.productModelNo || "",
          serialNo: r.serialNo || r.extraCols?.productSerialNo || "",
          rackNo: r.rackNo || currentDraft.rackTableNo?.trim() || "",
          quantity: q,
          unitPrice: parseFloat(r.sellRate) || tot,
          total: tot,
        };
      }),
    };

    setLastSavedInvoice(historyEntry);
    setSavedNotificationCount((c) => c + 1);
    void archiveInvoiceToServerAndMaster(historyEntry);
    onInvoiceSaved?.({ sale: saleObj, historyEntry });

    // Reset current form cleanly into a fresh New Invoice with next auto memo number
    const existingForNextMemo = [
      saleObj,
      ...getMasterInvoiceList(),
      ...recentSavedSales,
    ];
    const freshNextDraft = createFreshDraft(currentDraft.tabId, existingForNextMemo);
    updateCurrentDraft(() => freshNextDraft);
    setShowProductSuggestRow(null);
    setShowCustomerSuggest(false);
    setOpenMenu(null);
    window.setTimeout(() => {
      const firstRowId = freshNextDraft.rows[0]?.id;
      if (firstRowId) {
        productInputRefs.current[firstRowId]?.focus();
      }
    }, 40);

    showToast(
      `Memo ${generatedMemo} saved (Total: ${netTotal.toFixed(2)}৳)! New invoice ready (${freshNextDraft.memoNo})`,
      "success"
    );

    if (openPrintAfterSave) {
      setPrintSource("saved");
      setPrintPreviewMode(mode);
    }
    return true;
  };

  // Inline Quick Purchase Submit
  const handleQuickPurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qpName.trim()) return;
    const qtyNum = Math.max(1, parseFloat(qpQty) || 1);
    const buyNum = Math.max(0, parseFloat(qpBuyRate) || 0);
    const sellNum = Math.max(0, parseFloat(qpSellRate) || 0);
    const itemCode = "QP-" + Math.floor(100 + Math.random() * 900);
    const finalModelNo = qpModelNo.trim() || `MDL-${itemCode}`;
    const finalSerialNo = qpSerialNo.trim() || `SN-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newProd: ProductItem = {
      id: "p-" + Date.now(),
      code: itemCode,
      name: qpName.trim(),
      bengaliName: qpName.trim(),
      modelNo: finalModelNo,
      serialNo: finalSerialNo,
      category: qpDept || "General",
      brand: "Quick Purchase",
      unit: "Pcs",
      stockQty: qtyNum,
      purchaseRate: buyNum,
      sellingRate: sellNum,
    };
    const nextCatalog = [newProd, ...catalogProducts];
    setCatalogProducts(nextCatalog);
    localStorage.setItem("astgd_products", JSON.stringify(nextCatalog));

    // Also insert into current active row or append
    const targetRowIdx = currentDraft.focusedRowIdx;
    const isTargetEmpty = !isRowTouched(currentDraft.rows[targetRowIdx]);
    if (isTargetEmpty) {
      handleSelectCatalogProductForRow(targetRowIdx, newProd);
    } else {
      const addedRow: SellLineItem = {
        id: "row-" + Date.now(),
        productCode: newProd.code,
        productName: newProd.name,
        modelNo: newProd.modelNo,
        serialNo: newProd.serialNo,
        department: newProd.category,
        qty: "1",
        sellRate: String(newProd.sellingRate),
        editableTotal: String(newProd.sellingRate),
        manualTotalOverride: false,
        extraCols: {
          productModelNo: newProd.modelNo,
          productSerialNo: newProd.serialNo,
        },
      };
      updateCurrentDraft((d) => ({
        ...d,
        rows: [...d.rows, addedRow],
        focusedRowIdx: d.rows.length,
      }));
    }

    setQpName("");
    setQpModelNo("");
    setQpSerialNo("");
    setShowInlineQuickPurchase(false);
    showToast(`Quick Purchase "${newProd.name}" (Model: ${newProd.modelNo}, Serial: ${newProd.serialNo}) added to stock and invoice!`, "success");
  };

  // Inline Quick Return Submit
  const handleQuickReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrProductName.trim()) return;
    const q = Math.max(1, parseFloat(qrQty) || 1);
    const r = Math.max(0, parseFloat(qrRate) || 0);
    const credit = q * r;

    // Save into astgd_product_returns
    try {
      const saved = localStorage.getItem("astgd_product_returns");
      const existing: ProductReturnItem[] = saved ? JSON.parse(saved) : INITIAL_PRODUCT_RETURNS;
      const newRet: ProductReturnItem = {
        id: "ret-" + Date.now(),
        returnNo: "RET-" + Math.floor(1000 + Math.random() * 9000),
        returnType: "Customer Return",
        actionType: "Credit Note",
        customerName: currentDraft.customerName.trim() || "Walk In Customer",
        invoiceNo: currentDraft.memoNo,
        itemDescription: qrProductName.trim(),
        quantityReturned: `${q}`,
        refundOrCreditAmount: credit,
        returnReason: qrReason,
        returnDate: currentDraft.dateIso,
        status: "Credit Approved",
      };
      localStorage.setItem("astgd_product_returns", JSON.stringify([newRet, ...existing]));
    } catch {
      // ignore storage error
    }

    // Add negative return adjustment line to current invoice
    const returnLine: SellLineItem = {
      id: "row-ret-" + Date.now(),
      productName: `[Return] ${qrProductName.trim()}`,
      department: "Return Adjust",
      qty: String(-q),
      sellRate: String(r),
      editableTotal: String(-credit),
      manualTotalOverride: false,
    };

    updateCurrentDraft((d) => {
      const nonEmpty = d.rows.filter(isRowTouched);
      const nextRows = nonEmpty.length > 0 ? [...nonEmpty, returnLine] : [returnLine];
      return {
        ...d,
        rows: nextRows,
        focusedRowIdx: nextRows.length - 1,
      };
    });

    setQrProductName("");
    setShowInlineQuickReturn(false);
    showToast(`Quick Return (-${credit.toFixed(2)}৳) adjusted in invoice!`, "success");
  };

  // Referrals handlers
  const sortedReferrals = useMemo(() => {
    const list = [...currentDraft.referrals];
    if (list.length <= 1) return list;
    return list.sort((a, b) =>
      referralSortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [currentDraft.referrals, referralSortAsc]);

  const addReferralRow = (preset?: { name: string; mobile: string }) => {
    updateCurrentDraft((d) => ({
      ...d,
      referrals: [
        ...d.referrals,
        {
          id: "ref-" + Math.random().toString(36).slice(2, 8),
          name: preset?.name || "",
          mobile: preset?.mobile || "",
        },
      ],
      selectedReferralIdx: d.referrals.length,
    }));
  };

  const deleteReferralRow = () => {
    updateCurrentDraft((d) => {
      if (d.referrals.length === 0) return d;
      const next = d.referrals.filter((_, i) => i !== d.selectedReferralIdx);
      return {
        ...d,
        referrals: next,
        selectedReferralIdx: Math.max(0, next.length - 1),
      };
    });
  };

  // Ledgers handlers
  const addLedgerRow = () => {
    updateCurrentDraft((d) => ({
      ...d,
      ledgers: [
        ...d.ledgers,
        {
          id: "ldg-" + Math.random().toString(36).slice(2, 8),
          ledger: "Cash in Hand",
          amount: "",
        },
      ],
      selectedLedgerIdx: d.ledgers.length,
    }));
  };

  const deleteLedgerRow = () => {
    updateCurrentDraft((d) => {
      if (d.ledgers.length <= 1) {
        return {
          ...d,
          ledgers: [{ id: "ldg-init", ledger: "", amount: "" }],
          selectedLedgerIdx: 0,
        };
      }
      const next = d.ledgers.filter((_, i) => i !== d.selectedLedgerIdx);
      return {
        ...d,
        ledgers: next,
        selectedLedgerIdx: Math.max(0, next.length - 1),
      };
    });
  };

  // Filtered autocomplete lists
  const activeRowQuery =
    currentDraft.rows[currentDraft.focusedRowIdx]?.productName.toLowerCase().trim() || "";
  const filteredProductsForRow = useMemo(() => {
    if (!activeRowQuery) return catalogProducts.slice(0, 8);
    return catalogProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(activeRowQuery) ||
          p.bengaliName.includes(activeRowQuery) ||
          p.code.toLowerCase().includes(activeRowQuery) ||
          p.category.toLowerCase().includes(activeRowQuery) ||
          (p.modelNo && p.modelNo.toLowerCase().includes(activeRowQuery)) ||
          (p.serialNo && p.serialNo.toLowerCase().includes(activeRowQuery))
      )
      .slice(0, 8);
  }, [catalogProducts, activeRowQuery]);

  const filteredModalProducts = useMemo(() => {
    const q = catalogSearch.toLowerCase().trim();
    if (!q) return catalogProducts;
    return catalogProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.bengaliName.includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.modelNo && p.modelNo.toLowerCase().includes(q)) ||
        (p.serialNo && p.serialNo.toLowerCase().includes(q))
    );
  }, [catalogProducts, catalogSearch]);

  const filteredCustomers = useMemo(() => {
    const q = currentDraft.customerName.toLowerCase().trim();
    if (!q) return customers.slice(0, 6);
    return customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.bengaliName && c.bengaliName.includes(q)) ||
          c.phone.includes(q)
      )
      .slice(0, 6);
  }, [customers, currentDraft.customerName]);

  // Recent saved sales for notification drawer
  const recentSavedSales = useMemo<Sale[]>(() => {
    try {
      const raw = localStorage.getItem("astgd_sales");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }, [savedNotificationCount, showSavedListDrawer]);

  const hasUnsavedChangesInDraft = (draft: InvoiceTabDraft): boolean => {
    if (draft.memoNo !== "Auto" && lastSavedInvoice?.invoiceNo === draft.memoNo) {
      return false;
    }
    return (
      draft.rows.some(isRowTouched) ||
      draft.customerName.trim() !== "" ||
      draft.customerAddress.trim() !== "" ||
      draft.notes.trim() !== "" ||
      draft.discount > 0 ||
      (draft.lessAmount || 0) > 0 ||
      draft.deposit > 0 ||
      draft.totalCashPaid > 0
    );
  };

  // Close tab handler with "Do you want to save changes?" prompt (VIDEO 02:32)
  const handleCloseTab = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetDraft = tabs[idx];
    if (targetDraft && hasUnsavedChangesInDraft(targetDraft)) {
      setConfirmDialogState({
        kind: "unsavedClose",
        closeTarget: tabs.length <= 1 ? "home" : { tabIdx: idx },
      });
      return;
    }
    if (tabs.length <= 1) {
      onCloseToHome();
      return;
    }
    const nextTabs = tabs.filter((_, i) => i !== idx);
    setTabs(nextTabs);
    setActiveTabIdx(Math.min(activeTabIdx, nextTabs.length - 1));
  };

  const handleRequestCloseWindow = () => {
    if (hasUnsavedChangesInDraft(currentDraft)) {
      setConfirmDialogState({ kind: "unsavedClose", closeTarget: "home" });
      return;
    }
    onCloseToHome();
  };

  const handleOpenNewInvoiceTab = () => {
    const newDraft = createFreshDraft();
    setTabs((prev) => [...prev, newDraft]);
    setActiveTabIdx(tabs.length);
    setOpenMenu(null);
  };

  // Current preview data (either saved invoice right after Save & Print, or current draft)
  const previewData = useMemo(() => {
    if (printSource === "saved" && lastSavedInvoice) {
      return {
        invoiceNo: lastSavedInvoice.invoiceNo,
        date: formatDateDdMmYyyy(lastSavedInvoice.date),
        customerName: lastSavedInvoice.customerName,
        customerMobile: lastSavedInvoice.customerPhone || "Walk In Customer",
        customerAddress: lastSavedInvoice.customerAddress || "—",
        rackTableNo: lastSavedInvoice.rackTableNo || "—",
        subTotal: lastSavedInvoice.subTotal,
        discount: lastSavedInvoice.discount,
        discountPercent: lastSavedInvoice.discountPercent || 0,
        discountAmount: lastSavedInvoice.discountAmount || 0,
        lessAmount: lastSavedInvoice.lessAmount || 0,
        deposit: lastSavedInvoice.deposit,
        ledgerPaid: lastSavedInvoice.ledgerPaid,
        cashPaid: lastSavedInvoice.cashPaid,
        changeAmount: lastSavedInvoice.changeAmount,
        netTotal: lastSavedInvoice.netTotal,
        dueAmount: lastSavedInvoice.dueAmount,
        notes: lastSavedInvoice.notes,
        items: lastSavedInvoice.items.map((it) => ({
          description: it.description,
          modelNo: it.modelNo || "",
          serialNo: it.serialNo || "",
          rackNo: it.rackNo || lastSavedInvoice.rackTableNo || "",
          department: it.department || "—",
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          total: it.total,
        })),
      };
    }

    const validRows = currentDraft.rows.filter(isRowTouched);
    const netTotal = totalWithVatComputed;
    const cashApplied = Math.min(netPayableBeforeCash, currentDraft.totalCashPaid);
    const paidTotal =
      currentDraft.deposit + ledgerPaidTotal + extraDigitalPaidTotal + cashApplied;
    return {
      invoiceNo:
        currentDraft.memoNo === "Auto"
          ? lastSavedInvoice?.invoiceNo || "AUTO-PREVIEW"
          : currentDraft.memoNo,
      date: formatDateDdMmYyyy(currentDraft.dateIso),
      customerName: currentDraft.customerName.trim() || "Walk In Customer",
      customerMobile: currentDraft.customerMobile.trim() || "Walk In Customer",
      customerAddress: currentDraft.customerAddress.trim() || "—",
      rackTableNo: currentDraft.rackTableNo?.trim() || "—",
      subTotal: sumTotal,
      discount: discountAmount + lessAmount + extraDiscountTotal,
      discountPercent,
      discountAmount,
      lessAmount,
      deposit: currentDraft.deposit,
      ledgerPaid: ledgerPaidTotal + extraDigitalPaidTotal,
      cashPaid: currentDraft.totalCashPaid,
      changeAmount: changeCalculated,
      netTotal,
      dueAmount: Math.max(0, netTotal - paidTotal),
      notes: currentDraft.notes,
      items: validRows.map((r) => ({
        description: r.productName || "Item",
        modelNo: r.modelNo || r.extraCols?.productModelNo || "",
        serialNo: r.serialNo || r.extraCols?.productSerialNo || "",
        rackNo: r.rackNo || currentDraft.rackTableNo?.trim() || "",
        department: r.department || "—",
        quantity: parseFloat(r.qty) || 1,
        unitPrice: parseFloat(r.sellRate) || getRowEffectiveTotal(r),
        total: getRowEffectiveTotal(r),
      })),
    };
  }, [
    printSource,
    currentDraft,
    sumTotal,
    totalWithVatComputed,
    discountPercent,
    discountAmount,
    lessAmount,
    extraDiscountTotal,
    extraDigitalPaidTotal,
    netPayableBeforeCash,
    ledgerPaidTotal,
    changeCalculated,
    lastSavedInvoice,
  ]);

  // Sorted & filtered row indices for Sell Records grid
  const displayedRowIndices = useMemo(() => {
    let indices = currentDraft.rows.map((_, idx) => idx);
    const fq = findPanelQuery.toLowerCase().trim();
    if (fq) {
      indices = indices.filter((idx) => {
        const r = currentDraft.rows[idx];
        if (!isRowTouched(r) && idx === currentDraft.rows.length - 1) return true;
        return (
          r.productName.toLowerCase().includes(fq) ||
          r.department.toLowerCase().includes(fq) ||
          r.qty.toLowerCase().includes(fq)
        );
      });
    }
    const activeColFilterEntries = (
      Object.entries(colFilters) as [string, string][]
    ).filter(([, v]) => v.trim() !== "");
    if (activeColFilterEntries.length > 0) {
      indices = indices.filter((idx) => {
        const r = currentDraft.rows[idx];
        return activeColFilterEntries.every(([cId, val]) =>
          getCellDisplayValue(r, cId)
            .toLowerCase()
            .includes(val.toLowerCase().trim())
        );
      });
    }
    if (gridSort) {
      const { colId, dir } = gridSort;
      indices = [...indices].sort((ia, ib) => {
        const ra = currentDraft.rows[ia];
        const rb = currentDraft.rows[ib];
        if (!isRowTouched(ra)) return 1;
        if (!isRowTouched(rb)) return -1;
        const va = getCellDisplayValue(ra, colId);
        const vb = getCellDisplayValue(rb, colId);
        const na = parseFloat(va);
        const nb = parseFloat(vb);
        if (!Number.isNaN(na) && !Number.isNaN(nb)) {
          return dir === "asc" ? na - nb : nb - na;
        }
        return dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      });
    }
    return indices;
  }, [currentDraft.rows, findPanelQuery, colFilters, gridSort]);

  const openCoordContextMenu = (
    e: React.MouseEvent,
    setter: (pos: { xPct: number; yPct: number }) => void
  ) => {
    e.preventDefault();
    e.stopPropagation();
    closeAllContextMenus();
    const vw = Math.max(window.innerWidth, 320);
    const vh = Math.max(window.innerHeight, 320);
    setter({
      xPct: Math.max(2, Math.min(90, (e.clientX / vw) * 100)),
      yPct: Math.max(4, Math.min(86, (e.clientY / vh) * 100)),
    });
  };

  return (
    <div
      className="flex flex-col w-full min-h-[calc(100vh-56px)] bg-[#cbdcf2] text-[#111827] font-sans select-none border border-[#8db2e3]"
      onClick={() => {
        if (openMenu) setOpenMenu(null);
        closeAllContextMenus();
        if (activeLookupFieldId) setActiveLookupFieldId(null);
        if (showProductSuggestRow !== null) setShowProductSuggestRow(null);
      }}
    >
      {/* ============================================================ */}
      {/* 1. TOP MDI TAB BAR: [ ⊞ Home ] [ $ Auto - Sell Invoice × ]   */}
      {/* ============================================================ */}
      <div className="flex items-end justify-between px-1 pt-1 bg-gradient-to-b from-[#d8e7f8] to-[#bcd4ef] border-b border-[#8db2e3] shrink-0">
        <div className="flex items-end gap-0.5 overflow-x-auto">
          {/* Home Tab */}
          <button
            type="button"
            onClick={handleRequestCloseWindow}
            title="Back to Sales Home"
            className="flex items-center gap-1.5 px-2.5 py-1 text-[12px] text-[#1e3a5f] bg-gradient-to-b from-[#dfecfa] to-[#c5dbf3] hover:from-[#eef5fd] hover:to-[#d7e7f9] border-t border-x border-[#8db2e3] rounded-t-[2px] cursor-pointer transition-colors"
          >
            <span className="grid grid-cols-2 gap-[1px] w-3 h-3 p-[1px] bg-white border border-[#7aa3d9]">
              <span className="bg-[#f59e0b]" />
              <span className="bg-[#10b981]" />
              <span className="bg-[#3b82f6]" />
              <span className="bg-[#ef4444]" />
            </span>
            <span>Home</span>
          </button>

          {/* Active / Open Sell Invoice Tabs */}
          {tabs.map((tab, idx) => {
            const isTabActive = idx === activeTabIdx;
            const tabTitle = `${tab.memoNo || "Auto"} - Sell Invoice`;
            return (
              <div
                key={tab.tabId}
                onClick={() => setActiveTabIdx(idx)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 text-[12px] rounded-t-[2px] border-t border-x border-[#8db2e3] cursor-pointer",
                  isTabActive
                    ? "bg-[#f4f8fe] text-[#0f172a] font-medium -mb-px pb-[5px] border-t-2 border-t-[#5b9bd5] z-10"
                    : "bg-[#cde0f5] text-[#1e3a5f] hover:bg-[#ddeafa]"
                )}
              >
                <span className="w-3.5 h-3.5 rounded-[1px] bg-[#ecfdf5] border border-[#16a34a]/60 flex items-center justify-center text-[#15803d]">
                  <DollarSign size={10} strokeWidth={2.8} />
                </span>
                <span className="whitespace-nowrap">{tabTitle}</span>
                <button
                  type="button"
                  onClick={(e) => handleCloseTab(idx, e)}
                  title="Close Tab"
                  className="ml-1 w-3.5 h-3.5 flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] transition-colors cursor-pointer"
                >
                  <X size={9} strokeWidth={2.5} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Far Right Tab Controls */}
        <div
          className="flex items-center gap-0.5 pb-1 pr-1 relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === "tabMenu" ? null : "tabMenu")}
            title="Tab Options / Open New Invoice Tab"
            className="w-4 h-4 flex items-center justify-center text-[#1e3a5f] hover:bg-[#d8e7f8] border border-transparent hover:border-[#8db2e3] cursor-pointer"
          >
            <ChevronDown size={11} />
          </button>
          <button
            type="button"
            onClick={handleRequestCloseWindow}
            title="Close Window"
            className="w-4 h-4 flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] cursor-pointer"
          >
            <X size={10} strokeWidth={2.5} />
          </button>

          {openMenu === "tabMenu" && (
            <div className="absolute right-0 top-6 w-52 bg-white border border-[#8db2e3] shadow-lg z-50 py-1 text-[12px] text-[#0f172a]">
              <button
                type="button"
                onClick={handleOpenNewInvoiceTab}
                className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 cursor-pointer"
              >
                <Plus size={13} className="text-[#15803d]" />
                <span>+ New Sell Invoice Tab</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  setIsCustomizingLayout(true);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 border-t border-[#e2ecf9] cursor-pointer"
              >
                <Wrench size={13} className="text-[#1e293b]" />
                <span>Customize Layout</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  handleResetLayout();
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw size={13} className="text-[#d9480f]" />
                <span>Reset Layout</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  handleRequestCloseWindow();
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 cursor-pointer border-t border-[#e2ecf9]"
              >
                <LayoutGrid size={13} className="text-[#1d4ed8]" />
                <span>Back to Sales Options</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. MAIN WORKSPACE SPLIT: LEFT (Sell Records) + RIGHT SIDEBAR */}
      {/* ============================================================ */}
      <div className="flex-1 flex flex-col lg:flex-row bg-[#dce8f7] min-h-0">
        {/* ---------------------------------------------------------- */}
        {/* LEFT PANE: TOP CUSTOMIZABLE FIELDS + SELL RECORDS          */}
        {/* ---------------------------------------------------------- */}
        <div
          onContextMenu={(e) => {
            if (e.target === e.currentTarget) handleOpenContextMenu(e);
          }}
          className="flex-1 flex flex-col min-w-0 p-1 lg:pr-0.5"
        >
          {/* Left-Top Customizable Fields Zone (e.g. _serialNo:, Serial No: above Sell Records — VIDEO 00:34 & 02:50) */}
          {(isCustomizingLayout || (layoutState.leftTopRows || []).length > 0) && (
            <div
              onContextMenu={(e) => handleOpenContextMenu(e)}
              onDragOver={(e) => {
                if (!isCustomizingLayout || !activeDragSource) return;
                e.preventDefault();
                setIsLeftTopDropOver("__append__");
              }}
              onDragLeave={() => setIsLeftTopDropOver(null)}
              onDrop={(e) => {
                if (!isCustomizingLayout || !activeDragSource) return;
                e.preventDefault();
                e.stopPropagation();
                handleDropOnLeftTopPane();
              }}
              className={cn(
                "mb-1 flex flex-col gap-1 relative",
                isCustomizingLayout &&
                  (layoutState.leftTopRows || []).length === 0 &&
                  "min-h-[14px] border border-dashed border-[#8db2e3] bg-[#d3e4f8]/60",
                isLeftTopDropOver === "__append__" &&
                  "border-t-4 border-t-[#2563eb] bg-[#cfe3fb]/70"
              )}
            >
              {(layoutState.leftTopRows || []).map((ltRow) =>
                ltRow.cells.map((ltCell) => {
                  const isSel =
                    isCustomizingLayout && selectedFormCellId === ltCell.cellId;
                  const fDef =
                    ltCell.type === "field"
                      ? ALL_SELL_INVOICE_FIELD_MAP[ltCell.fieldId]
                      : null;
                  const labelStr =
                    ltCell.customLabel ||
                    fDef?.label ||
                    (ltCell.type === "structural"
                      ? ltCell.customText || ltCell.structuralType
                      : "Item:");
                  const fieldId = ltCell.type === "field" ? ltCell.fieldId : "";
                  const valStr = fieldId
                    ? String(currentDraft.extraFields[fieldId] ?? "")
                    : "";

                  return (
                    <div
                      key={ltCell.cellId}
                      draggable={isCustomizingLayout && renamingCellId !== ltCell.cellId}
                      onDragStart={(e) => {
                        if (!isCustomizingLayout) return;
                        e.stopPropagation();
                        e.dataTransfer.effectAllowed = "move";
                        setActiveDragSource({
                          kind: "leftTopFormCell",
                          rowId: ltRow.rowId,
                          cellId: ltCell.cellId,
                        });
                      }}
                      onDragEnd={() => {
                        setActiveDragSource(null);
                        setIsLeftTopDropOver(null);
                      }}
                      onDragOver={(e) => {
                        if (!isCustomizingLayout || !activeDragSource) return;
                        e.preventDefault();
                        e.stopPropagation();
                        setIsLeftTopDropOver(ltRow.rowId);
                      }}
                      onDrop={(e) => {
                        if (!isCustomizingLayout || !activeDragSource) return;
                        e.preventDefault();
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        const mode =
                          e.clientY - rect.top < rect.height / 2 ? "before" : "after";
                        handleDropOnLeftTopPane(ltRow.rowId, mode);
                      }}
                      onClick={(e) => {
                        if (isCustomizingLayout) {
                          e.stopPropagation();
                          setSelectedFormCellId(ltCell.cellId);
                        }
                      }}
                      onContextMenu={(e) =>
                        handleOpenContextMenu(e, ltRow.rowId, ltCell.cellId)
                      }
                      className={cn(
                        "flex items-center gap-2 px-1 py-0.5 relative",
                        isCustomizingLayout &&
                          "border border-[#9db9df] bg-[#dbe9f9]/75 cursor-grab active:cursor-grabbing",
                        isSel && "border-[#2563eb] ring-1 ring-[#3b82f6] bg-[#cfe3fb]",
                        isLeftTopDropOver === ltRow.rowId &&
                          "border-t-2 border-t-[#2563eb]"
                      )}
                    >
                      {!ltCell.hideText && (
                        <label
                          onContextMenu={(e) =>
                            handleOpenContextMenu(e, ltRow.rowId, ltCell.cellId)
                          }
                          className="w-[82px] shrink-0 text-[12px] text-[#111827] truncate"
                        >
                          {labelStr}
                        </label>
                      )}
                      {ltCell.type === "field" ? (
                        <input
                          type="text"
                          readOnly={isCustomizingLayout}
                          value={valStr}
                          onContextMenu={(e) => {
                            if (!isCustomizingLayout) {
                              // Allow native browser Edit context menu (Undo/Cut/Copy/Paste/Select All) inside input (VIDEO 03:22)
                              e.stopPropagation();
                            }
                          }}
                          onChange={(e) => setExtraFieldValue(fieldId, e.target.value)}
                          className="flex-1 h-[22px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] focus:outline-none"
                        />
                      ) : (
                        <div className="flex-1 h-[18px] border-b border-[#9ebce0]" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Main Bordered Sell Records Frame */}
          <div className="flex-1 flex flex-col bg-white border border-[#8db2e3] min-h-[460px]">
            {/* Section Title Bar: Sell Records (Right-click opens Customize Layout / Reset Layout, Drop zone in customize mode) */}
            <div
              onContextMenu={(e) => handleOpenContextMenu(e)}
              onDragOver={(e) => {
                if (!isCustomizingLayout || !activeDragSource) return;
                e.preventDefault();
                setIsLeftTopDropOver("__title__");
              }}
              onDragLeave={() => setIsLeftTopDropOver(null)}
              onDrop={(e) => {
                if (!isCustomizingLayout || !activeDragSource) return;
                e.preventDefault();
                handleDropOnLeftTopPane();
              }}
              className={cn(
                "h-[24px] px-2 flex items-center justify-between bg-gradient-to-b from-[#e4f0fd] via-[#c7ddf5] to-[#b8d3f1] border-b border-[#8db2e3] shrink-0",
                isLeftTopDropOver === "__title__" && "border-t-4 border-t-[#2563eb]"
              )}
            >
              <div className="flex items-center gap-1.5">
                <TrendingUp size={13} className="text-[#16a34a]" strokeWidth={2.5} />
                <span className="text-[12px] font-medium text-[#0d2b5e]">Sell Records</span>
              </div>
              <div className="flex items-center gap-2">
                {!showSellRecordsToolbar && (
                  <button
                    type="button"
                    onClick={() =>
                      setToolbars((prev) =>
                        prev.map((t) =>
                          t.id === "main" ? { ...t, visible: true } : t
                        )
                      )
                    }
                    className="text-[10.5px] text-[#1d4ed8] hover:underline cursor-pointer"
                  >
                    Show Toolbar
                  </button>
                )}
                {statusType !== "idle" && (
                  <div
                    className={cn(
                      "text-[11px] font-semibold px-2 py-0.5 flex items-center gap-1",
                      statusType === "success" ? "text-[#15803d]" : "text-[#b45309]"
                    )}
                  >
                    <Check size={12} />
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Expanded Command Categories Strip when Bar Customization Dialog is Open (VIDEO 01:24–01:32 & 04:10) */}
            {showBarCustomizeModal && <ExpandedCustomizationCategoryStrip />}

            {/* Custom User-Created Toolbars (e.g. Custom 1, Custom 2 from Bar Customization) */}
            {toolbars
              .filter((tb) => !tb.builtIn && tb.visible)
              .map((tb) => (
                <div
                  key={tb.id}
                  onContextMenu={(e) => openCoordContextMenu(e, setToolbarMenuPos)}
                  className="h-[24px] px-2 flex items-center justify-between bg-gradient-to-b from-[#eef5fd] to-[#d5e5f8] border-b border-[#9cbbe3] text-[11px] text-[#1e3a5f]"
                >
                  <span>{tb.name}</span>
                  <span className="text-[10px] text-[#64748b]">Custom Toolbar</span>
                </div>
              ))}

            {/* Action Toolbar Strip (Right-click shows [✓] Toolbar | Customize... — VIDEO 00:01, 01:23, 04:09) */}
            {showSellRecordsToolbar && (
              <div
                className="h-[30px] px-1.5 flex items-center gap-1 bg-gradient-to-b from-[#f2f7fe] to-[#d7e6f8] border-b border-[#9cbbe3] shrink-0 flex-wrap"
                onClick={(e) => e.stopPropagation()}
                onContextMenu={(e) => openCoordContextMenu(e, setToolbarMenuPos)}
              >
                {/* 1. New Row */}
                <button
                  type="button"
                  onClick={handleAddRow}
                  title="Add New Product Row"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#334155] cursor-pointer"
                >
                  <FilePlus2 size={14} />
                </button>

                {/* 2. Delete Row (opens Delete confirmation when row has data — VIDEO 01:55) */}
                <button
                  type="button"
                  onClick={requestDeleteSelectedRow}
                  title="Delete Selected Row (Ctrl+D)"
                  className="p-1 hover:bg-[#fee2e2] active:bg-[#fecaca] border border-transparent hover:border-[#f87171] rounded-[2px] text-[#64748b] hover:text-[#dc2626] cursor-pointer"
                >
                  <X size={14} strokeWidth={2.2} />
                </button>

                {/* 3. Save Invoice */}
                <button
                  type="button"
                  onClick={() => handleSaveInvoice(false)}
                  title="Save Invoice (Ctrl+S)"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#1e3a8a] cursor-pointer"
                >
                  <Save size={14} />
                </button>

                {/* 4. Save & Export / Print Preview */}
                <button
                  type="button"
                  onClick={() => handleSaveInvoice(true, "a4")}
                  title="Save & Print Invoice"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#334155] cursor-pointer"
                >
                  <Share size={14} />
                </button>

                {/* 5. Reset / Clear All */}
                <button
                  type="button"
                  onClick={handleResetForm}
                  title="Clear Form / Reset New Memo"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#059669] cursor-pointer"
                >
                  <LayoutGrid size={14} />
                </button>

                {/* 6. Move Row Up */}
                <button
                  type="button"
                  onClick={() => handleMoveRow(-1)}
                  title="Move Row Up"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#475569] cursor-pointer"
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-[#94a3b8] text-white flex items-center justify-center">
                    <ArrowUp size={10} strokeWidth={3} />
                  </span>
                </button>

                {/* 7. Move Row Down */}
                <button
                  type="button"
                  onClick={() => handleMoveRow(1)}
                  title="Move Row Down"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#475569] cursor-pointer"
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-[#94a3b8] text-white flex items-center justify-center">
                    <ArrowDown size={10} strokeWidth={3} />
                  </span>
                </button>

                <span className="h-4 w-px bg-[#9cbbe3] mx-0.5" />

                {/* 8. Quick Purchase Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu(openMenu === "quickPurchase" ? null : "quickPurchase")
                    }
                    className="px-1.5 py-0.5 hover:bg-[#c5dcf7] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[12px] text-[#0d2b5e] flex items-center gap-1 cursor-pointer"
                  >
                    <span>Quick Purchase</span>
                    <ChevronDown size={11} />
                  </button>
                  {openMenu === "quickPurchase" && (
                    <div className="absolute left-0 top-6 w-56 bg-white border border-[#8db2e3] shadow-lg z-50 py-1 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setShowInlineQuickPurchase(true);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 text-[#0f172a] cursor-pointer"
                      >
                        <ShoppingBag size={13} className="text-[#16a34a]" />
                        <span>Instant Stock-In &amp; Add to Bill</span>
                      </button>
                      {onNavigateQuickPurchase && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            onNavigateQuickPurchase();
                          }}
                          className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 text-[#0f172a] border-t border-[#e2ecf9] cursor-pointer"
                        >
                          <FileText size={13} className="text-[#1d4ed8]" />
                          <span>Open Full Purchase Memo</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* 9. Quick Return Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu(openMenu === "quickReturn" ? null : "quickReturn")
                    }
                    className="px-1.5 py-0.5 hover:bg-[#c5dcf7] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[12px] text-[#0d2b5e] flex items-center gap-1 cursor-pointer"
                  >
                    <span>Quick Return</span>
                    <ChevronDown size={11} />
                  </button>
                  {openMenu === "quickReturn" && (
                    <div className="absolute left-0 top-6 w-56 bg-white border border-[#8db2e3] shadow-lg z-50 py-1 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setShowInlineQuickReturn(true);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 text-[#0f172a] cursor-pointer"
                      >
                        <RotateCcw size={13} className="text-[#e11d48]" />
                        <span>Return / Exchange Adjustment</span>
                      </button>
                      {onNavigateQuickReturn && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenu(null);
                            onNavigateQuickReturn();
                          }}
                          className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 text-[#0f172a] border-t border-[#e2ecf9] cursor-pointer"
                        >
                          <FileText size={13} className="text-[#1d4ed8]" />
                          <span>Open Full Return Form</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* 10. Print / Receipt Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu(openMenu === "printMenu" ? null : "printMenu")
                    }
                    title="Print / Memo Preview"
                    className="px-1.5 py-0.5 hover:bg-[#c5dcf7] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#0f172a] flex items-center gap-0.5 cursor-pointer"
                  >
                    <Printer size={14} />
                    <ChevronDown size={10} />
                  </button>
                  {openMenu === "printMenu" && (
                    <div className="absolute left-0 top-6 w-56 bg-white border border-[#8db2e3] shadow-lg z-50 py-1 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setPrintSource("draft");
                          setPrintPreviewMode("a4");
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 cursor-pointer"
                      >
                        <Printer size={13} className="text-[#1d4ed8]" />
                        <span>Print Preview (A4 Cash Memo)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setPrintSource("draft");
                          setPrintPreviewMode("pos");
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 cursor-pointer"
                      >
                        <FileText size={13} className="text-[#15803d]" />
                        <span>POS Receipt Preview (80mm)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          handleSaveInvoice(true, "a4");
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-[#dcebfa] flex items-center gap-2 border-t border-[#e2ecf9] font-semibold text-[#0d2b5e] cursor-pointer"
                      >
                        <Save size={13} className="text-[#16a34a]" />
                        <span>Save &amp; Print Invoice</span>
                      </button>
                    </div>
                  )}
                </div>

                <span className="h-4 w-px bg-[#9cbbe3] mx-0.5" />

                {/* 11. Product Search / Catalog Lookup */}
                <button
                  type="button"
                  onClick={() => setShowCatalogModal(true)}
                  title="Search Product Catalog"
                  className="p-1 hover:bg-[#c5dcf7] active:bg-[#b0cef2] border border-transparent hover:border-[#8db2e3] rounded-[2px] text-[#0f172a] cursor-pointer"
                >
                  <FileSearch size={14} />
                </button>
              </div>
            )}

            {/* Optional Group By Box (from Column Header -> Show Group By Box) */}
            {(showGroupByBox || groupedByColId) && (
              <div className="px-2.5 py-1.5 bg-[#dce8f7] border-b border-[#8db2e3] flex items-center justify-between text-[11.5px] text-[#475569]">
                {groupedByColId ? (
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-gradient-to-b from-[#eaf3fd] to-[#bfd7f2] border border-[#7aa3d9] text-[#0d2b5e] font-semibold flex items-center gap-1.5">
                      <span>
                        {SELL_GRID_COLUMN_MAP[groupedByColId]?.label || groupedByColId}
                      </span>
                      <button
                        type="button"
                        onClick={() => setGroupedByColId(null)}
                        className="hover:text-[#dc2626] cursor-pointer"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  </div>
                ) : (
                  <span>Drag a column header here to group by that column</span>
                )}
              </div>
            )}

            {/* Optional Find Panel (from Column Header -> Show Find Panel) */}
            {showFindPanel && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-1 bg-[#e6f0fc] border-b border-[#8db2e3] flex items-center gap-1.5"
              >
                <div className="flex items-center flex-1 max-w-xs h-[23px] bg-white border border-[#8db2e3] px-1.5">
                  <input
                    type="text"
                    value={findPanelQuery}
                    onChange={(e) => setFindPanelQuery(e.target.value)}
                    placeholder="Enter text to search..."
                    className="flex-1 min-w-0 text-[11.5px] bg-transparent focus:outline-none"
                  />
                  {findPanelQuery && (
                    <button
                      type="button"
                      onClick={() => setFindPanelQuery("")}
                      className="text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setFindPanelQuery("")}
                  className="px-2.5 h-[23px] bg-white border border-[#8db2e3] text-[11.5px] hover:bg-[#dcebfa] cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFindPanel(false);
                    setFindPanelQuery("");
                  }}
                  className="ml-auto p-0.5 text-[#475569] hover:text-[#dc2626] cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
            )}

            {/* Dynamic Columns Line Items Grid + White Canvas */}
            <div
              className="flex-1 flex flex-col bg-white overflow-x-auto relative"
              onContextMenu={(e) => openCoordContextMenu(e, setGridBodyMenuPos)}
              onDoubleClick={(e) => {
                if (e.target === e.currentTarget) {
                  const lastRow = currentDraft.rows[currentDraft.rows.length - 1];
                  if (lastRow && isRowTouched(lastRow)) {
                    handleAddRow();
                  }
                }
              }}
            >
              <table className="w-full border-collapse table-fixed min-w-[680px]">
                <thead>
                  <tr
                    onDragOver={(e) => {
                      if (draggingChooserColId) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      const colId =
                        e.dataTransfer.getData("text/sell-chooser-col") ||
                        draggingChooserColId;
                      if (colId && !visibleGridColIds.includes(colId)) {
                        e.preventDefault();
                        setVisibleGridColIds((prev) => [...prev, colId]);
                        setDraggingChooserColId(null);
                      }
                    }}
                    className={cn(
                      "h-[26px] bg-gradient-to-b from-[#dce9f9] via-[#bfd6f2] to-[#aec9ec] border-b border-[#8db2e3] text-left text-[13px] font-bold text-[#0d2b5e]",
                      draggingChooserColId && "ring-2 ring-inset ring-[#2563eb]"
                    )}
                  >
                    <th className="w-[22px] border-r border-[#8db2e3] bg-[#cbdff6]" />
                    {visibleGridColIds.map((colId, cIdx) => {
                      const colDef = SELL_GRID_COLUMN_MAP[colId];
                      if (!colDef) return null;
                      const isLast = cIdx === visibleGridColIds.length - 1;
                      const sortDir =
                        gridSort?.colId === colId ? gridSort.dir : null;

                      return (
                        <th
                          key={colId}
                          draggable={visibleGridColIds.length > 1}
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/sell-grid-header-col", colId);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setGridSort((prev) =>
                              prev?.colId === colId
                                ? prev.dir === "asc"
                                  ? { colId, dir: "desc" }
                                  : null
                                : { colId, dir: "asc" }
                            );
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            closeAllContextMenus();
                            const vw = Math.max(window.innerWidth, 320);
                            const vh = Math.max(window.innerHeight, 320);
                            setColHeaderMenu({
                              xPct: Math.max(2, Math.min(88, (e.clientX / vw) * 100)),
                              yPct: Math.max(4, Math.min(82, (e.clientY / vh) * 100)),
                              colId,
                            });
                          }}
                          className={cn(
                            "px-2 font-bold cursor-pointer select-none hover:brightness-95",
                            colDef.widthClass,
                            !isLast && "border-r border-[#8db2e3]"
                          )}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate">{colDef.label}</span>
                            {sortDir && (
                              <span className="text-[9px] text-[#1d4ed8] shrink-0">
                                {sortDir === "asc" ? "▲" : "▼"}
                              </span>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>

                  {/* Optional Auto Filter Row */}
                  {showAutoFilterRow && (
                    <tr
                      onClick={(e) => e.stopPropagation()}
                      className="h-[23px] bg-[#f4f8fe] border-b border-[#8db2e3]"
                    >
                      <th className="border-r border-[#8db2e3] bg-[#dce9f8] text-center text-[10px] text-[#2563eb]">
                        =
                      </th>
                      {visibleGridColIds.map((colId, cIdx) => (
                        <th
                          key={`af-${colId}`}
                          className={cn(
                            "p-0 font-normal",
                            cIdx < visibleGridColIds.length - 1 &&
                              "border-r border-[#cbdcf0]"
                          )}
                        >
                          <input
                            type="text"
                            value={colFilters[colId] || ""}
                            onChange={(e) =>
                              setColFilters((prev) => ({
                                ...prev,
                                [colId]: e.target.value,
                              }))
                            }
                            className="w-full h-[22px] px-1.5 text-[11.5px] bg-white focus:bg-[#fcf9ce] focus:outline-none"
                          />
                        </th>
                      ))}
                    </tr>
                  )}

                  {/* DevExpress "Click here to add a new row" Prompt Strip (VIDEO 00:56, 01:01, 02:08) */}
                  {currentDraft.rows.some(isRowTouched) && (
                    <tr
                      onClick={(e) => {
                        e.stopPropagation();
                        const lastIdx = currentDraft.rows.length - 1;
                        if (!isRowTouched(currentDraft.rows[lastIdx])) {
                          updateCurrentDraft((d) => ({
                            ...d,
                            focusedRowIdx: lastIdx,
                            focusedCol: "productName",
                          }));
                          setShowProductSuggestRow(lastIdx);
                        } else {
                          const newRow = createBlankRow();
                          const nextIdx = currentDraft.rows.length;
                          updateCurrentDraft((d) => ({
                            ...d,
                            rows: [...d.rows, newRow],
                            focusedRowIdx: nextIdx,
                            focusedCol: "productName",
                          }));
                          setShowProductSuggestRow(nextIdx);
                        }
                      }}
                      className="h-[22px] bg-[#f8fbff] hover:bg-[#eef5fd] border-b border-[#cbdcf0] cursor-pointer"
                    >
                      <td className="border-r border-[#8db2e3] bg-[#dce9f8]" />
                      <td
                        colSpan={visibleGridColIds.length}
                        className="px-2 text-center text-[11.5px] font-normal text-[#64748b]"
                      >
                        Click here to add a new row
                      </td>
                    </tr>
                  )}
                </thead>

                <tbody>
                  {displayedRowIndices.map((rIdx) => {
                    const row = currentDraft.rows[rIdx];
                    if (!row) return null;
                    const isFocusedRow = rIdx === currentDraft.focusedRowIdx;
                    const effectiveTotal = getRowEffectiveTotal(row);
                    const touched = isRowTouched(row);

                    return (
                      <tr
                        key={row.id}
                        onClick={() =>
                          updateCurrentDraft((d) => ({ ...d, focusedRowIdx: rIdx }))
                        }
                        className={cn(
                          "h-[24px] border-b border-[#cbdcf0] text-[12px]",
                          isFocusedRow && touched
                            ? "bg-[#316ac5]/15 text-[#0f172a]"
                            : "text-[#111827]"
                        )}
                      >
                        {/* Row Gutter Indicator */}
                        <td className="w-[22px] border-r border-[#8db2e3] bg-[#dce9f8] text-center align-middle p-0">
                          {isFocusedRow && (
                            <span className="text-[10px] leading-none text-[#0f172a] inline-block">
                              ▸
                            </span>
                          )}
                        </td>

                        {visibleGridColIds.map((colId, cIdx) => {
                          const colDef = SELL_GRID_COLUMN_MAP[colId];
                          if (!colDef) return null;
                          const isLast = cIdx === visibleGridColIds.length - 1;
                          const isFocusedCell =
                            isFocusedRow && currentDraft.focusedCol === colId;

                          // 1. Products Cell with DevExpress Lookup Popover (VIDEO 00:59 & 01:59–02:13)
                          if (colId === "productName") {
                            return (
                              <td
                                key={colId}
                                onClick={(e) => e.stopPropagation()}
                                className={cn(
                                  "p-0 relative",
                                  !isLast && "border-r border-[#d5e2f2]",
                                  isFocusedCell ? "bg-[#fcf9ce]" : "bg-white"
                                )}
                              >
                                <div className="flex items-stretch h-[23px]">
                                  <input
                                    ref={(el) => {
                                      productInputRefs.current[row.id] = el;
                                    }}
                                    type="text"
                                    placeholder={
                                      rIdx === 0 && !touched
                                        ? "Click here to select or type product..."
                                        : ""
                                    }
                                    value={row.productName}
                                    onFocus={() => {
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        focusedRowIdx: rIdx,
                                        focusedCol: "productName",
                                      }));
                                    }}
                                    onClick={() => {
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        focusedRowIdx: rIdx,
                                        focusedCol: "productName",
                                      }));
                                      setShowProductSuggestRow(rIdx);
                                    }}
                                    onChange={(e) => {
                                      handleRowFieldChange(
                                        rIdx,
                                        "productName",
                                        e.target.value
                                      );
                                      setShowProductSuggestRow(rIdx);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        if (
                                          rIdx === currentDraft.rows.length - 1 &&
                                          touched
                                        ) {
                                          handleAddRow();
                                        }
                                      } else if (e.key === "Escape") {
                                        setShowProductSuggestRow(null);
                                      }
                                    }}
                                    className="flex-1 min-w-0 h-[23px] px-1.5 bg-transparent text-[12px] text-[#111827] placeholder:text-[#94a3b8] focus:outline-none"
                                  />
                                  {(isFocusedCell || showProductSuggestRow === rIdx) && (
                                    <button
                                      type="button"
                                      tabIndex={-1}
                                      onClick={() =>
                                        setShowProductSuggestRow(
                                          showProductSuggestRow === rIdx ? null : rIdx
                                        )
                                      }
                                      className="w-[16px] flex items-center justify-center bg-gradient-to-b from-[#e8f2fd] to-[#bfd7f3] border-l border-[#9ebce0] text-[#1e3a5f] cursor-pointer"
                                    >
                                      <ChevronDown size={10} />
                                    </button>
                                  )}
                                </div>

                                {showProductSuggestRow === rIdx && (
                                  <ProductsLookupPopover
                                    products={allLookupProducts}
                                    initialFilterText={row.productName}
                                    onSelectProduct={(prod) =>
                                      handleSelectCatalogProductForRow(rIdx, prod)
                                    }
                                    onClickNewProduct={() =>
                                      setShowInlineQuickPurchase(true)
                                    }
                                    onClose={() => setShowProductSuggestRow(null)}
                                  />
                                )}
                              </td>
                            );
                          }

                          // 1b. Model No Cell
                          if (colId === "productModelNo") {
                            const val =
                              row.modelNo || row.extraCols?.productModelNo || "";
                            return (
                              <td
                                key={colId}
                                className={cn(
                                  "p-0",
                                  !isLast && "border-r border-[#d5e2f2]",
                                  isFocusedCell ? "bg-[#fcf9ce]" : "bg-white"
                                )}
                              >
                                <input
                                  type="text"
                                  placeholder={rIdx === 0 && !val ? "Model No" : ""}
                                  value={val}
                                  onFocus={() =>
                                    updateCurrentDraft((d) => ({
                                      ...d,
                                      focusedRowIdx: rIdx,
                                      focusedCol: "productModelNo",
                                    }))
                                  }
                                  onChange={(e) =>
                                    handleRowFieldChange(
                                      rIdx,
                                      "productModelNo",
                                      e.target.value
                                    )
                                  }
                                  className="w-full h-[23px] px-1.5 bg-transparent font-mono text-[11.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
                                />
                              </td>
                            );
                          }

                          // 1c. Serial No Cell
                          if (colId === "productSerialNo") {
                            const val =
                              row.serialNo || row.extraCols?.productSerialNo || "";
                            return (
                              <td
                                key={colId}
                                className={cn(
                                  "p-0",
                                  !isLast && "border-r border-[#d5e2f2]",
                                  isFocusedCell ? "bg-[#fcf9ce]" : "bg-white"
                                )}
                              >
                                <input
                                  type="text"
                                  placeholder={rIdx === 0 && !val ? "SN-XXXX" : ""}
                                  value={val}
                                  onFocus={() =>
                                    updateCurrentDraft((d) => ({
                                      ...d,
                                      focusedRowIdx: rIdx,
                                      focusedCol: "productSerialNo",
                                    }))
                                  }
                                  onChange={(e) =>
                                    handleRowFieldChange(
                                      rIdx,
                                      "productSerialNo",
                                      e.target.value
                                    )
                                  }
                                  className="w-full h-[23px] px-1.5 bg-transparent font-mono text-[11.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
                                />
                              </td>
                            );
                          }

                          // 2. Department Cell
                          if (colId === "department") {
                            return (
                              <td
                                key={colId}
                                className={cn(
                                  "p-0",
                                  !isLast && "border-r border-[#d5e2f2]",
                                  isFocusedCell ? "bg-[#fcf9ce]" : "bg-white"
                                )}
                              >
                                <input
                                  type="text"
                                  list="erp-departments-list"
                                  value={row.department}
                                  onFocus={() =>
                                    updateCurrentDraft((d) => ({
                                      ...d,
                                      focusedRowIdx: rIdx,
                                      focusedCol: "department",
                                    }))
                                  }
                                  onChange={(e) =>
                                    handleRowFieldChange(
                                      rIdx,
                                      "department",
                                      e.target.value
                                    )
                                  }
                                  className="w-full h-[23px] px-1.5 bg-transparent text-[12px] text-[#111827] focus:outline-none"
                                />
                              </td>
                            );
                          }

                          // 3. Qty, Sell Rate, Editable Total
                          if (
                            colId === "qty" ||
                            colId === "sellRate" ||
                            colId === "editableTotal"
                          ) {
                            const rawVal =
                              colId === "qty"
                                ? row.qty
                                : colId === "sellRate"
                                  ? row.sellRate
                                  : row.editableTotal;
                            const showCurrencySuffix =
                              !isFocusedCell &&
                              touched &&
                              (colId === "sellRate" || colId === "editableTotal");

                            return (
                              <td
                                key={colId}
                                className={cn(
                                  "p-0",
                                  !isLast && "border-r border-[#d5e2f2]",
                                  isFocusedCell ? "bg-[#fcf9ce]" : "bg-white"
                                )}
                              >
                                {showCurrencySuffix ? (
                                  <div
                                    onClick={() =>
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        focusedRowIdx: rIdx,
                                        focusedCol: colId,
                                      }))
                                    }
                                    className="w-full h-[23px] px-1.5 flex items-center justify-end tabular-nums text-[12px] text-[#111827] cursor-text"
                                  >
                                    {`${(parseFloat(rawVal) || 0).toFixed(2)}৳`}
                                  </div>
                                ) : (
                                  <input
                                    type="number"
                                    step="any"
                                    autoFocus={isFocusedCell && colId !== "qty"}
                                    value={rawVal}
                                    onFocus={() =>
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        focusedRowIdx: rIdx,
                                        focusedCol: colId,
                                      }))
                                    }
                                    onChange={(e) =>
                                      handleRowFieldChange(rIdx, colId, e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (
                                        e.key === "Enter" &&
                                        rIdx === currentDraft.rows.length - 1
                                      ) {
                                        e.preventDefault();
                                        handleAddRow();
                                      }
                                    }}
                                    className="w-full h-[23px] px-1.5 bg-transparent text-right tabular-nums text-[12px] text-[#111827] focus:outline-none"
                                  />
                                )}
                              </td>
                            );
                          }

                          // 4. Calculated Total Cell
                          if (colId === "total") {
                            return (
                              <td
                                key={colId}
                                onClick={() =>
                                  updateCurrentDraft((d) => ({
                                    ...d,
                                    focusedRowIdx: rIdx,
                                    focusedCol: "total",
                                  }))
                                }
                                className={cn(
                                  "px-2 text-right tabular-nums font-medium text-[12px] text-[#0f172a] bg-white",
                                  !isLast && "border-r border-[#d5e2f2]"
                                )}
                              >
                                {touched ? `${effectiveTotal.toFixed(2)}৳` : ""}
                              </td>
                            );
                          }

                          // 5. Extra Columns Added from Customization: Sell Record -> Object Model
                          if (!colDef.editable) {
                            return (
                              <td
                                key={colId}
                                className={cn(
                                  "px-1.5 text-[11.5px] text-[#334155] bg-[#f8fbff] truncate",
                                  colDef.align === "right" ? "text-right" : "text-left",
                                  !isLast && "border-r border-[#d5e2f2]"
                                )}
                              >
                                {touched ? getCellDisplayValue(row, colId) : ""}
                              </td>
                            );
                          }

                          return (
                            <td
                              key={colId}
                              className={cn(
                                "p-0",
                                !isLast && "border-r border-[#d5e2f2]",
                                isFocusedCell ? "bg-[#fcf9ce]" : "bg-white"
                              )}
                            >
                              <input
                                type="text"
                                value={row.extraCols?.[colId] || ""}
                                onFocus={() =>
                                  updateCurrentDraft((d) => ({
                                    ...d,
                                    focusedRowIdx: rIdx,
                                    focusedCol: colId,
                                  }))
                                }
                                onChange={(e) =>
                                  handleRowFieldChange(rIdx, colId, e.target.value)
                                }
                                className={cn(
                                  "w-full h-[23px] px-1.5 bg-transparent text-[12px] focus:outline-none",
                                  colDef.align === "right" && "text-right tabular-nums"
                                )}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <datalist id="erp-departments-list">
                {DEFAULT_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>

              {/* Open White Sheet Space (Right-click opens Grid Body Context Menu — VIDEO 00:04, 00:13, 01:35) */}
              <div
                className="flex-1 min-h-[260px] bg-white cursor-text"
                onContextMenu={(e) => openCoordContextMenu(e, setGridBodyMenuPos)}
                onClick={() => {
                  const lastIdx = currentDraft.rows.length - 1;
                  const lastRow = currentDraft.rows[lastIdx];
                  if (lastRow && !isRowTouched(lastRow)) {
                    productInputRefs.current[lastRow.id]?.focus();
                  }
                }}
              />
            </div>

            {/* Grid Bottom Summary Strip: SUM, Discount/Less, Net Payable, Due */}
            <div
              onContextMenu={(e) => handleOpenContextMenu(e)}
              className="min-h-[34px] py-1 px-1.5 flex flex-wrap items-center justify-end gap-1.5 bg-gradient-to-b from-[#dfecfb] via-[#c7dcf5] to-[#b8d2f0] border-t border-[#8db2e3] shrink-0"
            >
              {(discountAmount > 0 || lessAmount > 0 || extraDiscountTotal > 0) && (
                <div className="h-[24px] px-2 flex items-center bg-[#fff1f2] border border-[#fda4af] text-[12px] font-semibold text-[#be123c] tabular-nums">
                  Disc/Less: -{(discountAmount + lessAmount + extraDiscountTotal).toFixed(2)}৳
                </div>
              )}
              <div className="h-[24px] px-2.5 flex items-center bg-[#e8f1fc] border border-[#8db2e3] text-[12.5px] font-bold text-[#0d2b5e] tabular-nums">
                SUM={sumTotal.toFixed(2)}৳
              </div>
              <div className="h-[24px] px-2.5 flex items-center bg-[#dbeafe] border border-[#60a5fa] text-[12.5px] font-bold text-[#1e3a8a] tabular-nums">
                Net={totalWithVatComputed.toFixed(2)}৳
              </div>
              {(() => {
                const barCashApplied = Math.min(netPayableBeforeCash, currentDraft.totalCashPaid);
                const barDue = Math.max(0, netPayableBeforeCash - barCashApplied);
                return (
                  <div
                    className={cn(
                      "h-[24px] px-2.5 flex items-center border text-[12.5px] font-bold tabular-nums",
                      barDue > 0
                        ? "bg-[#ffe4e6] border-[#fb7185] text-[#9f1239]"
                        : "bg-[#d1fae5] border-[#34d399] text-[#065f46]"
                    )}
                  >
                    {barDue > 0
                      ? `Due=${barDue.toFixed(2)}৳`
                      : changeCalculated > 0
                        ? `Change=${changeCalculated.toFixed(2)}৳`
                        : "Due=0.00৳"}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Bottom Cash & Change Bar */}
          <div
            onContextMenu={(e) => handleOpenContextMenu(e)}
            className="pt-2 pb-1 px-1 grid grid-cols-1 md:grid-cols-2 gap-3 items-center bg-[#dce8f7] shrink-0"
          >
            <div
              className={cn(
                "flex items-center gap-2",
                isCustomizingLayout &&
                  "p-1 border border-[#9bb8de] bg-[#dbe9f9]/80"
              )}
            >
              <label className="text-[12px] text-[#111827] whitespace-nowrap shrink-0">
                Total Cash Paid:
              </label>
              <CurrencySpinnerField
                value={currentDraft.totalCashPaid}
                onChange={(val) =>
                  updateCurrentDraft((d) => ({ ...d, totalCashPaid: val }))
                }
                step={50}
                size="lg"
                readOnly={isCustomizingLayout}
                ariaLabel="Total Cash Paid"
              />
            </div>

            <div
              className={cn(
                "flex items-center gap-2",
                isCustomizingLayout &&
                  "p-1 border border-[#9bb8de] bg-[#dbe9f9]/80"
              )}
            >
              <label className="text-[12px] text-[#111827] whitespace-nowrap shrink-0">
                Change Calculated:
              </label>
              <CurrencySpinnerField
                value={changeCalculated}
                onChange={() => {}}
                readOnly
                size="lg"
                ariaLabel="Change Calculated"
              />
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------- */}
        {/* RIGHT SIDEBAR PANE: DYNAMIC CUSTOMIZABLE LAYOUT            */}
        {/* ---------------------------------------------------------- */}
        {isRightSidebarCollapsed ? (
          <div
            onContextMenu={(e) => handleOpenContextMenu(e)}
            className="w-full lg:w-[26px] shrink-0 p-1 flex lg:flex-col items-center justify-between bg-[#e3eefb] border-t lg:border-t-0 lg:border-l border-[#8db2e3]"
          >
            <button
              type="button"
              onClick={() => setIsRightSidebarCollapsed(false)}
              title="Expand Customer & Invoice Sidebar"
              className="w-[16px] h-[16px] flex items-center justify-center bg-gradient-to-b from-[#eaf2fc] to-[#bed6f2] hover:from-[#ffffff] hover:to-[#cbdff6] border border-[#8db2e3] text-[#1e3a5f] cursor-pointer"
            >
              <ChevronsLeft size={11} strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <div
            onContextMenu={(e) => handleOpenContextMenu(e)}
            className="w-full lg:w-[300px] xl:w-[318px] shrink-0 px-1.5 pt-1 pb-1.5 flex flex-col gap-1 bg-[#e3eefb] border-t lg:border-t-0 lg:border-l border-[#8db2e3]"
          >
            {/* Top-Right Sidebar Collapse Toggle Button (matches 00:00 of reference video) */}
            <div className="flex items-center justify-end h-[15px] shrink-0">
              <button
                type="button"
                onClick={() => setIsRightSidebarCollapsed(true)}
                title="Collapse Panel"
                className="w-[15px] h-[15px] flex items-center justify-center bg-gradient-to-b from-[#eaf3fd] to-[#bfd7f2] hover:from-[#ffffff] hover:to-[#cde0f6] border border-[#8db2e3] text-[#1e3a5f] rounded-[1px] cursor-pointer"
              >
                <ChevronsDown size={10} strokeWidth={2.6} />
              </button>
            </div>

            {/* Dynamic Rows Loop */}
            {(() => {
              const hasTallTabbedGroup = layoutState.rows.some(
                (r) =>
                  r.cells.length === 1 &&
                  r.cells[0].type === "tabbedGroup" &&
                  (r.cells[0].tabs.length > 0 || r.cells.length === 1)
              );
              const hasActiveLedgersOrReferrals = layoutState.rows.some((r) =>
                r.cells.some(
                  (c) =>
                    (c.type === "field" && c.fieldId === "referrals") ||
                    (c.type === "tabbedGroup" && c.tabs.length > 0)
                )
              );

              const renderPureControl = (
                fieldId: string,
                isSideBySide: boolean,
                effectiveTextPos: TextPositionOption
              ) => {
                const def = ALL_SELL_INVOICE_FIELD_MAP[fieldId];
                const labelText = def?.label || `${fieldId}:`;

                // 1. Customer Name
                if (fieldId === "customerName") {
                  return (
                    <div className="relative w-full">
                      <input
                        type="text"
                        readOnly={isCustomizingLayout}
                        value={currentDraft.customerName}
                        onFocus={() => {
                          if (!isCustomizingLayout) setShowCustomerSuggest(true);
                        }}
                        onBlur={() =>
                          window.setTimeout(() => setShowCustomerSuggest(false), 160)
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentDraft((d) => ({ ...d, customerName: val }));
                          setShowCustomerSuggest(true);
                        }}
                        className="w-full h-[23px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] focus:outline-none"
                      />
                      {!isCustomizingLayout &&
                        showCustomerSuggest &&
                        filteredCustomers.length > 0 && (
                          <div className="absolute left-0 right-0 top-[24px] bg-white border border-[#7aa3d9] shadow-lg z-40 max-h-40 overflow-y-auto">
                            {filteredCustomers.map((cust) => (
                              <button
                                key={cust.id}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  updateCurrentDraft((d) => ({
                                    ...d,
                                    customerName: cust.name,
                                    customerMobile: cust.phone || "Walk In Customer",
                                    customerAddress: cust.address || "",
                                  }));
                                  setShowCustomerSuggest(false);
                                }}
                                className="w-full px-2 py-1 text-left hover:bg-[#dcebfa] border-b border-[#eef4fc] text-[11px] cursor-pointer"
                              >
                                <div className="font-semibold text-[#0f172a] truncate">
                                  {cust.name}
                                </div>
                                <div className="text-[10px] text-[#475569] truncate">
                                  {cust.phone}{" "}
                                  {cust.dueAmount > 0 ? `• Due: ৳${cust.dueAmount}` : ""}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  );
                }

                // 2. Customer Mobile
                if (fieldId === "customerMobile") {
                  return (
                    <input
                      type="text"
                      readOnly={isCustomizingLayout}
                      value={currentDraft.customerMobile}
                      onFocus={(e) => {
                        if (!isCustomizingLayout && e.target.value === "Walk In Customer") {
                          e.target.select();
                        }
                      }}
                      onBlur={(e) => {
                        if (e.target.value.trim() === "") {
                          updateCurrentDraft((d) => ({
                            ...d,
                            customerMobile: "Walk In Customer",
                          }));
                        }
                      }}
                      onChange={(e) => {
                        const phoneVal = e.target.value;
                        const matched = customers.find((c) => c.phone === phoneVal.trim());
                        updateCurrentDraft((d) => ({
                          ...d,
                          customerMobile: phoneVal,
                          customerName:
                            matched && !d.customerName ? matched.name : d.customerName,
                          customerAddress:
                            matched && !d.customerAddress
                              ? matched.address
                              : d.customerAddress,
                        }));
                      }}
                      className="w-full h-[23px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] focus:outline-none"
                    />
                  );
                }

                // 3. Customer Address
                if (fieldId === "customerAddress") {
                  return (
                    <input
                      type="text"
                      readOnly={isCustomizingLayout}
                      value={currentDraft.customerAddress}
                      onChange={(e) =>
                        updateCurrentDraft((d) => ({
                          ...d,
                          customerAddress: e.target.value,
                        }))
                      }
                      className="w-full h-[23px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] focus:outline-none"
                    />
                  );
                }

                // 3b. Rack / Table No (Rack / Table / Room Location)
                if (fieldId === "rackTableNo") {
                  return (
                    <div className="relative w-full">
                      <input
                        type="text"
                        list="erp-rack-table-datalist"
                        readOnly={isCustomizingLayout}
                        placeholder="Rack No / Table No / Room (e.g. Rack A-01, Table-2)"
                        value={currentDraft.rackTableNo || ""}
                        onChange={(e) =>
                          updateCurrentDraft((d) => ({
                            ...d,
                            rackTableNo: e.target.value,
                          }))
                        }
                        className="w-full h-[23px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] placeholder:text-[#94a3b8] focus:outline-none"
                      />
                      <datalist id="erp-rack-table-datalist">
                        <option value="Rack A-01 (Ground Floor - Main Section)" />
                        <option value="Rack A-02 (Display Stand)" />
                        <option value="Rack B-01 (Section Rack)" />
                        <option value="Rack B-02 (Profile Stand)" />
                        <option value="Table #1 (Cutting Table)" />
                        <option value="Table #2 (Assembly & Fitting Table)" />
                        <option value="Room-1 (Central Warehouse)" />
                        <option value="Room-2 (Hardware & Supplies Store)" />
                        <option value="Shelf C-03 (Accessories & Fittings)" />
                      </datalist>
                    </div>
                  );
                }

                // 4. Memo:*
                if (fieldId === "memoNo") {
                  const autoMemoVal = generateAutoMemoNo(
                    currentDraft.dateIso,
                    recentSavedSales
                  );
                  return (
                    <div className="flex items-center w-full gap-1">
                      <input
                        type="text"
                        readOnly={isCustomizingLayout}
                        value={currentDraft.memoNo}
                        placeholder={autoMemoVal}
                        onFocus={(e) => {
                          if (
                            !isCustomizingLayout &&
                            (e.target.value === "Auto" ||
                              e.target.value.toLowerCase().startsWith("auto"))
                          ) {
                            e.target.select();
                          }
                        }}
                        onBlur={(e) => {
                          if (
                            e.target.value.trim() === "" ||
                            e.target.value.trim().toLowerCase() === "auto"
                          ) {
                            updateCurrentDraft((d) => ({ ...d, memoNo: autoMemoVal }));
                          }
                        }}
                        onChange={(e) =>
                          updateCurrentDraft((d) => ({ ...d, memoNo: e.target.value }))
                        }
                        className="flex-1 min-w-0 h-[23px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] font-mono font-medium text-[12px] text-[#111827] focus:outline-none"
                      />
                      <button
                        type="button"
                        title={`Set auto memo (${autoMemoVal})`}
                        onClick={() => {
                          if (isCustomizingLayout) return;
                          updateCurrentDraft((d) => ({ ...d, memoNo: autoMemoVal }));
                        }}
                        className="h-[23px] px-2 bg-gradient-to-b from-[#f0f6ff] to-[#d6e7fc] hover:from-white hover:to-[#c8dffb] border border-[#9ebce0] text-[10px] font-semibold text-[#1e3a8a] shrink-0 cursor-pointer"
                      >
                        Auto
                      </button>
                    </div>
                  );
                }

                // 5. Date:
                if (fieldId === "dateIso") {
                  return (
                    <div className="relative w-full" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-stretch w-full h-[23px] bg-white border border-[#9ebce0] focus-within:border-[#4b89dc]">
                        <input
                          type="text"
                          readOnly
                          value={formatDateDdMmYyyy(currentDraft.dateIso)}
                          onClick={() => {
                            if (isCustomizingLayout) return;
                            const parts = currentDraft.dateIso.split("-").map(Number);
                            if (
                              parts.length === 3 &&
                              !Number.isNaN(parts[0]) &&
                              !Number.isNaN(parts[1])
                            ) {
                              setCalendarCursor({ year: parts[0], month: parts[1] - 1 });
                            }
                            setOpenMenu(openMenu === "datePicker" ? null : "datePicker");
                          }}
                          className="flex-1 min-w-0 px-1.5 bg-white text-[12px] text-[#111827] focus:outline-none cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (isCustomizingLayout) return;
                            const parts = currentDraft.dateIso.split("-").map(Number);
                            if (
                              parts.length === 3 &&
                              !Number.isNaN(parts[0]) &&
                              !Number.isNaN(parts[1])
                            ) {
                              setCalendarCursor({ year: parts[0], month: parts[1] - 1 });
                            }
                            setOpenMenu(openMenu === "datePicker" ? null : "datePicker");
                          }}
                          title="Select Date"
                          className="w-[18px] flex items-center justify-center bg-gradient-to-b from-[#e6f0fc] to-[#bed6f2] hover:from-[#d3e5fa] hover:to-[#a9c8ed] border-l border-[#9ebce0] text-[#1e3a5f] cursor-pointer"
                        >
                          <ChevronDown size={11} strokeWidth={2.5} />
                        </button>
                      </div>

                      {!isCustomizingLayout &&
                        openMenu === "datePicker" &&
                        (() => {
                          const { year, month } = calendarCursor;
                          const firstDayOfWeek = new Date(year, month, 1).getDay();
                          const daysInMonth = new Date(year, month + 1, 0).getDate();
                          const monthLabel = new Date(year, month, 1).toLocaleDateString(
                            "en-US",
                            {
                              month: "long",
                              year: "numeric",
                            }
                          );
                          const todayIso = new Date().toISOString().split("T")[0];
                          const cells: Array<number | null> = [];
                          for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
                          for (let d = 1; d <= daysInMonth; d++) cells.push(d);

                          return (
                            <div className="absolute right-0 top-[24px] w-[224px] bg-white border border-[#7aa3d9] shadow-xl z-50 select-none">
                              <div className="px-2 py-1 bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] flex items-center justify-between text-[11.5px] font-bold text-[#0d2b5e]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCalendarCursor((prev) =>
                                      prev.month === 0
                                        ? { year: prev.year - 1, month: 11 }
                                        : { year: prev.year, month: prev.month - 1 }
                                    )
                                  }
                                  className="p-0.5 hover:bg-white/60 rounded-[2px] cursor-pointer"
                                >
                                  <ChevronLeft size={13} />
                                </button>
                                <span>{monthLabel}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCalendarCursor((prev) =>
                                      prev.month === 11
                                        ? { year: prev.year + 1, month: 0 }
                                        : { year: prev.year, month: prev.month + 1 }
                                    )
                                  }
                                  className="p-0.5 hover:bg-white/60 rounded-[2px] cursor-pointer"
                                >
                                  <ChevronRight size={13} />
                                </button>
                              </div>

                              <div className="p-1.5">
                                <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[#475569] border-b border-[#e2ecf9] pb-1 mb-1">
                                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((wk) => (
                                    <span key={wk}>{wk}</span>
                                  ))}
                                </div>
                                <div className="grid grid-cols-7 gap-0.5 text-center text-[11px]">
                                  {cells.map((dayNum, idx) => {
                                    if (dayNum === null) {
                                      return (
                                        <span key={`empty-${idx}`} className="h-[22px]" />
                                      );
                                    }
                                    const isoCandidate = `${year}-${String(
                                      month + 1
                                    ).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                                    const isSelected =
                                      isoCandidate === currentDraft.dateIso;
                                    const isToday = isoCandidate === todayIso;
                                    return (
                                      <button
                                        key={isoCandidate}
                                        type="button"
                                        onClick={() => {
                                          updateCurrentDraft((d) => {
                                            const isAuto =
                                              !d.memoNo ||
                                              d.memoNo.toLowerCase() === "auto" ||
                                              /^\d{6}-\d+$/.test(d.memoNo);
                                            return {
                                              ...d,
                                              dateIso: isoCandidate,
                                              memoNo: isAuto
                                                ? generateAutoMemoNo(isoCandidate, recentSavedSales)
                                                : d.memoNo,
                                            };
                                          });
                                          setOpenMenu(null);
                                        }}
                                        className={cn(
                                          "h-[22px] flex items-center justify-center rounded-[2px] tabular-nums cursor-pointer",
                                          isSelected
                                            ? "bg-[#1d4ed8] text-white font-bold"
                                            : isToday
                                              ? "border border-[#16a34a] bg-[#f0fdf4] text-[#15803d] font-semibold hover:bg-[#dcebfa]"
                                              : "text-[#0f172a] hover:bg-[#dcebfa]"
                                        )}
                                      >
                                        {dayNum}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="px-2 py-1 bg-[#eef5fd] border-t border-[#cde0f5] flex items-center justify-between text-[11px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateCurrentDraft((d) => {
                                      const isAuto =
                                        !d.memoNo ||
                                        d.memoNo.toLowerCase() === "auto" ||
                                        /^\d{6}-\d+$/.test(d.memoNo);
                                      return {
                                        ...d,
                                        dateIso: todayIso,
                                        memoNo: isAuto
                                          ? generateAutoMemoNo(todayIso, recentSavedSales)
                                          : d.memoNo,
                                      };
                                    });
                                    setOpenMenu(null);
                                  }}
                                  className="px-2 py-0.5 bg-white hover:bg-[#dcebfa] border border-[#8db2e3] text-[#0d2b5e] font-semibold cursor-pointer"
                                >
                                  Today
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setOpenMenu(null)}
                                  className="px-2 py-0.5 text-[#475569] hover:text-[#0f172a] cursor-pointer"
                                >
                                  Close
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                    </div>
                  );
                }

                // 6. Referrals Grid
                if (fieldId === "referrals") {
                  return (
                    <div className="border border-[#8db2e3] bg-white w-full">
                      <div
                        className="h-[25px] px-1 flex items-center justify-between bg-gradient-to-b from-[#f2f7fe] to-[#d7e6f8] border-b border-[#8db2e3] relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() => addReferralRow()}
                            title="Add Referral"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#334155] cursor-pointer disabled:opacity-50"
                          >
                            <FilePlus2 size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              setOpenMenu(
                                openMenu === "referralLink" ? null : "referralLink"
                              )
                            }
                            title="Link Saved Referral"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#334155] cursor-pointer disabled:opacity-50"
                          >
                            <Link2 size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={deleteReferralRow}
                            title="Unlink Referral"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#64748b] cursor-pointer disabled:opacity-50"
                          >
                            <Unlink2 size={12} />
                          </button>
                          <span className="h-3 w-px bg-[#9cbbe3] mx-0.5" />
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={deleteReferralRow}
                            title="Delete Referral"
                            className="p-0.5 hover:bg-[#fee2e2] rounded-[2px] text-[#64748b] hover:text-[#dc2626] cursor-pointer disabled:opacity-50"
                          >
                            <X size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() => showToast("Referrals list updated", "success")}
                            title="Export / Sync Referrals"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#334155] cursor-pointer disabled:opacity-50"
                          >
                            <Share size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              updateCurrentDraft((d) => ({
                                ...d,
                                referrals: [],
                                selectedReferralIdx: 0,
                              }))
                            }
                            title="Reset Referrals"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#059669] cursor-pointer disabled:opacity-50"
                          >
                            <LayoutGrid size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() => setReferralSortAsc(true)}
                            title="Sort Ascending"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#64748b] cursor-pointer disabled:opacity-50"
                          >
                            <ArrowUp size={11} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() => setReferralSortAsc(false)}
                            title="Sort Descending"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#64748b] cursor-pointer disabled:opacity-50"
                          >
                            <ArrowDown size={11} />
                          </button>
                        </div>
                        <span className="w-[14px] h-[23px] flex items-center justify-center bg-[#cde0f5] border-l border-[#9ebce0] text-[#1e3a5f]">
                          <ChevronDown size={10} />
                        </span>

                        {!isCustomizingLayout && openMenu === "referralLink" && (
                          <div className="absolute left-0 top-[25px] w-56 bg-white border border-[#7aa3d9] shadow-lg z-40 py-1 text-[11px]">
                            {PRESET_REFERRALS.map((pr, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  addReferralRow(pr);
                                  setOpenMenu(null);
                                }}
                                className="w-full px-2.5 py-1 text-left hover:bg-[#dcebfa] flex justify-between cursor-pointer"
                              >
                                <span className="font-medium text-[#0f172a]">
                                  {pr.name}
                                </span>
                                <span className="text-[#475569] font-mono">
                                  {pr.mobile}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div
                        className="h-[74px] overflow-y-auto bg-white"
                        onDoubleClick={() => {
                          if (
                            !isCustomizingLayout &&
                            currentDraft.referrals.length === 0
                          ) {
                            addReferralRow();
                          }
                        }}
                      >
                        <table className="w-full border-collapse table-fixed text-[11px]">
                          <thead>
                            <tr className="h-[20px] bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] text-[#0d2b5e]">
                              <th className="w-[16px] border-r border-[#8db2e3]" />
                              <th
                                onClick={() => setReferralSortAsc((v) => !v)}
                                className="w-[54%] px-1.5 border-r border-[#8db2e3] font-normal text-left cursor-pointer"
                              >
                                <div className="flex items-center justify-between">
                                  <span>Referral Name</span>
                                  <span className="text-[8px]">
                                    {referralSortAsc ? "▲" : "▼"}
                                  </span>
                                </div>
                              </th>
                              <th className="w-[46%] px-1.5 font-normal text-left">
                                Mobile Number
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {sortedReferrals.map((refItem, idx) => (
                              <tr
                                key={refItem.id}
                                onClick={() =>
                                  updateCurrentDraft((d) => ({
                                    ...d,
                                    selectedReferralIdx: idx,
                                  }))
                                }
                                className="h-[20px] border-b border-[#e2ecf9]"
                              >
                                <td className="border-r border-[#8db2e3] bg-[#dce9f8] text-center text-[9px]">
                                  {idx === currentDraft.selectedReferralIdx ? "▸" : ""}
                                </td>
                                <td className="border-r border-[#d5e2f2] p-0">
                                  <input
                                    type="text"
                                    readOnly={isCustomizingLayout}
                                    value={refItem.name}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        referrals: d.referrals.map((r) =>
                                          r.id === refItem.id ? { ...r, name: val } : r
                                        ),
                                      }));
                                    }}
                                    placeholder="Name"
                                    className="w-full h-[19px] px-1 text-[11px] bg-white focus:bg-[#fcf9ce] focus:outline-none"
                                  />
                                </td>
                                <td className="p-0">
                                  <input
                                    type="text"
                                    readOnly={isCustomizingLayout}
                                    value={refItem.mobile}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        referrals: d.referrals.map((r) =>
                                          r.id === refItem.id ? { ...r, mobile: val } : r
                                        ),
                                      }));
                                    }}
                                    placeholder="017..."
                                    className="w-full h-[19px] px-1 text-[11px] bg-white focus:bg-[#fcf9ce] focus:outline-none"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                }

                // 7. Mode Of Payment Invoices (Ledgers Grid)
                if (fieldId === "modeOfPaymentInvoices") {
                  return (
                    <div className="border border-[#8db2e3] bg-white w-full">
                      <div className="h-[25px] px-1 flex items-center justify-between bg-gradient-to-b from-[#f2f7fe] to-[#d7e6f8] border-b border-[#8db2e3]">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={addLedgerRow}
                            title="Add Ledger Split"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#334155] cursor-pointer disabled:opacity-50"
                          >
                            <FilePlus2 size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={deleteLedgerRow}
                            title="Delete Ledger Row"
                            className="p-0.5 hover:bg-[#fee2e2] rounded-[2px] text-[#64748b] hover:text-[#dc2626] cursor-pointer disabled:opacity-50"
                          >
                            <X size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              showToast(
                                `Ledger Paid: ${ledgerPaidTotal.toFixed(2)}৳ applied`,
                                "success"
                              )
                            }
                            title="Apply Ledger Payment"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#1e3a8a] cursor-pointer disabled:opacity-50"
                          >
                            <Save size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              showToast(
                                `Ledger Total: ${ledgerPaidTotal.toFixed(2)}৳`,
                                "success"
                              )
                            }
                            title="Export Ledger Split"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#334155] cursor-pointer disabled:opacity-50"
                          >
                            <Share size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              updateCurrentDraft((d) => ({
                                ...d,
                                ledgers: [{ id: "ldg-reset", ledger: "", amount: "" }],
                                selectedLedgerIdx: 0,
                              }))
                            }
                            title="Reset Ledgers"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#059669] cursor-pointer disabled:opacity-50"
                          >
                            <LayoutGrid size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              updateCurrentDraft((d) => ({
                                ...d,
                                selectedLedgerIdx: Math.max(0, d.selectedLedgerIdx - 1),
                              }))
                            }
                            title="Previous Row"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#64748b] cursor-pointer disabled:opacity-50"
                          >
                            <ArrowUp size={11} />
                          </button>
                          <button
                            type="button"
                            disabled={isCustomizingLayout}
                            onClick={() =>
                              updateCurrentDraft((d) => ({
                                ...d,
                                selectedLedgerIdx: Math.min(
                                  d.ledgers.length - 1,
                                  d.selectedLedgerIdx + 1
                                ),
                              }))
                            }
                            title="Next Row"
                            className="p-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#64748b] cursor-pointer disabled:opacity-50"
                          >
                            <ArrowDown size={11} />
                          </button>
                        </div>
                        <span className="w-[14px] h-[23px] flex items-center justify-center bg-[#cde0f5] border-l border-[#9ebce0] text-[#1e3a5f]">
                          <ChevronDown size={10} />
                        </span>
                      </div>

                      <div className="h-[112px] overflow-y-auto bg-white">
                        <table className="w-full border-collapse table-fixed text-[12px]">
                          <thead>
                            <tr className="h-[22px] bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] text-[#0d2b5e] font-bold">
                              <th className="w-[16px] border-r border-[#8db2e3]" />
                              <th className="w-[54%] px-1.5 border-r border-[#8db2e3] text-left font-bold">
                                Ledger
                              </th>
                              <th className="w-[46%] px-1.5 text-left font-bold">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {currentDraft.ledgers.map((ldg, idx) => (
                              <tr
                                key={ldg.id}
                                onClick={() =>
                                  updateCurrentDraft((d) => ({
                                    ...d,
                                    selectedLedgerIdx: idx,
                                  }))
                                }
                                className="h-[22px] border-b border-[#d5e2f2]"
                              >
                                <td className="border-r border-[#8db2e3] bg-[#b8d2f0] text-center text-[11px] font-bold text-[#0d2b5e]">
                                  {idx === currentDraft.selectedLedgerIdx ? "*" : ""}
                                </td>
                                <td className="border-r border-[#d5e2f2] p-0">
                                  <input
                                    type="text"
                                    readOnly={isCustomizingLayout}
                                    list="erp-ledgers-list"
                                    value={ldg.ledger}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        ledgers: d.ledgers.map((item, i) =>
                                          i === idx ? { ...item, ledger: val } : item
                                        ),
                                      }));
                                    }}
                                    className="w-full h-[21px] px-1.5 text-[11.5px] bg-[#f8fbff] focus:bg-[#fcf9ce] focus:outline-none"
                                  />
                                </td>
                                <td className="p-0">
                                  <input
                                    type="number"
                                    readOnly={isCustomizingLayout}
                                    step="any"
                                    value={ldg.amount}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      updateCurrentDraft((d) => ({
                                        ...d,
                                        ledgers: d.ledgers.map((item, i) =>
                                          i === idx ? { ...item, amount: val } : item
                                        ),
                                      }));
                                    }}
                                    onKeyDown={(e) => {
                                      if (
                                        e.key === "Enter" &&
                                        idx === currentDraft.ledgers.length - 1
                                      ) {
                                        e.preventDefault();
                                        addLedgerRow();
                                      }
                                    }}
                                    className="w-full h-[21px] px-1.5 text-right tabular-nums text-[11.5px] bg-white focus:bg-[#fcf9ce] focus:outline-none"
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <datalist id="erp-ledgers-list">
                          {DEFAULT_LEDGERS.map((l) => (
                            <option key={l} value={l} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  );
                }

                // 8. Notes:
                if (fieldId === "notes") {
                  return (
                    <textarea
                      rows={2}
                      readOnly={isCustomizingLayout}
                      value={currentDraft.notes}
                      onChange={(e) =>
                        updateCurrentDraft((d) => ({ ...d, notes: e.target.value }))
                      }
                      className={cn(
                        "w-full flex-none min-w-0 px-1.5 py-1 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] resize-none focus:outline-none overflow-y-scroll",
                        isSideBySide ||
                          effectiveTextPos === "left" ||
                          effectiveTextPos === "right"
                          ? "h-[28px]"
                          : "h-[48px]"
                      )}
                    />
                  );
                }

                // 9. Discount (%):
                if (fieldId === "discount") {
                  return (
                    <div className="space-y-0.5 w-full">
                      <CurrencySpinnerField
                        value={currentDraft.discount}
                        onChange={(val) =>
                          updateCurrentDraft((d) => ({
                            ...d,
                            discount: Math.max(0, Math.min(100, val)),
                          }))
                        }
                        step={1}
                        max={100}
                        readOnly={isCustomizingLayout}
                        formatMode="percent"
                        ariaLabel="Discount (%)"
                      />
                      {discountAmount > 0 && (
                        <div className="text-right text-[10.5px] font-mono text-[#0d2b5e]">
                          Discount ({discountPercent}%): -{discountAmount.toFixed(2)}৳
                        </div>
                      )}
                    </div>
                  );
                }

                // 9b. Less (৳):
                if (fieldId === "lessAmount") {
                  const totalDeduction = discountAmount + lessAmount + extraDiscountTotal;
                  return (
                    <div className="space-y-0.5 w-full">
                      <CurrencySpinnerField
                        value={currentDraft.lessAmount || 0}
                        onChange={(val) =>
                          updateCurrentDraft((d) => ({ ...d, lessAmount: val }))
                        }
                        step={10}
                        readOnly={isCustomizingLayout}
                        formatMode="currency"
                        ariaLabel="Less (৳)"
                      />
                      {totalDeduction > 0 && (
                        <div className="text-right text-[10.5px] font-mono font-bold text-[#1e3a8a]">
                          Net Payable: {totalWithVatComputed.toFixed(2)}৳
                        </div>
                      )}
                    </div>
                  );
                }

                // 10. Deposit:
                if (fieldId === "deposit") {
                  const cashApplied = Math.min(netPayableBeforeCash, currentDraft.totalCashPaid);
                  const totalPaidAll =
                    currentDraft.deposit + ledgerPaidTotal + extraDigitalPaidTotal + cashApplied;
                  const liveDue = Math.max(0, netPayableBeforeCash - cashApplied);
                  const totalDeduction = discountAmount + lessAmount + extraDiscountTotal;

                  return (
                    <div className="space-y-1.5 w-full">
                      <CurrencySpinnerField
                        value={currentDraft.deposit}
                        onChange={(val) =>
                          updateCurrentDraft((d) => ({ ...d, deposit: val }))
                        }
                        step={50}
                        readOnly={isCustomizingLayout}
                        formatMode="integer"
                        ariaLabel="Deposit"
                      />
                      <div className="rounded border border-[#8db2e3] bg-[#f0f6fd] px-2 py-1.5 text-[11px] font-mono space-y-0.5">
                        <div className="flex justify-between text-[#334155]">
                          <span>Sub Total:</span>
                          <span className="tabular-nums font-semibold">{sumTotal.toFixed(2)}৳</span>
                        </div>
                        {totalDeduction > 0 && (
                          <div className="flex justify-between text-[#be123c]">
                            <span>Disc / Less:</span>
                            <span className="tabular-nums font-semibold">-{totalDeduction.toFixed(2)}৳</span>
                          </div>
                        )}
                        <div className="flex justify-between text-[#0d2b5e] font-bold border-t border-[#c3d9f3] pt-0.5">
                          <span>Net Payable:</span>
                          <span className="tabular-nums">{totalWithVatComputed.toFixed(2)}৳</span>
                        </div>
                        {totalPaidAll > 0 && (
                          <div className="flex justify-between text-[#047857]">
                            <span>Total Paid:</span>
                            <span className="tabular-nums font-semibold">{totalPaidAll.toFixed(2)}৳</span>
                          </div>
                        )}
                        {liveDue > 0 ? (
                          <div className="flex justify-between text-[#9f1239] bg-[#ffe4e6] border border-[#fda4af] rounded px-1.5 py-0.5 font-extrabold mt-1">
                            <span>Due:</span>
                            <span className="tabular-nums">{liveDue.toFixed(2)}৳</span>
                          </div>
                        ) : changeCalculated > 0 ? (
                          <div className="flex justify-between text-[#065f46] bg-[#d1fae5] border border-[#6ee7b7] rounded px-1.5 py-0.5 font-extrabold mt-1">
                            <span>Return / Change:</span>
                            <span className="tabular-nums">{changeCalculated.toFixed(2)}৳</span>
                          </div>
                        ) : sumTotal > 0 ? (
                          <div className="flex justify-between text-[#065f46] bg-[#d1fae5] border border-[#6ee7b7] rounded px-1.5 py-0.5 font-extrabold mt-1">
                            <span>Status:</span>
                            <span>Paid (0.00৳ Due)</span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                }

                // 11. Generic Extra / Hidden / Object Model Fields
                const ctrlType = def?.controlType || "text";

                if (ctrlType === "checkbox") {
                  const checkedVal = Boolean(currentDraft.extraFields[fieldId]);
                  return (
                    <input
                      type="checkbox"
                      disabled={isCustomizingLayout}
                      checked={checkedVal}
                      onChange={(e) => setExtraFieldValue(fieldId, e.target.checked)}
                      className="w-[13px] h-[13px] accent-[#2563eb] shrink-0 cursor-pointer"
                    />
                  );
                }

                if (ctrlType === "lookup") {
                  const textVal = String(currentDraft.extraFields[fieldId] ?? "");
                  const lookupOptions =
                    fieldId === "cashInHandVariable"
                      ? DEFAULT_LEDGERS
                      : fieldId === "warehouseField" || fieldId === "_warehouse"
                        ? ["Main Warehouse", "Showroom Floor", "Factory Godown"]
                        : fieldId === "transactionType"
                          ? ["Cash Sale", "Credit Sale", "Dealer Wholesale", "Advance"]
                          : ["Md. Rafiqul Islam", "Tanvir Ahmed", "Rubel Mia"];

                  return (
                    <div className="relative w-full" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-stretch w-full min-w-[64px] h-[23px] bg-white border border-[#9ebce0] focus-within:border-[#4b89dc]">
                        <input
                          type="text"
                          readOnly={isCustomizingLayout}
                          value={textVal}
                          onChange={(e) => setExtraFieldValue(fieldId, e.target.value)}
                          className="flex-1 min-w-0 px-1.5 text-[11.5px] text-[#111827] bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={isCustomizingLayout}
                          onClick={() =>
                            setActiveLookupFieldId(
                              activeLookupFieldId === fieldId ? null : fieldId
                            )
                          }
                          title={`Select ${labelText.replace(":", "")}`}
                          className="w-[19px] flex items-center justify-center bg-gradient-to-b from-[#eaf3fd] to-[#c4dbf5] hover:from-[#d7e7fb] hover:to-[#b0cef0] border-l border-[#9ebce0] text-[#1e3a5f] cursor-pointer disabled:opacity-50"
                        >
                          <FileSearch size={11} />
                        </button>
                      </div>

                      {!isCustomizingLayout && activeLookupFieldId === fieldId && (
                        <div className="absolute right-0 top-[25px] w-48 bg-white border border-[#7aa3d9] shadow-lg z-50 py-0.5 text-[11.5px]">
                          {lookupOptions.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setExtraFieldValue(fieldId, opt);
                                setActiveLookupFieldId(null);
                              }}
                              className="w-full px-2.5 py-1 text-left hover:bg-[#dcebfa] text-[#0f172a] cursor-pointer truncate"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                if (ctrlType === "readonlyCurrency") {
                  const prevBal = matchedCustomerRecord?.dueAmount || 0;
                  const cashApplied = Math.min(
                    netPayableBeforeCash,
                    currentDraft.totalCashPaid
                  );
                  const liveDue = Math.max(0, netPayableBeforeCash - cashApplied);
                  const computedNum =
                    fieldId === "totalField"
                      ? sumTotal
                      : fieldId === "totalWithVat"
                        ? totalWithVatComputed
                        : fieldId === "customerPreviousBalance"
                          ? prevBal
                          : fieldId === "customerAfterBalance"
                            ? prevBal + liveDue
                            : fieldId === "dueField"
                              ? liveDue
                              : fieldId === "apprProfit"
                                ? Number((sumTotal * 0.18).toFixed(2))
                                : 0;

                  return (
                    <CurrencySpinnerField
                      value={computedNum}
                      onChange={() => {}}
                      readOnly
                      ariaLabel={labelText}
                    />
                  );
                }

                if (ctrlType === "readonlyText") {
                  const computedStr =
                    fieldId === "totalQuantity"
                      ? String(totalQtySum)
                      : fieldId === "totalWithVatInWords"
                        ? numberToTakaWords(totalWithVatComputed)
                        : fieldId === "oidField"
                          ? currentDraft.tabId
                          : `${currentDraft.rows.filter(isRowTouched).length} item(s)`;

                  return (
                    <input
                      type="text"
                      readOnly
                      value={computedStr}
                      className="w-full h-[23px] px-1.5 bg-[#f4f8fe] border border-[#9ebce0] text-[11.5px] text-[#334155] focus:outline-none"
                    />
                  );
                }

                if (ctrlType === "currency" || ctrlType === "integer") {
                  const numVal = Number(currentDraft.extraFields[fieldId]) || 0;
                  return (
                    <CurrencySpinnerField
                      value={numVal}
                      onChange={(v) => setExtraFieldValue(fieldId, v)}
                      step={ctrlType === "integer" ? 1 : 10}
                      readOnly={isCustomizingLayout}
                      formatMode={ctrlType === "integer" ? "integer" : "currency"}
                      ariaLabel={labelText}
                    />
                  );
                }

                const strVal = String(currentDraft.extraFields[fieldId] ?? "");
                return (
                  <input
                    type="text"
                    readOnly={isCustomizingLayout}
                    value={strVal}
                    onChange={(e) => setExtraFieldValue(fieldId, e.target.value)}
                    className="w-full h-[23px] px-1.5 bg-white border border-[#9ebce0] focus:border-[#4b89dc] text-[12px] text-[#111827] focus:outline-none"
                  />
                );
              };

              const renderInlineRenameInput = (cellId: string) => (
                <input
                  ref={renameInputRef}
                  type="text"
                  value={renameDraftText}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setRenameDraftText(e.target.value)}
                  onBlur={() => commitInlineRenameForCell(cellId)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitInlineRenameForCell(cellId);
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setRenamingCellId(null);
                    }
                  }}
                  className="h-[19px] px-1 bg-white border border-[#0078d7] text-[11.5px] text-[#0f172a] selection:bg-[#0078d7] selection:text-white focus:outline-none max-w-full"
                />
              );

              const renderCaptionedFieldCell = (
                cell: Extract<LayoutCell, { type: "field" }>,
                isSideBySide: boolean
              ) => {
                const def = ALL_SELL_INVOICE_FIELD_MAP[cell.fieldId];
                const isCheckbox = def?.controlType === "checkbox";
                const isLookup = def?.controlType === "lookup";
                const defaultPos: TextPositionOption = isCheckbox
                  ? "right"
                  : isSideBySide || isLookup
                    ? "left"
                    : "top";
                const effectivePos: TextPositionOption =
                  cell.textPosition || defaultPos;
                const displayLabel =
                  cell.customLabel ?? def?.label ?? `${cell.fieldId}:`;
                const isRenamingThis =
                  renamingCellId === cell.cellId && !cell.groupWrapperTitle;

                const stretchNotes = false;

                const controlNode = renderPureControl(
                  cell.fieldId,
                  isSideBySide,
                  effectivePos
                );

                let captionNode: React.ReactNode = null;
                if (isRenamingThis) {
                  captionNode = renderInlineRenameInput(cell.cellId);
                } else if (cell.hideText) {
                  if (cell.collapseTextPlaceholder === false) {
                    captionNode = (
                      <div
                        className={cn(
                          effectivePos === "left" || effectivePos === "right"
                            ? "w-[86px] shrink-0 h-[18px]"
                            : "h-[16px] w-full"
                        )}
                      />
                    );
                  }
                } else {
                  captionNode = (
                    <label
                      onDoubleClick={(e) => {
                        if (isCustomizingLayout) {
                          e.stopPropagation();
                          startInlineRenameForCell(cell);
                        }
                      }}
                      className={cn(
                        "text-[11.5px] text-[#111827]",
                        effectivePos === "top" && "block mb-0.5",
                        effectivePos === "bottom" && "block mt-0.5",
                        (effectivePos === "left" || effectivePos === "right") &&
                          (isCheckbox
                            ? "truncate cursor-pointer"
                            : "shrink-0 truncate max-w-[120px]")
                      )}
                    >
                      {displayLabel}
                    </label>
                  );
                }

                if (isCheckbox) {
                  return (
                    <div
                      className={cn(
                        "py-0.5 min-w-0",
                        effectivePos === "top" && "flex flex-col items-start gap-0.5",
                        effectivePos === "bottom" &&
                          "flex flex-col-reverse items-start gap-0.5",
                        effectivePos === "left" &&
                          "flex items-center justify-between gap-1.5",
                        effectivePos === "right" && "flex items-center gap-1.5"
                      )}
                    >
                      {effectivePos === "right" ? (
                        <>
                          {controlNode}
                          {captionNode}
                        </>
                      ) : (
                        <>
                          {captionNode}
                          {controlNode}
                        </>
                      )}
                    </div>
                  );
                }

                if (effectivePos === "left") {
                  return (
                    <div className="flex items-center gap-1.5 min-w-0 w-full">
                      {captionNode}
                      <div className="flex-1 min-w-0">{controlNode}</div>
                    </div>
                  );
                }

                if (effectivePos === "right") {
                  return (
                    <div className="flex items-center gap-1.5 min-w-0 w-full">
                      <div className="flex-1 min-w-0">{controlNode}</div>
                      {captionNode}
                    </div>
                  );
                }

                if (effectivePos === "bottom") {
                  return (
                    <div
                      className={cn(
                        "flex flex-col min-w-0 w-full",
                        stretchNotes && "flex-1"
                      )}
                    >
                      {controlNode}
                      {captionNode}
                    </div>
                  );
                }

                return (
                  <div
                    className={cn(
                      "flex flex-col min-w-0 w-full",
                      stretchNotes && "flex-1"
                    )}
                  >
                    {captionNode}
                    {controlNode}
                  </div>
                );
              };

              return layoutState.rows.map((row) => {
                const isSideBySide = row.cells.length > 1;
                const isSingleEmptyTabbedGroup =
                  !isSideBySide &&
                  row.cells[0]?.type === "tabbedGroup" &&
                  row.cells[0].tabs.length === 0;
                const isSingleStretchNotes =
                  !isSideBySide &&
                  row.cells[0]?.type === "field" &&
                  row.cells[0].fieldId === "notes" &&
                  !hasActiveLedgersOrReferrals &&
                  !isSingleEmptyTabbedGroup;

                return (
                  <div
                    key={row.rowId}
                    className={cn(
                      "flex items-stretch gap-1.5 min-w-0",
                      isSingleEmptyTabbedGroup && "flex-1"
                    )}
                  >
                    {row.cells.map((cell) => {
                      const isCellSelected =
                        isCustomizingLayout && selectedFormCellId === cell.cellId;
                      const activeDropOnCell =
                        dropIndicator && dropIndicator.cellId === cell.cellId
                          ? dropIndicator.zone
                          : null;

                      const isLockedWidth =
                        cell.sizeConstraint === "lockSize" ||
                        cell.sizeConstraint === "lockWidth";
                      const isLockedHeight =
                        cell.sizeConstraint === "lockSize" ||
                        cell.sizeConstraint === "lockHeight";

                      const widthClass = isSideBySide
                        ? cell.type === "tabbedGroup" && cell.tabs.length === 0
                          ? "w-[36%] shrink-0"
                          : isLockedWidth
                            ? "w-[48%] shrink-0"
                            : "flex-1 min-w-0"
                        : "w-full min-w-0";

                      const innerBody = (
                        <>
                          {cell.type === "field" &&
                            renderCaptionedFieldCell(cell, isSideBySide)}

                          {cell.type === "tabbedGroup" && (
                            <div
                              className={cn(
                                "flex flex-col w-full",
                                cell.tabs.length === 0 && !isSideBySide && "flex-1"
                              )}
                            >
                              {cell.tabs.length > 0 ? (
                                <>
                                  <div className="flex items-end gap-0.5">
                                    {cell.tabs.map((tb, tbIdx) => (
                                      <div
                                        key={tb.tabId}
                                        draggable={
                                          isCustomizingLayout &&
                                          renamingCellId !== cell.cellId
                                        }
                                        onDragStart={(e) => {
                                          if (!isCustomizingLayout) return;
                                          e.stopPropagation();
                                          e.dataTransfer.effectAllowed = "move";
                                          setActiveDragSource({
                                            kind: "tabHeader",
                                            rowId: row.rowId,
                                            cellId: cell.cellId,
                                            tabId: tb.tabId,
                                          });
                                        }}
                                        onDoubleClick={(e) => {
                                          if (isCustomizingLayout && tbIdx === 0) {
                                            e.stopPropagation();
                                            startInlineRenameForCell(cell);
                                          }
                                        }}
                                        className={cn(
                                          "px-2.5 py-0.5 bg-[#f4f8fe] border-t border-x border-[#8db2e3] rounded-t-[2px] text-[11.5px] text-[#0f172a] -mb-px z-10",
                                          isCustomizingLayout &&
                                            "cursor-grab hover:bg-[#dcebfa] border-dashed border-[#4b89dc]"
                                        )}
                                      >
                                        {tbIdx === 0 &&
                                        renamingCellId === cell.cellId &&
                                        !cell.groupWrapperTitle
                                          ? renderInlineRenameInput(cell.cellId)
                                          : tb.title}
                                      </div>
                                    ))}
                                  </div>

                                  {cell.tabs[0].fieldId ? (
                                    <div
                                      draggable={isCustomizingLayout}
                                      onDragStart={(e) => {
                                        if (!isCustomizingLayout) return;
                                        e.stopPropagation();
                                        e.dataTransfer.effectAllowed = "move";
                                        setActiveDragSource({
                                          kind: "tabInnerField",
                                          rowId: row.rowId,
                                          cellId: cell.cellId,
                                          tabId: cell.tabs[0].tabId,
                                          fieldId: cell.tabs[0].fieldId!,
                                        });
                                      }}
                                    >
                                      {cell.tabs[0].showInnerText ? (
                                        <div className="px-1 pt-0.5 bg-[#eaf2fc] border-x border-t border-[#8db2e3] text-[11px] text-[#0f172a]">
                                          {ALL_SELL_INVOICE_FIELD_MAP[
                                            cell.tabs[0].fieldId
                                          ]?.label || cell.tabs[0].fieldId}
                                        </div>
                                      ) : cell.tabs[0].collapseInnerTextPlaceholder ===
                                        false ? (
                                        <div className="h-[14px] bg-[#eaf2fc] border-x border-t border-[#8db2e3]" />
                                      ) : null}
                                      {renderPureControl(
                                        cell.tabs[0].fieldId,
                                        false,
                                        "top"
                                      )}
                                    </div>
                                  ) : (
                                    <div className="min-h-[138px] border border-[#8db2e3] bg-[#d8e8fa]/70" />
                                  )}
                                </>
                              ) : (
                                <div
                                  className={cn(
                                    "bg-[#bdbdbd] border border-[#969696] text-[#111827] text-[11.5px] flex items-center overflow-hidden",
                                    isSideBySide
                                      ? "h-[23px] px-1.5 whitespace-nowrap"
                                      : "flex-1 min-h-[168px] px-2 justify-center text-center"
                                  )}
                                >
                                  Drag and drop groups into the TabbedGroup area
                                </div>
                              )}
                            </div>
                          )}

                          {cell.type === "structural" && (
                            <>
                              {cell.structuralType === "emptySpace" && (
                                <div
                                  className={cn(
                                    "w-full h-[22px]",
                                    isCustomizingLayout &&
                                      "border border-dashed border-[#7aa3d9] bg-[#e6f0fc]/70 flex items-center justify-center text-[10px] text-[#475569]"
                                  )}
                                >
                                  {isCustomizingLayout ? "Empty Space" : null}
                                </div>
                              )}
                              {cell.structuralType === "label" && (
                                <div
                                  onDoubleClick={(e) => {
                                    if (isCustomizingLayout) {
                                      e.stopPropagation();
                                      startInlineRenameForCell(cell);
                                    }
                                  }}
                                  className="text-[11.5px] font-medium text-[#0d2b5e] py-0.5"
                                >
                                  {renamingCellId === cell.cellId &&
                                  !cell.groupWrapperTitle
                                    ? renderInlineRenameInput(cell.cellId)
                                    : cell.customText || "Label"}
                                </div>
                              )}
                              {cell.structuralType === "separator" && (
                                <div className="py-1.5 flex items-center">
                                  <div className="w-full border-t border-[#7aa3d9]" />
                                </div>
                              )}
                              {cell.structuralType === "splitter" && (
                                <div className="h-[8px] w-full bg-gradient-to-b from-[#dce9f9] to-[#b8d2f0] border border-[#8db2e3] flex items-center justify-center text-[#1e3a5f]">
                                  <MoveHorizontal size={10} />
                                </div>
                              )}
                            </>
                          )}
                        </>
                      );

                      return (
                        <div
                          key={cell.cellId}
                          draggable={
                            isCustomizingLayout && renamingCellId !== cell.cellId
                          }
                          onContextMenu={(e) =>
                            handleOpenContextMenu(e, row.rowId, cell.cellId)
                          }
                          onDragStart={(e) => {
                            if (!isCustomizingLayout) return;
                            e.stopPropagation();
                            e.dataTransfer.effectAllowed = "move";
                            setSelectedFormCellId(cell.cellId);
                            setActiveDragSource({
                              kind: "formCell",
                              rowId: row.rowId,
                              cellId: cell.cellId,
                            });
                          }}
                          onDragEnd={() => {
                            setActiveDragSource(null);
                            setDropIndicator(null);
                          }}
                          onDragOver={(e) => {
                            if (!isCustomizingLayout || !activeDragSource) return;
                            e.preventDefault();
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            const relX =
                              rect.width > 0
                                ? (e.clientX - rect.left) / rect.width
                                : 0.5;
                            const relY =
                              rect.height > 0
                                ? (e.clientY - rect.top) / rect.height
                                : 0.5;

                            let zone:
                              | "top"
                              | "bottom"
                              | "left"
                              | "right"
                              | "intoTabbedGroup" = "bottom";
                            if (relY < 0.2) {
                              zone = "top";
                            } else if (relY > 0.8) {
                              zone = "bottom";
                            } else if (relX < 0.42) {
                              zone = "left";
                            } else if (relX > 0.58) {
                              zone = "right";
                            } else if (cell.type === "tabbedGroup") {
                              zone = "intoTabbedGroup";
                            }
                            setDropIndicator({
                              rowId: row.rowId,
                              cellId: cell.cellId,
                              zone,
                            });
                          }}
                          onDragLeave={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                              setDropIndicator((prev) =>
                                prev?.cellId === cell.cellId ? null : prev
                              );
                            }
                          }}
                          onDrop={(e) => {
                            if (!isCustomizingLayout || !activeDragSource) return;
                            e.preventDefault();
                            e.stopPropagation();
                            const zone = dropIndicator?.zone || "bottom";
                            handleDropOnFormCell(row.rowId, cell.cellId, zone);
                          }}
                          onClick={(e) => {
                            if (isCustomizingLayout) {
                              e.stopPropagation();
                              setSelectedFormCellId(cell.cellId);
                            }
                          }}
                          className={cn(
                            "relative flex flex-col justify-center",
                            widthClass,
                            isLockedHeight && "shrink-0",
                            isCustomizingLayout &&
                              "p-[3px] border border-[#9db9df] bg-[#dbe9f9]/65 cursor-grab active:cursor-grabbing",
                            isCellSelected &&
                              "border-[#2563eb] ring-1 ring-[#3b82f6] bg-[#cfe3fb]/90"
                          )}
                        >
                          {/* Lock Constraint Indicator in Customize Mode */}
                          {isCustomizingLayout &&
                            cell.sizeConstraint &&
                            cell.sizeConstraint !== "default" &&
                            cell.sizeConstraint !== "free" && (
                              <span
                                title={`Size Constraint: ${cell.sizeConstraint}`}
                                className="absolute right-1 top-0.5 text-[#1d4ed8] pointer-events-none z-20"
                              >
                                <Lock size={9} />
                              </span>
                            )}

                          {/* Live DevExpress Drop Zone Visual Overlays */}
                          {isCustomizingLayout && activeDropOnCell === "top" && (
                            <div className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-[#2563eb] z-30" />
                          )}
                          {isCustomizingLayout && activeDropOnCell === "bottom" && (
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px] bg-[#2563eb] z-30" />
                          )}
                          {isCustomizingLayout && activeDropOnCell === "left" && (
                            <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[#7fa4d4]/45 border-2 border-[#3b82f6] z-30" />
                          )}
                          {isCustomizingLayout && activeDropOnCell === "right" && (
                            <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[#7fa4d4]/45 border-2 border-[#3b82f6] z-30" />
                          )}
                          {isCustomizingLayout &&
                            activeDropOnCell === "intoTabbedGroup" && (
                              <div className="pointer-events-none absolute inset-1 bg-[#7fa4d4]/40 border-2 border-dashed border-[#1d4ed8] z-30" />
                            )}

                          {/* Optional Group Wrapper (when "Group" is clicked in context menu) */}
                          {cell.groupWrapperTitle ? (
                            <div className="border border-[#8db2e3] bg-[#eaf2fc] w-full">
                              <div className="h-[21px] px-1.5 bg-gradient-to-b from-[#e2eefc] to-[#c4dcf6] border-b border-[#8db2e3] flex items-center justify-between text-[11px] font-medium text-[#0d2b5e]">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    updateCellById(cell.cellId, (c) => ({
                                      ...c,
                                      groupCollapsed: !c.groupCollapsed,
                                    }));
                                  }}
                                  className="flex items-center gap-1 cursor-pointer"
                                >
                                  {cell.groupCollapsed ? (
                                    <PlusSquare size={10} />
                                  ) : (
                                    <MinusSquare size={10} />
                                  )}
                                  {renamingCellId === cell.cellId ? (
                                    renderInlineRenameInput(cell.cellId)
                                  ) : (
                                    <span>{cell.groupWrapperTitle}</span>
                                  )}
                                </button>
                              </div>
                              {!cell.groupCollapsed && (
                                <div className="p-1">{innerBody}</div>
                              )}
                            </div>
                          ) : (
                            innerBody
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              });
            })()}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* 3. BOTTOM ERP STATUS BAR                                     */}
      {/* ============================================================ */}
      <div className="h-[24px] px-2 flex items-center justify-between bg-gradient-to-b from-[#d5e5f7] to-[#bfd5ef] border-t border-[#8db2e3] text-[11px] text-[#1e3a5f] shrink-0">
        <div className="flex items-center gap-3 min-w-0 truncate">
          <button
            type="button"
            onClick={() => handleSaveInvoice(false)}
            className="px-2 py-0.5 bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-semibold rounded-[2px] text-[10.5px] flex items-center gap-1 cursor-pointer"
          >
            <Save size={11} />
            <span>Save Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => handleSaveInvoice(true, "a4")}
            className="px-2 py-0.5 bg-white hover:bg-[#eef5fd] text-[#0d2b5e] border border-[#7aa3d9] font-semibold rounded-[2px] text-[10.5px] flex items-center gap-1 cursor-pointer"
          >
            <Printer size={11} />
            <span>Save &amp; Print</span>
          </button>
          {onNavigateInvoiceList && (
            <button
              type="button"
              onClick={onNavigateInvoiceList}
              className="hover:underline text-[#0d2b5e] font-medium hidden sm:inline cursor-pointer"
            >
              Invoice List
            </button>
          )}
          <span className="text-[#334155] truncate hidden md:inline">
            {statusMessage ||
              `Net Payable: ${netPayableBeforeCash.toFixed(2)}৳${
                ledgerPaidTotal > 0 ? ` · Ledger: ${ledgerPaidTotal.toFixed(2)}৳` : ""
              }`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowSavedListDrawer(true)}
          title="View Saved Invoices in Session"
          className="flex items-center gap-1 px-1.5 py-0.5 hover:bg-[#b5cef0] rounded-[2px] text-[#334155] cursor-pointer"
        >
          <Bell size={12} className="text-[#64748b] fill-[#94a3b8]" />
          <span className="tabular-nums font-medium">{savedNotificationCount}</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* MODAL 1: PRODUCT CATALOG SEARCH                              */}
      {/* ============================================================ */}
      {showCatalogModal && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowCatalogModal(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#eaf2fc] border-2 border-[#6c9ad3] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2 bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#0d2b5e]">
                <FileSearch size={15} />
                <span>Product Lookup — Select Item for Row #{currentDraft.focusedRowIdx + 1}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCatalogModal(false)}
                className="p-0.5 bg-white hover:bg-[#e11d48] hover:text-white border border-[#8db2e3] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-3 space-y-2">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-2 text-[#64748b]" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search by product code, name, or category..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-[#8db2e3] text-[12px] focus:outline-none focus:border-[#3b82f6]"
                />
              </div>

              <div className="max-h-[320px] overflow-y-auto bg-white border border-[#8db2e3]">
                <table className="w-full border-collapse text-[12px]">
                  <thead className="bg-[#d7e6f8] text-[#0d2b5e] sticky top-0">
                    <tr>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Code</th>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Product Name</th>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Model No</th>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Serial No</th>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Department</th>
                      <th className="p-2 text-right border-b border-[#8db2e3]">Stock</th>
                      <th className="p-2 text-right border-b border-[#8db2e3]">Sell Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredModalProducts.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() =>
                          handleSelectCatalogProductForRow(currentDraft.focusedRowIdx, p)
                        }
                        className="hover:bg-[#dcebfa] border-b border-[#e5effb] cursor-pointer"
                      >
                        <td className="p-2 font-mono font-semibold text-[#1e3a8a]">{p.code}</td>
                        <td className="p-2">
                          <div className="font-semibold text-[#0f172a]">{p.name}</div>
                          <div className="text-[11px] text-[#475569]">{p.bengaliName}</div>
                        </td>
                        <td className="p-2 font-mono text-[11px] font-semibold text-[#0369a1] whitespace-nowrap">
                          {p.modelNo || "-"}
                        </td>
                        <td className="p-2 font-mono text-[11px] text-[#334155] whitespace-nowrap">
                          {p.serialNo || "-"}
                        </td>
                        <td className="p-2 text-[#334155]">{p.category}</td>
                        <td className="p-2 text-right font-mono">
                          {p.stockQty} {p.unit}
                        </td>
                        <td className="p-2 text-right font-mono font-bold text-[#0d2b5e]">
                          {p.sellingRate.toFixed(2)}৳
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: INLINE QUICK PURCHASE                               */}
      {/* ============================================================ */}
      {showInlineQuickPurchase && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowInlineQuickPurchase(false)}
        >
          <div
            className="w-full max-w-md bg-[#eaf2fc] border-2 border-[#6c9ad3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2 bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#0d2b5e]">
                Quick Purchase — Instant Product Purchase & Add to Invoice
              </span>
              <button
                type="button"
                onClick={() => setShowInlineQuickPurchase(false)}
                className="p-0.5 bg-white border border-[#8db2e3] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleQuickPurchaseSubmit} className="p-4 space-y-3 text-[12px]">
              <div>
                <label className="block mb-1 font-semibold text-[#0f172a]">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={qpName}
                  onChange={(e) => setQpName(e.target.value)}
                  placeholder="e.g. 8mm Frosted Glass Sheet"
                  className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                />
              </div>
              <div className="p-2.5 rounded bg-[#f3f7fd] border border-[#b2cef2] space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="font-semibold text-[#0f172a] text-[11.5px]">Model No</label>
                      <button
                        type="button"
                        onClick={() => {
                          const clean = (qpName || "GL").replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase();
                          setQpModelNo(`MDL-${clean || "PROD"}-${Math.floor(10 + Math.random() * 90)}`);
                        }}
                        className="text-[10px] text-[#2563eb] hover:underline cursor-pointer"
                      >
                        Auto
                      </button>
                    </div>
                    <input
                      type="text"
                      value={qpModelNo}
                      onChange={(e) => setQpModelNo(e.target.value)}
                      placeholder="e.g. GL-08MM-FROST"
                      className="w-full px-2 py-1 bg-white border border-[#8db2e3] font-mono text-[11px] focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="font-semibold text-[#0f172a] text-[11.5px]">Serial No</label>
                      <button
                        type="button"
                        onClick={() => {
                          setQpSerialNo(`SN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
                        }}
                        className="text-[10px] text-[#059669] hover:underline cursor-pointer"
                      >
                        Auto
                      </button>
                    </div>
                    <input
                      type="text"
                      value={qpSerialNo}
                      onChange={(e) => setQpSerialNo(e.target.value)}
                      placeholder="e.g. SN-2026-9021"
                      className="w-full px-2 py-1 bg-white border border-[#8db2e3] font-mono text-[11px] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-[#0f172a]">Department</label>
                  <input
                    type="text"
                    value={qpDept}
                    onChange={(e) => setQpDept(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-[#0f172a]">Stock Qty</label>
                  <input
                    type="number"
                    value={qpQty}
                    onChange={(e) => setQpQty(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-[#0f172a]">
                    Purchase Rate (৳)
                  </label>
                  <input
                    type="number"
                    value={qpBuyRate}
                    onChange={(e) => setQpBuyRate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-[#0f172a]">
                    Sell Rate (৳)
                  </label>
                  <input
                    type="number"
                    value={qpSellRate}
                    onChange={(e) => setQpSellRate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInlineQuickPurchase(false)}
                  className="px-3 py-1.5 bg-white border border-[#8db2e3] text-[#334155] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-semibold cursor-pointer"
                >
                  Add &amp; Insert to Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: INLINE QUICK RETURN                                 */}
      {/* ============================================================ */}
      {showInlineQuickReturn && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowInlineQuickReturn(false)}
        >
          <div
            className="w-full max-w-md bg-[#eaf2fc] border-2 border-[#6c9ad3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2 bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#0d2b5e]">
                Quick Return — Returned Item Adjustment (Exchange / Credit)
              </span>
              <button
                type="button"
                onClick={() => setShowInlineQuickReturn(false)}
                className="p-0.5 bg-white border border-[#8db2e3] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleQuickReturnSubmit} className="p-4 space-y-3 text-[12px]">
              <div>
                <label className="block mb-1 font-semibold text-[#0f172a]">
                  Returned Product *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={qrProductName}
                  onChange={(e) => setQrProductName(e.target.value)}
                  placeholder="Enter returned product name"
                  className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-semibold text-[#0f172a]">Return Qty</label>
                  <input
                    type="number"
                    value={qrQty}
                    onChange={(e) => setQrQty(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-semibold text-[#0f172a]">Rate (৳)</label>
                  <input
                    type="number"
                    value={qrRate}
                    onChange={(e) => setQrRate(e.target.value)}
                    className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-1 font-semibold text-[#0f172a]">Reason</label>
                <input
                  type="text"
                  value={qrReason}
                  onChange={(e) => setQrReason(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-[#8db2e3] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInlineQuickReturn(false)}
                  className="px-3 py-1.5 bg-white border border-[#8db2e3] text-[#334155] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#e11d48] hover:bg-[#be123c] text-white font-semibold cursor-pointer"
                >
                  Apply Return Credit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: SAVED INVOICES NOTIFICATION DRAWER                  */}
      {/* ============================================================ */}
      {showSavedListDrawer && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowSavedListDrawer(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#eaf2fc] border-2 border-[#6c9ad3] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2 bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#0d2b5e]">
                Saved Sell Invoices ({recentSavedSales.length})
              </span>
              <button
                type="button"
                onClick={() => setShowSavedListDrawer(false)}
                className="p-0.5 bg-white border border-[#8db2e3] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-3 max-h-[360px] overflow-y-auto bg-white">
              {recentSavedSales.length === 0 ? (
                <p className="text-center py-8 text-[12px] text-[#64748b]">
                  No invoices saved yet.
                </p>
              ) : (
                <table className="w-full border-collapse text-[12px]">
                  <thead className="bg-[#dce9f9] text-[#0d2b5e]">
                    <tr>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Memo No</th>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Date</th>
                      <th className="p-2 text-left border-b border-[#8db2e3]">Customer</th>
                      <th className="p-2 text-right border-b border-[#8db2e3]">Total</th>
                      <th className="p-2 text-center border-b border-[#8db2e3]">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSavedSales.slice(0, 25).map((s) => (
                      <tr key={s.id} className="border-b border-[#eef4fc] hover:bg-[#f4f8fe]">
                        <td className="p-2 font-mono font-bold text-[#1d4ed8]">{s.invoiceNo}</td>
                        <td className="p-2 font-mono">{s.date}</td>
                        <td className="p-2">{s.customerName}</td>
                        <td className="p-2 text-right font-mono font-bold">
                          {s.totalAmount.toFixed(2)}৳
                        </td>
                        <td className="p-2 text-center font-semibold text-[#15803d]">
                          {s.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 5: PRINT PREVIEW (A4 CASH MEMO / 80MM POS RECEIPT)     */}
      {/* ============================================================ */}
      {printPreviewMode && (
        <div
          className="fixed inset-0 bg-slate-950/70 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPrintPreviewMode(null)}
        >
          <div
            className={cn(
              "bg-white text-slate-900 shadow-2xl border border-slate-300 my-auto",
              printPreviewMode === "pos" ? "w-full max-w-[360px]" : "w-full max-w-3xl"
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Non-print Action Bar */}
            <div className="px-4 py-2.5 bg-[#dce9f9] border-b border-[#8db2e3] flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2 text-[12px] font-bold text-[#0d2b5e]">
                <Printer size={15} />
                <span>
                  {printPreviewMode === "pos" ? "POS Thermal Receipt (80mm)" : "Cash Memo / Sell Invoice"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPrintPreviewMode(printPreviewMode === "a4" ? "pos" : "a4")
                  }
                  className="px-2.5 py-1 bg-white border border-[#8db2e3] text-[11px] font-semibold text-[#0d2b5e] cursor-pointer"
                >
                  Switch to {printPreviewMode === "a4" ? "POS 80mm" : "A4 Memo"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1 bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Printer size={12} />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintPreviewMode(null)}
                  className="p-1 bg-white hover:bg-[#e11d48] hover:text-white border border-[#8db2e3] cursor-pointer"
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* Printable Invoice Body */}
            <div className="p-6 space-y-4 text-[12px]">
              <div className="text-center border-b border-slate-300 pb-3">
                <h2 className="text-lg font-black text-slate-900">
                  {companyProfile.bengaliName}
                </h2>
                <p className="text-xs font-bold text-slate-700 uppercase">
                  {companyProfile.name}
                </p>
                <p className="text-[11px] text-slate-600">{companyProfile.address}</p>
                <p className="text-[11px] text-slate-600 font-mono">
                  Phone: {companyProfile.phone}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11.5px] border-b border-slate-200 pb-3">
                <div>
                  <div>
                    <strong>Customer:</strong> {previewData.customerName}
                  </div>
                  <div>
                    <strong>Mobile:</strong> {previewData.customerMobile}
                  </div>
                  <div>
                    <strong>Address:</strong> {previewData.customerAddress}
                  </div>
                </div>
                <div className="text-right">
                  <div>
                    <strong>Memo No:</strong>{" "}
                    <span className="font-mono font-bold text-[#1d4ed8]">{previewData.invoiceNo}</span>
                  </div>
                  <div>
                    <strong>Date:</strong>{" "}
                    <span className="font-mono">{previewData.date}</span>
                  </div>
                  {previewData.rackTableNo && previewData.rackTableNo !== "—" && (
                    <div className="text-[11px] text-[#0369a1] font-medium mt-0.5">
                      <strong>Rack / Table:</strong>{" "}
                      <span className="font-sans font-semibold bg-[#e0f2fe] text-[#0369a1] px-1 py-0.5 rounded">
                        {previewData.rackTableNo}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <table className="w-full border-collapse text-[11.5px]">
                <thead>
                  <tr className="border-y border-slate-400 bg-slate-100 text-left">
                    <th className="py-1.5 px-2">Products</th>
                    {printPreviewMode === "a4" && (
                      <th className="py-1.5 px-2">Department</th>
                    )}
                    <th className="py-1.5 px-2 text-right">Qty</th>
                    <th className="py-1.5 px-2 text-right">Rate</th>
                    <th className="py-1.5 px-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={printPreviewMode === "a4" ? 5 : 4}
                        className="py-6 text-center text-slate-400"
                      >
                        No items entered
                      </td>
                    </tr>
                  ) : (
                    previewData.items.map((item, i) => (
                      <tr key={i} className="border-b border-slate-200">
                        <td className="py-1.5 px-2">
                          <div className="font-medium text-slate-900">{item.description}</div>
                          {(item.modelNo || item.serialNo || item.rackNo) && (
                            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-2 mt-0.5 flex-wrap">
                              {item.modelNo && <span>Model: <strong>{item.modelNo}</strong></span>}
                              {item.modelNo && item.serialNo && <span>•</span>}
                              {item.serialNo && <span>S/N: <strong>{item.serialNo}</strong></span>}
                              {item.rackNo && (
                                <span className="font-sans font-medium text-[#0369a1] bg-[#e0f2fe] px-1 rounded">
                                  Rack/Location: {item.rackNo}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        {printPreviewMode === "a4" && (
                          <td className="py-1.5 px-2 text-slate-600">{item.department}</td>
                        )}
                        <td className="py-1.5 px-2 text-right tabular-nums">{item.quantity}</td>
                        <td className="py-1.5 px-2 text-right tabular-nums">
                          {item.unitPrice.toFixed(2)}৳
                        </td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-semibold">
                          {item.total.toFixed(2)}৳
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="flex justify-end pt-2">
                <div className="w-60 space-y-1 text-[12px]">
                  <div className="flex justify-between">
                    <span>SUM Total:</span>
                    <strong className="tabular-nums">{previewData.subTotal.toFixed(2)}৳</strong>
                  </div>
                  {previewData.discountPercent > 0 && (
                    <div className="flex justify-between text-slate-700">
                      <span>Discount ({previewData.discountPercent}%):</span>
                      <span className="tabular-nums">-{previewData.discountAmount.toFixed(2)}৳</span>
                    </div>
                  )}
                  {previewData.lessAmount > 0 && (
                    <div className="flex justify-between text-slate-700">
                      <span>Less (৳):</span>
                      <span className="tabular-nums">-{previewData.lessAmount.toFixed(2)}৳</span>
                    </div>
                  )}
                  {previewData.discount > 0 &&
                    previewData.discountPercent === 0 &&
                    previewData.lessAmount === 0 && (
                      <div className="flex justify-between text-slate-700">
                        <span>Discount:</span>
                        <span className="tabular-nums">-{previewData.discount.toFixed(2)}৳</span>
                      </div>
                    )}
                  {previewData.deposit > 0 && (
                    <div className="flex justify-between text-slate-700">
                      <span>Deposit:</span>
                      <span className="tabular-nums">{previewData.deposit.toFixed(2)}৳</span>
                    </div>
                  )}
                  {previewData.ledgerPaid > 0 && (
                    <div className="flex justify-between text-slate-700">
                      <span>Ledger Paid:</span>
                      <span className="tabular-nums">{previewData.ledgerPaid.toFixed(2)}৳</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-400 pt-1 font-bold text-slate-900">
                    <span>Net Total:</span>
                    <span className="tabular-nums">{previewData.netTotal.toFixed(2)}৳</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Cash Paid:</span>
                    <span className="tabular-nums">{previewData.cashPaid.toFixed(2)}৳</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Change Calculated:</span>
                    <span className="tabular-nums">{previewData.changeAmount.toFixed(2)}৳</span>
                  </div>
                  {previewData.dueAmount > 0 && (
                    <div className="flex justify-between font-bold text-rose-700 border-t border-slate-200 pt-1">
                      <span>Balance Due:</span>
                      <span className="tabular-nums">{previewData.dueAmount.toFixed(2)}৳</span>
                    </div>
                  )}
                </div>
              </div>

              {previewData.notes && (
                <div className="text-[11px] text-slate-600 border-t border-slate-200 pt-2">
                  <strong>Notes:</strong> {previewData.notes}
                </div>
              )}

              <div className="pt-8 flex justify-between text-[11px] text-slate-600">
                <span className="border-t border-slate-400 pt-1 px-4">Customer Signature</span>
                <span className="border-t border-slate-400 pt-1 px-4">Authorized Signature</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* RIGHT-CLICK CONTEXT MENU (Normal + Full Customization Menu)  */}
      {/* ============================================================ */}
      {contextMenuPos && (
        <SellInvoiceContextMenu
          xPct={contextMenuPos.xPct}
          yPct={contextMenuPos.yPct}
          isCustomizingLayout={isCustomizingLayout}
          targetCell={contextTargetCellObj}
          onCustomizeLayout={() => setIsCustomizingLayout(true)}
          onHideCustomizationForm={() => {
            setIsCustomizingLayout(false);
            setSelectedFormCellId(null);
            setRenamingCellId(null);
          }}
          onBestFit={handleBestFitLayout}
          onSetSizeConstraint={(mode) => {
            if (contextTargetCellObj) {
              handleSetCellSizeConstraint(contextTargetCellObj.cellId, mode);
            }
          }}
          onResetLayout={handleResetLayout}
          onStartRename={() => {
            if (contextTargetCellObj) {
              startInlineRenameForCell(contextTargetCellObj);
            }
          }}
          onToggleHideText={() => {
            if (contextTargetCellObj) {
              handleToggleCellHideText(contextTargetCellObj.cellId);
            }
          }}
          onToggleCollapseTextPlaceholder={() => {
            if (contextTargetCellObj) {
              handleToggleCellCollapsePlaceholder(contextTargetCellObj.cellId);
            }
          }}
          onSetTextPosition={(pos) => {
            if (contextTargetCellObj) {
              handleSetCellTextPosition(contextTargetCellObj.cellId, pos);
            }
          }}
          onHideItem={() => {
            if (contextTargetCellObj) {
              handleHideSpecificCell(contextTargetCellObj.cellId);
            }
          }}
          onGroupItem={() => {
            if (contextTargetCellObj) {
              handleGroupSpecificCell(contextTargetCellObj.cellId);
            }
          }}
          onCreateTabbedGroup={() => {
            if (contextTargetCellObj) {
              handleCreateTabbedGroupFromCell(contextTargetCellObj.cellId);
            }
          }}
          onAddStructuralItem={(itemType) => {
            handleAddStructuralItemNearTarget(
              contextMenuTarget?.rowId || null,
              itemType
            );
          }}
          onClose={() => setContextMenuPos(null)}
        />
      )}

      {/* ============================================================ */}
      {/* FLOATING TOOL WINDOW: Customization: Sell Invoice            */}
      {/* ============================================================ */}
      {isCustomizingLayout && (
        <SellInvoiceCustomizationWindow
          rows={layoutState.rows}
          leftTopRows={layoutState.leftTopRows || []}
          extraHiddenTabTitles={layoutState.extraHiddenTabTitles}
          addedObjectModelFieldIds={layoutState.addedObjectModelFieldIds}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          selectedFormCellId={selectedFormCellId}
          onSelectFormCell={setSelectedFormCellId}
          onUndo={handleUndoLayout}
          onRedo={handleRedoLayout}
          onStartDrag={setActiveDragSource}
          onEndDrag={() => {
            setActiveDragSource(null);
            setDropIndicator(null);
            setIsLeftTopDropOver(null);
          }}
          onDropToHidden={handleDropFormItemToHidden}
          onQuickAppendField={handleQuickAppendFromHidden}
          onAddObjectModelFields={(newIds) => {
            const merged = Array.from(
              new Set([...layoutState.addedObjectModelFieldIds, ...newIds])
            );
            commitLayoutChange({
              ...layoutState,
              addedObjectModelFieldIds: merged,
            });
            showToast(
              `${newIds.length} new field(s) added to Hidden Items`,
              "success"
            );
          }}
          onRemoveCustomField={(removeId) => {
            commitLayoutChange({
              ...layoutState,
              addedObjectModelFieldIds: layoutState.addedObjectModelFieldIds.filter(
                (id) => id !== removeId
              ),
            });
          }}
          onClose={() => {
            setIsCustomizingLayout(false);
            setSelectedFormCellId(null);
            setActiveDragSource(null);
            setDropIndicator(null);
            setIsLeftTopDropOver(null);
          }}
        />
      )}

      {/* ============================================================ */}
      {/* SELL RECORDS TOOLBAR CONTEXT MENU ([✓] Toolbar | Customize)  */}
      {/* ============================================================ */}
      {toolbarMenuPos && (
        <SellRecordsToolbarContextMenu
          xPct={toolbarMenuPos.xPct}
          yPct={toolbarMenuPos.yPct}
          showToolbar={showSellRecordsToolbar}
          onToggleToolbar={() =>
            setToolbars((prev) =>
              prev.map((t) =>
                t.id === "main" ? { ...t, visible: !t.visible } : t
              )
            )
          }
          onOpenCustomize={() => setShowBarCustomizeModal(true)}
          onClose={() => setToolbarMenuPos(null)}
        />
      )}

      {/* ============================================================ */}
      {/* SELL RECORDS GRID BODY CONTEXT MENU (New, Delete, Export...) */}
      {/* ============================================================ */}
      {gridBodyMenuPos && (
        <SellRecordsGridBodyContextMenu
          xPct={gridBodyMenuPos.xPct}
          yPct={gridBodyMenuPos.yPct}
          canDeleteRow={Boolean(
            currentDraft.rows[currentDraft.focusedRowIdx] &&
              isRowTouched(currentDraft.rows[currentDraft.focusedRowIdx])
          )}
          canOpenRelated={Boolean(
            currentDraft.rows[currentDraft.focusedRowIdx]?.productName.trim()
          )}
          showToolbar={showSellRecordsToolbar}
          onNewRecordModal={() => setShowSellRecordDetailModal(true)}
          onRequestDeleteRow={requestDeleteSelectedRow}
          onOpenRelatedRecord={() => {
            const prodName =
              currentDraft.rows[currentDraft.focusedRowIdx]?.productName || "";
            setCatalogSearch(prodName);
            setShowCatalogModal(true);
          }}
          onResetViewSettings={handleResetGridViewSettings}
          onExportRecords={handleExportGridRecords}
          onPrintPreview={() => {
            setPrintSource("draft");
            setPrintPreviewMode("a4");
          }}
          onCopyCellValue={handleCopyFocusedCellValue}
          onToggleToolbar={() =>
            setToolbars((prev) =>
              prev.map((t) =>
                t.id === "main" ? { ...t, visible: !t.visible } : t
              )
            )
          }
          onClose={() => setGridBodyMenuPos(null)}
        />
      )}

      {/* ============================================================ */}
      {/* SELL RECORDS COLUMN HEADER CONTEXT MENU (12 ITEMS)           */}
      {/* ============================================================ */}
      {colHeaderMenu && (
        <SellRecordsColumnHeaderContextMenu
          xPct={colHeaderMenu.xPct}
          yPct={colHeaderMenu.yPct}
          colId={colHeaderMenu.colId}
          currentSort={gridSort}
          groupedByColId={groupedByColId}
          showGroupByBox={showGroupByBox}
          showFindPanel={showFindPanel}
          showAutoFilterRow={showAutoFilterRow}
          canHideColumn={visibleGridColIds.length > 1}
          onSortAsc={() => setGridSort({ colId: colHeaderMenu.colId, dir: "asc" })}
          onSortDesc={() => setGridSort({ colId: colHeaderMenu.colId, dir: "desc" })}
          onClearSorting={() => setGridSort(null)}
          onGroupByThisColumn={() => {
            setGroupedByColId((prev) =>
              prev === colHeaderMenu.colId ? null : colHeaderMenu.colId
            );
            setShowGroupByBox(true);
          }}
          onToggleGroupByBox={() => setShowGroupByBox((v) => !v)}
          onHideThisColumn={() => {
            const target = colHeaderMenu.colId;
            if (visibleGridColIds.length <= 1) return;
            setVisibleGridColIds((prev) => prev.filter((c) => c !== target));
            setChooserColIds((prev) =>
              prev.includes(target) ? prev : [...prev, target]
            );
          }}
          onOpenColumnChooser={() => setShowColumnChooser(true)}
          onBestFitColumn={() => showToast("Column Best Fit applied", "success")}
          onBestFitAllColumns={() =>
            showToast("Best Fit (all columns) applied", "success")
          }
          onOpenFilterEditor={() => setShowFilterEditorModal(true)}
          onToggleFindPanel={() => setShowFindPanel((v) => !v)}
          onToggleAutoFilterRow={() => setShowAutoFilterRow((v) => !v)}
          onClose={() => setColHeaderMenu(null)}
        />
      )}

      {/* ============================================================ */}
      {/* FLOATING WINDOW: Customization: Sell Record (Column Chooser) */}
      {/* ============================================================ */}
      {showColumnChooser && (
        <SellRecordColumnChooserWindow
          visibleColumnIds={visibleGridColIds}
          availableChooserColumnIds={chooserColIds}
          onShowColumnOnGrid={(colId) => {
            setVisibleGridColIds((prev) =>
              prev.includes(colId) ? prev : [...prev, colId]
            );
          }}
          onHideColumnFromGrid={(colId) => {
            if (visibleGridColIds.length <= 1) return;
            setVisibleGridColIds((prev) => prev.filter((c) => c !== colId));
            setChooserColIds((prev) =>
              prev.includes(colId) ? prev : [...prev, colId]
            );
          }}
          onAddObjectModelColumns={(newColIds) => {
            setChooserColIds((prev) => Array.from(new Set([...prev, ...newColIds])));
            showToast(
              `${newColIds.length} column(s) added to Customization: Sell Record`,
              "success"
            );
          }}
          onRemoveChooserColumn={(colId) =>
            setChooserColIds((prev) => prev.filter((c) => c !== colId))
          }
          onStartDragChooserColumn={setDraggingChooserColId}
          onClose={() => setShowColumnChooser(false)}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL: Bar Manager "Customization" (Toolbars/Commands/Opts)  */}
      {/* ============================================================ */}
      {showBarCustomizeModal && (
        <SellRecordsBarCustomizationModal
          toolbars={toolbars}
          onToggleToolbarId={(id) =>
            setToolbars((prev) =>
              prev.map((t) => (t.id === id ? { ...t, visible: !t.visible } : t))
            )
          }
          onCreateToolbar={(name) =>
            setToolbars((prev) => [
              ...prev,
              {
                id: "tb-" + Date.now(),
                name,
                visible: true,
                builtIn: false,
              },
            ])
          }
          onRenameToolbar={(id, name) =>
            setToolbars((prev) =>
              prev.map((t) => (t.id === id ? { ...t, name } : t))
            )
          }
          onDeleteToolbar={(id) =>
            setToolbars((prev) => prev.filter((t) => t.id !== id))
          }
          onResetToolbar={(id) => {
            setToolbars((prev) =>
              prev.map((t) =>
                t.id === id
                  ? { ...t, visible: true, name: t.builtIn ? "Toolbar" : t.name }
                  : t
              )
            );
          }}
          onClose={() => setShowBarCustomizeModal(false)}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL: "Sell Record" Detail Window (Ctrl+N / Context -> New) */}
      {/* ============================================================ */}
      {showSellRecordDetailModal && (
        <SellRecordDetailModal
          products={allLookupProducts}
          invoiceMemo={currentDraft.memoNo}
          invoiceDateFormatted={formatDateDdMmYyyy(currentDraft.dateIso)}
          onSaveRecord={(rec, closeAfter) =>
            handleSaveFromSellRecordModal(rec, closeAfter)
          }
          onClose={() => setShowSellRecordDetailModal(false)}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL: Filter Editor                                         */}
      {/* ============================================================ */}
      {showFilterEditorModal && (
        <SellRecordFilterEditorModal
          filterQuery={findPanelQuery}
          onApplyFilter={(q) => {
            setFindPanelQuery(q);
            if (q.trim()) setShowFindPanel(true);
          }}
          onClose={() => setShowFilterEditorModal(false)}
        />
      )}

      {/* ============================================================ */}
      {/* NATIVE ERP CONFIRMATION DIALOGS                              */}
      {/* ============================================================ */}
      {confirmDialogState?.kind === "resetLayout" && (
        <ErpNativeConfirmModal
          title="Layout reset confirmation"
          message="You are about to reset your layout customizations. Do you want to proceed?"
          iconType="info"
          onYes={() => {
            setConfirmDialogState(null);
            executeConfirmedResetLayout();
          }}
          onNo={() => setConfirmDialogState(null)}
        />
      )}

      {confirmDialogState?.kind === "deleteRow" && (
        <ErpNativeConfirmModal
          title="Delete"
          message="You are about to delete the selected record(s). Do you want to proceed?"
          iconType="warning"
          onYes={() => {
            setConfirmDialogState(null);
            handleDeleteRow();
          }}
          onNo={() => setConfirmDialogState(null)}
        />
      )}

      {confirmDialogState?.kind === "unsavedClose" && (
        <ErpNativeConfirmModal
          title="ASTGD Business Management"
          message="Do you want to save changes?"
          iconType="warning"
          showCancel
          onYes={() => {
            const target = confirmDialogState.closeTarget;
            setConfirmDialogState(null);
            const savedOk = handleSaveInvoice(false);
            if (savedOk) {
              if (target === "home") {
                onCloseToHome();
              } else {
                const nextTabs = tabs.filter((_, i) => i !== target.tabIdx);
                setTabs(nextTabs);
                setActiveTabIdx(Math.min(activeTabIdx, nextTabs.length - 1));
              }
            }
          }}
          onNo={() => {
            const target = confirmDialogState.closeTarget;
            setConfirmDialogState(null);
            if (target === "home") {
              onCloseToHome();
            } else {
              const nextTabs = tabs.filter((_, i) => i !== target.tabIdx);
              setTabs(nextTabs);
              setActiveTabIdx(Math.min(activeTabIdx, nextTabs.length - 1));
            }
          }}
          onCancel={() => setConfirmDialogState(null)}
        />
      )}

      {/* ============================================================ */}
      {/* NATIVE ERP VALIDATION ERROR WINDOW ("Total" > "0")           */}
      {/* ============================================================ */}
      {validationErrorPopup && (
        <ErpValidationErrorModal
          contextLabel={validationErrorPopup.contextLabel}
          errorMessage={validationErrorPopup.errorMessage}
          onClose={() => setValidationErrorPopup(null)}
        />
      )}
    </div>
  );
};
