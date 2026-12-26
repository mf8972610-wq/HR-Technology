import React, { useState, useMemo } from "react";
import { UNIT_OPTIONS } from "../lib/unitConfig";
import {
  FilePlus2,
  X,
  RotateCcw,
  Share,
  Printer,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowDownAZ,
  ArrowUpZA,
  Columns3,
  Filter,
  Search,
  Save,
  Undo2,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Minus,
  Square,
  PlusSquare,
  MinusSquare,
  AlertTriangle,
  Info,
  XCircle,
  MoveHorizontal,
  Layers,
  EyeOff,
  ExternalLink,
  PanelTop,
} from "lucide-react";
import { cn } from "../lib/utils";
import { ProductItem } from "./EnterpriseOptionViews";

// ============================================================================
// 1. GRID COLUMN DEFINITIONS & OBJECT MODEL FOR "SELL RECORD"
// ============================================================================
export interface SellGridColumnDef {
  id: string;
  label: string;
  defaultVisible?: boolean;
  align?: "left" | "right";
  widthClass: string;
  editable?: boolean;
}

export const ALL_SELL_GRID_COLUMNS: SellGridColumnDef[] = [
  {
    id: "productName",
    label: "Products",
    defaultVisible: true,
    align: "left",
    widthClass: "w-[22%]",
    editable: true,
  },
  {
    id: "productModelNo",
    label: "Model No",
    defaultVisible: true,
    align: "left",
    widthClass: "w-[13%]",
    editable: true,
  },
  {
    id: "productSerialNo",
    label: "Serial No",
    defaultVisible: true,
    align: "left",
    widthClass: "w-[13%]",
    editable: true,
  },
  {
    id: "department",
    label: "Department",
    defaultVisible: true,
    align: "left",
    widthClass: "w-[14%]",
    editable: true,
  },
  {
    id: "qty",
    label: "Qty",
    defaultVisible: true,
    align: "right",
    widthClass: "w-[8%]",
    editable: true,
  },
  {
    id: "sellRate",
    label: "Sell Rate",
    defaultVisible: true,
    align: "right",
    widthClass: "w-[10%]",
    editable: true,
  },
  {
    id: "editableTotal",
    label: "Editable Total",
    defaultVisible: true,
    align: "right",
    widthClass: "w-[10%]",
    editable: true,
  },
  {
    id: "total",
    label: "Total",
    defaultVisible: true,
    align: "right",
    widthClass: "w-[10%]",
    editable: false,
  },
  // Extra columns available via Column Chooser -> Add... -> Object Model (Sell Record)
  { id: "alignMulti", label: "Align Multi", align: "left", widthClass: "w-[110px]", editable: true },
  { id: "bonusQty", label: "Bonus Quantity", align: "right", widthClass: "w-[115px]", editable: true },
  { id: "category", label: "Category", align: "left", widthClass: "w-[120px]", editable: true },
  { id: "costRate", label: "Cost Rate", align: "right", widthClass: "w-[110px]", editable: true },
  { id: "creationDate", label: "Creation Date", align: "left", widthClass: "w-[115px]", editable: false },
  { id: "discountAmount", label: "Discount Amount", align: "right", widthClass: "w-[125px]", editable: true },
  { id: "discountPct", label: "Discount [%]", align: "right", widthClass: "w-[105px]", editable: true },
  { id: "lastPurchasedFrom", label: "Last Purchased From", align: "left", widthClass: "w-[140px]", editable: true },
  { id: "measurementUnit", label: "Measurement Unit", align: "left", widthClass: "w-[130px]", editable: true },
  { id: "oid", label: "Oid", align: "left", widthClass: "w-[110px]", editable: false },
  { id: "productLength", label: "Length", align: "right", widthClass: "w-[95px]", editable: true },
  { id: "rackNo", label: "Rack / Location", align: "left", widthClass: "w-[125px]", editable: true },
  { id: "sellDate", label: "Sell Date", align: "left", widthClass: "w-[110px]", editable: false },
  { id: "sellInvoiceMemo", label: "Sell Invoice", align: "left", widthClass: "w-[110px]", editable: false },
  { id: "invoiceSerialNo", label: "Sell Invoice.Serial No", align: "left", widthClass: "w-[135px]", editable: true },
  { id: "invoiceInternalSerialNo", label: "Sell Invoice._serialNo", align: "left", widthClass: "w-[135px]", editable: true },
  { id: "totalCostValue", label: "Total Cost Value", align: "right", widthClass: "w-[125px]", editable: false },
  { id: "totalWithVat", label: "Total With Vat", align: "right", widthClass: "w-[120px]", editable: false },
  { id: "vatPct", label: "VAT(%)", align: "right", widthClass: "w-[95px]", editable: true },
  { id: "vatTotal", label: "Vat Total", align: "right", widthClass: "w-[110px]", editable: false },
];

export const DEFAULT_VISIBLE_SELL_COLUMN_IDS = ALL_SELL_GRID_COLUMNS.filter(
  (c) => c.defaultVisible
).map((c) => c.id);

export const SELL_GRID_COLUMN_MAP: Record<string, SellGridColumnDef> =
  ALL_SELL_GRID_COLUMNS.reduce<Record<string, SellGridColumnDef>>((acc, col) => {
    acc[col.id] = col;
    return acc;
  }, {});

interface SellRecordOmNode {
  id: string;
  label: string;
  colId?: string;
  alwaysBound?: boolean;
  children?: SellRecordOmNode[];
}

const SELL_RECORD_OBJECT_MODEL_TREE: SellRecordOmNode[] = [
  { id: "sr-align-multi", label: "Align Multi", colId: "alignMulti" },
  { id: "sr-bonus-qty", label: "Bonus Quantity", colId: "bonusQty" },
  {
    id: "sr-category",
    label: "Category",
    colId: "category",
    children: [
      { id: "sr-cat-name", label: "Category Name", colId: "category" },
      { id: "sr-cat-oid", label: "Oid", colId: "oid" },
    ],
  },
  { id: "sr-cost-rate", label: "Cost Rate", colId: "costRate" },
  { id: "sr-creation-date", label: "Creation Date", colId: "creationDate" },
  { id: "sr-disc-amt", label: "Discount Amount", colId: "discountAmount" },
  { id: "sr-disc-pct", label: "Discount [%]", colId: "discountPct" },
  { id: "sr-editable-total", label: "Editable Total", colId: "editableTotal", alwaysBound: true },
  { id: "sr-last-purch", label: "Last Purchased From", colId: "lastPurchasedFrom" },
  {
    id: "sr-meas-unit",
    label: "Measurement Unit",
    colId: "measurementUnit",
    children: [{ id: "sr-meas-name", label: "Unit Name", colId: "measurementUnit" }],
  },
  { id: "sr-oid", label: "Oid", colId: "oid" },
  {
    id: "sr-products",
    label: "Products",
    colId: "productName",
    alwaysBound: true,
    children: [
      { id: "sr-prod-dept", label: "Department", colId: "department", alwaysBound: true },
      { id: "sr-prod-len", label: "Length", colId: "productLength" },
      { id: "sr-prod-model", label: "Model No", colId: "productModelNo", alwaysBound: true },
      { id: "sr-prod-serial", label: "Serial No", colId: "productSerialNo", alwaysBound: true },
      { id: "sr-prod-rack", label: "Rack / Location", colId: "rackNo" },
    ],
  },
  { id: "sr-qty", label: "Quantity", colId: "qty", alwaysBound: true },
  { id: "sr-sell-date", label: "Sell Date", colId: "sellDate" },
  {
    id: "sr-sell-invoice",
    label: "Sell Invoice",
    colId: "sellInvoiceMemo",
    children: [
      { id: "sr-inv-serial", label: "Serial No", colId: "invoiceSerialNo" },
      { id: "sr-inv-iserial", label: "_serialNo", colId: "invoiceInternalSerialNo" },
    ],
  },
  { id: "sr-sell-rate", label: "Sell Rate", colId: "sellRate", alwaysBound: true },
  { id: "sr-total", label: "Total", colId: "total", alwaysBound: true },
  { id: "sr-total-cost", label: "Total Cost Value", colId: "totalCostValue" },
  { id: "sr-total-vat", label: "Total With Vat", colId: "totalWithVat" },
  { id: "sr-vat-pct", label: "VAT(%)", colId: "vatPct" },
  { id: "sr-vat-tot", label: "Vat Total", colId: "vatTotal" },
];

// ============================================================================
// 2. AUTHENTIC GLASS & HARDWARE LOOKUP RECORDS (MATCHING VIDEO 02:05 & 02:12)
// ============================================================================
export const GLASS_HARDWARE_SEED_PRODUCTS: ProductItem[] = [
  {
    id: "gh-1",
    code: "HW-4MM-RUB",
    name: "4MM Rubber",
    bengaliName: "4MM Rubber",
    modelNo: "HW-MDL-4RUB",
    serialNo: "SN-2026-HW001",
    category: "Hardware",
    brand: "Deshi",
    unit: "Ft",
    stockQty: 500,
    purchaseRate: 20,
    sellingRate: 35,
  },
  {
    id: "gh-2",
    code: "GL-25-BEL",
    name: "2.5mm Belgian Mirror single",
    bengaliName: "2.5mm Belgian Mirror",
    modelNo: "GL-MDL-25BEL",
    serialNo: "SN-2026-GL002",
    category: "Glass",
    brand: "Belgian",
    unit: "Sq.Ft",
    stockQty: 220,
    purchaseRate: 110,
    sellingRate: 155,
  },
  {
    id: "gh-3",
    code: "GL-5-COF",
    name: "5mm Coffee Artibolt New",
    bengaliName: "5mm Coffee Artibolt",
    modelNo: "GL-MDL-5COF",
    serialNo: "SN-2026-GL003",
    category: "Glass",
    brand: "Imported",
    unit: "Sq.Ft",
    stockQty: 180,
    purchaseRate: 195,
    sellingRate: 265,
  },
  {
    id: "gh-4",
    code: "GL-6-OCEAN",
    name: "6mm Ocean Blue Marcury Bideshi",
    bengaliName: "6mm Ocean Blue Mercury Imported",
    modelNo: "GL-MDL-6OCN",
    serialNo: "SN-2026-GL004",
    category: "Glass",
    brand: "Bideshi",
    unit: "Sq.Ft",
    stockQty: 310,
    purchaseRate: 220,
    sellingRate: 295,
  },
  {
    id: "gh-5",
    code: "GL-35-MIR",
    name: "3.5mm Mirror Desi",
    bengaliName: "3.5mm Mirror Local",
    modelNo: "GL-MDL-35MIR",
    serialNo: "SN-2026-GL005",
    category: "Glass",
    brand: "Desi",
    unit: "Sq.Ft",
    stockQty: 400,
    purchaseRate: 140,
    sellingRate: 190,
  },
  {
    id: "gh-6",
    code: "GL-35-WHT",
    name: "3.5mm White Desi",
    bengaliName: "3.5mm White Local",
    modelNo: "GL-MDL-35WHT",
    serialNo: "SN-2026-GL006",
    category: "Glass",
    brand: "Desi",
    unit: "Sq.Ft",
    stockQty: 350,
    purchaseRate: 130,
    sellingRate: 175,
  },
  {
    id: "gh-7",
    code: "GL-GRN-MIR",
    name: "Green Mirror Bideshi",
    bengaliName: "Green Mirror Imported",
    modelNo: "GL-MDL-GRNMIR",
    serialNo: "SN-2026-GL007",
    category: "Glass",
    brand: "Bideshi",
    unit: "Sq.Ft",
    stockQty: 145,
    purchaseRate: 240,
    sellingRate: 320,
  },
  {
    id: "gh-8",
    code: "GL-GRN-OCN-KAJ",
    name: "Green Ocean Blue Marcury Bideshi + Kajal Blue Desi Marcury",
    bengaliName: "Green Ocean Blue + Kajal Blue Local Mercury",
    modelNo: "GL-MDL-OCNKAJ",
    serialNo: "SN-2026-GL008",
    category: "Glass",
    brand: "Mixed",
    unit: "Sq.Ft",
    stockQty: 95,
    purchaseRate: 260,
    sellingRate: 350,
  },
  {
    id: "gh-9",
    code: "GL-GRN-OCN",
    name: "Green Ocean Blue Marcury Bideshi",
    bengaliName: "Green Ocean Blue Mercury Imported",
    modelNo: "GL-MDL-GRNOCN",
    serialNo: "SN-2026-GL009",
    category: "Glass",
    brand: "Bideshi",
    unit: "Sq.Ft",
    stockQty: 160,
    purchaseRate: 230,
    sellingRate: 310,
  },
  {
    id: "gh-10",
    code: "GL-GRN-KAJ",
    name: "Green Kajal Blue Marcury Bideshi",
    bengaliName: "Green Kajal Blue Mercury Imported",
    modelNo: "GL-MDL-GRNKAJ",
    serialNo: "SN-2026-GL010",
    category: "Glass",
    brand: "Bideshi",
    unit: "Sq.Ft",
    stockQty: 175,
    purchaseRate: 235,
    sellingRate: 315,
  },
  {
    id: "gh-11",
    code: "GL-GRN-CRY",
    name: "Green Crystal Bideshi",
    bengaliName: "Green Crystal Imported",
    modelNo: "GL-MDL-GRNCRY",
    serialNo: "SN-2026-GL011",
    category: "Glass",
    brand: "Bideshi",
    unit: "Sq.Ft",
    stockQty: 130,
    purchaseRate: 270,
    sellingRate: 360,
  },
  {
    id: "gh-12",
    code: "GL-GRN-WHT",
    name: "Green White Deshi",
    bengaliName: "Green White Local",
    modelNo: "GL-MDL-GRNWHT",
    serialNo: "SN-2026-GL012",
    category: "Glass",
    brand: "Deshi",
    unit: "Sq.Ft",
    stockQty: 260,
    purchaseRate: 150,
    sellingRate: 205,
  },
];

export function mergeLookupProducts(catalogProducts: ProductItem[]): ProductItem[] {
  const seenNames = new Set<string>();
  const merged: ProductItem[] = [];
  for (const item of [...GLASS_HARDWARE_SEED_PRODUCTS, ...catalogProducts]) {
    const key = item.name.toLowerCase().trim();
    if (!seenNames.has(key)) {
      seenNames.add(key);
      merged.push(item);
    }
  }
  return merged;
}

// ============================================================================
// 3. VIEWPORT COORDINATE MAPPER (PURE TAILWIND, ZERO INLINE STYLES)
// ============================================================================
const POPUP_X_CLASSES = [
  "left-2",
  "left-[8%]",
  "left-[15%]",
  "left-[22%]",
  "left-[30%]",
  "left-[38%]",
  "left-[46%]",
  "left-[54%]",
  "left-[62%]",
  "right-64",
  "right-44",
  "right-24",
  "right-4",
];

const POPUP_Y_CLASSES = [
  "top-4",
  "top-[8%]",
  "top-[14%]",
  "top-[20%]",
  "top-[26%]",
  "top-[32%]",
  "top-[38%]",
  "top-[44%]",
  "top-[50%]",
  "bottom-12",
  "bottom-8",
  "bottom-4",
];

export function getSafePopupPosClass(xPct: number, yPct: number): string {
  const xi = Math.max(
    0,
    Math.min(
      POPUP_X_CLASSES.length - 1,
      Math.round((xPct / 100) * (POPUP_X_CLASSES.length - 1))
    )
  );
  const yi = Math.max(
    0,
    Math.min(
      POPUP_Y_CLASSES.length - 1,
      Math.round((yPct / 100) * (POPUP_Y_CLASSES.length - 1))
    )
  );
  return `${POPUP_X_CLASSES[xi]} ${POPUP_Y_CLASSES[yi]}`;
}

// ============================================================================
// 4. DEVEXPRESS "Type: Products" LOOKUP POPOVER (VIDEO 00:59, 01:59–02:13)
// ============================================================================
interface ProductsLookupPopoverProps {
  products: ProductItem[];
  initialFilterText: string;
  onSelectProduct: (prod: ProductItem) => void;
  onClickNewProduct: () => void;
  onClose: () => void;
}

export const ProductsLookupPopover: React.FC<ProductsLookupPopoverProps> = ({
  products,
  initialFilterText,
  onSelectProduct,
  onClickNewProduct,
  onClose,
}) => {
  const [findText, setFindText] = useState(initialFilterText || "");
  const [appliedSearch, setAppliedSearch] = useState(initialFilterText || "");
  const [selectedProdId, setSelectedProdId] = useState<string | null>(
    products[0]?.id || null
  );
  const [sortAsc, setSortAsc] = useState(false);

  const filteredList = useMemo(() => {
    const q = (findText || appliedSearch).toLowerCase().trim();
    const base = !q
      ? products
      : products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.bengaliName.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q) ||
            (p.modelNo && p.modelNo.toLowerCase().includes(q)) ||
            (p.serialNo && p.serialNo.toLowerCase().includes(q))
        );
    return [...base].sort((a, b) =>
      sortAsc ? a.category.localeCompare(b.category) : 0
    );
  }, [products, findText, appliedSearch, sortAsc]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      className="absolute left-0 top-[24px] w-[540px] sm:w-[600px] bg-[#dbe9f9] border-2 border-[#7aa3d9] shadow-2xl z-50 select-none text-[12px] text-[#0f172a]"
    >
      <div className="p-2 space-y-1.5">
        {/* Row 1: Type: [ Products ▾ ] */}
        <div className="flex items-center gap-2">
          <span className="w-[42px] shrink-0 text-[11.5px] text-[#0f172a]">Type:</span>
          <div className="flex-1 flex items-center justify-between h-[22px] px-1.5 bg-white border border-[#8db2e3] text-[11.5px]">
            <span>Products (with Model &amp; Serial No)</span>
            <span className="w-[15px] h-[18px] -mr-1 flex items-center justify-center bg-gradient-to-b from-[#e8f2fd] to-[#bfd7f3] border-l border-[#8db2e3] text-[#1e3a5f]">
              <ChevronDown size={10} />
            </span>
          </div>
        </div>

        {/* Row 2: Find: [ ... ✕ ] [ Search ] */}
        <div className="flex items-center gap-1.5">
          <span className="w-[42px] shrink-0 text-[11.5px] text-[#0f172a]">Find:</span>
          <div
            title="Filter records by text, model, serial"
            className="flex-1 flex items-center h-[22px] bg-white border border-[#8db2e3] focus-within:border-[#3b82f6] px-1.5"
          >
            <input
              type="text"
              autoFocus
              value={findText}
              onChange={(e) => {
                setFindText(e.target.value);
                setAppliedSearch(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setAppliedSearch(findText);
                  if (filteredList.length === 1) {
                    onSelectProduct(filteredList[0]);
                  }
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  onClose();
                }
              }}
              placeholder="Search by name, code, model, or serial no..."
              className="flex-1 min-w-0 text-[11.5px] text-[#0f172a] bg-transparent focus:outline-none"
            />
            {findText && (
              <button
                type="button"
                onClick={() => {
                  setFindText("");
                  setAppliedSearch("");
                }}
                title="Clear filter"
                className="text-[#64748b] hover:text-[#0f172a] cursor-pointer"
              >
                <X size={11} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAppliedSearch(findText)}
            title="Filter records by text"
            className="h-[22px] px-2.5 bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#7aa3d9] text-[11.5px] text-[#0f172a] flex items-center gap-1 cursor-pointer"
          >
            <Search size={11} className="text-[#2563eb]" />
            <span>Search</span>
          </button>
        </div>

        {/* Available records label */}
        <div className="flex items-center justify-between text-[11px] text-[#0f172a] pt-0.5">
          <span>Available records ({filteredList.length}):</span>
          <span className="text-[#475569] font-mono text-[10px]">Model &amp; Serial Verified</span>
        </div>

        {/* 5-Column Grid: Department | Model No | Items (Name + S/N) | Sell Rate */}
        <div className="h-[200px] overflow-y-auto bg-white border border-[#8db2e3]">
          <table className="w-full border-collapse table-fixed text-[11.5px]">
            <thead className="sticky top-0 z-10">
              <tr className="h-[22px] bg-gradient-to-b from-[#dce9f9] to-[#b5cfee] border-b border-[#8db2e3] text-[#0d2b5e]">
                <th className="w-[16px] border-r border-[#8db2e3] bg-[#cbdff6]" />
                <th className="w-[20%] px-1.5 border-r border-[#8db2e3] font-normal text-left truncate">
                  Department
                </th>
                <th className="w-[20%] px-1.5 border-r border-[#8db2e3] font-normal text-left truncate">
                  Model No
                </th>
                <th className="w-[44%] px-1.5 border-r border-[#8db2e3] font-normal text-left truncate">
                  Items (Name &amp; S/N)
                </th>
                <th className="w-[16%] px-1.5 font-normal text-right">Sell Rate</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((prod) => {
                const isSel = selectedProdId === prod.id;
                return (
                  <tr
                    key={prod.id}
                    onClick={() => {
                      setSelectedProdId(prod.id);
                      onSelectProduct(prod);
                    }}
                    className={cn(
                      "h-[24px] border-b border-[#e5effb] cursor-pointer",
                      isSel
                        ? "bg-[#9cc2ef] text-[#0f172a]"
                        : "hover:bg-[#dcebfa] text-[#0f172a]"
                    )}
                  >
                    <td className="border-r border-[#8db2e3] bg-[#dce9f8] text-center text-[9px]">
                      {isSel ? "▸" : ""}
                    </td>
                    <td className="px-1.5 border-r border-[#e2ecf9] truncate">
                      {prod.category}
                    </td>
                    <td className="px-1.5 border-r border-[#e2ecf9] font-mono text-[10.5px] text-[#0369a1] font-semibold truncate">
                      {prod.modelNo || "-"}
                    </td>
                    <td className="px-1.5 border-r border-[#e2ecf9] truncate">
                      <div className="truncate font-medium">{prod.name}</div>
                      <div className="text-[9.5px] text-[#475569] leading-tight flex items-center gap-1.5 truncate">
                        {prod.serialNo && (
                          <span className="font-mono">S/N: {prod.serialNo}</span>
                        )}
                        {prod.rackNo && (
                          <span className="text-[#0369a1] font-sans font-medium bg-[#e0f2fe] px-1 rounded-sm">
                            Rack: {prod.rackNo}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-1.5 text-right tabular-nums font-bold">
                      {prod.sellingRate.toFixed(2)}৳
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer with [ New ] button */}
        <div className="pt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] text-[#475569] hover:text-[#0f172a] px-1.5 py-0.5 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onClickNewProduct();
            }}
            className="w-[68px] h-[22px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#7aa3d9] text-[11.5px] text-[#0f172a] cursor-pointer"
          >
            New
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. TOOLBAR RIGHT-CLICK MENU ([✓] Toolbar | Customize...) (VIDEO 00:01, 01:23)
// ============================================================================
interface SellRecordsToolbarMenuProps {
  xPct: number;
  yPct: number;
  showToolbar: boolean;
  onToggleToolbar: () => void;
  onOpenCustomize: () => void;
  onClose: () => void;
}

export const SellRecordsToolbarContextMenu: React.FC<SellRecordsToolbarMenuProps> = ({
  xPct,
  yPct,
  showToolbar,
  onToggleToolbar,
  onOpenCustomize,
  onClose,
}) => {
  const posClass = getSafePopupPosClass(xPct, yPct);
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "fixed z-50 w-[140px] bg-[#eef5fd] border border-[#8db2e3] shadow-xl py-0.5 select-none text-[12px] text-[#0f172a]",
        posClass
      )}
    >
      <button
        type="button"
        onClick={() => {
          onToggleToolbar();
          onClose();
        }}
        className="w-full px-1.5 py-1 flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span
          className={cn(
            "w-4 h-4 flex items-center justify-center rounded-[1px]",
            showToolbar && "bg-[#fbd784] border border-[#d69e2e]"
          )}
        >
          {showToolbar && <Check size={11} strokeWidth={2.8} className="text-[#0f172a]" />}
        </span>
        <span>Toolbar</span>
      </button>
      <div className="my-0.5 ml-6 border-t border-[#bfd6f2]" />
      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenCustomize();
        }}
        className="w-full px-1.5 py-1 flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 shrink-0" />
        <span>Customize...</span>
      </button>
    </div>
  );
};

// ============================================================================
// 6. GRID BODY RIGHT-CLICK MENU (New, Delete, Export To, Print Preview, etc.)
// ============================================================================
interface SellRecordsGridBodyMenuProps {
  xPct: number;
  yPct: number;
  canDeleteRow: boolean;
  canOpenRelated: boolean;
  showToolbar: boolean;
  onNewRecordModal: () => void;
  onRequestDeleteRow: () => void;
  onOpenRelatedRecord: () => void;
  onResetViewSettings: () => void;
  onExportRecords: (format: "csv" | "xls" | "html" | "txt") => void;
  onPrintPreview: () => void;
  onCopyCellValue: () => void;
  onToggleToolbar: () => void;
  onClose: () => void;
}

export const SellRecordsGridBodyContextMenu: React.FC<SellRecordsGridBodyMenuProps> = ({
  xPct,
  yPct,
  canDeleteRow,
  canOpenRelated,
  showToolbar,
  onNewRecordModal,
  onRequestDeleteRow,
  onOpenRelatedRecord,
  onResetViewSettings,
  onExportRecords,
  onPrintPreview,
  onCopyCellValue,
  onToggleToolbar,
  onClose,
}) => {
  const [showExportSub, setShowExportSub] = useState(false);
  const posClass = getSafePopupPosClass(xPct, yPct);
  const subLeft = xPct > 65;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "fixed z-50 w-[224px] bg-[#eef5fd] border border-[#8db2e3] shadow-xl py-0.5 select-none text-[12px] text-[#0f172a]",
        posClass
      )}
    >
      {/* 1. New (Ctrl+N) */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onNewRecordModal();
        }}
        className="w-full px-1.5 py-[3px] flex items-center justify-between hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 flex items-center justify-center text-[#1e3a8a]">
            <FilePlus2 size={13} />
          </span>
          <span>New</span>
        </div>
        <span className="text-[11px] text-[#475569]">Ctrl+N</span>
      </button>

      {/* 2. Delete (Ctrl+D) */}
      <button
        type="button"
        disabled={!canDeleteRow}
        onClick={() => {
          onClose();
          onRequestDeleteRow();
        }}
        className="w-full px-1.5 py-[3px] flex items-center justify-between enabled:hover:bg-[#cde1f9] disabled:opacity-45 text-left cursor-pointer disabled:cursor-default"
      >
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 flex items-center justify-center text-[#dc2626]">
            <X size={13} strokeWidth={2.4} />
          </span>
          <span>Delete</span>
        </div>
        <span className="text-[11px] text-[#475569]">Ctrl+D</span>
      </button>

      {/* 3. Open Related Record (Ctrl+Shift+O) */}
      <button
        type="button"
        disabled={!canOpenRelated}
        onClick={() => {
          onClose();
          onOpenRelatedRecord();
        }}
        className="w-full px-1.5 py-[3px] flex items-center justify-between enabled:hover:bg-[#cde1f9] disabled:opacity-45 text-left cursor-pointer disabled:cursor-default"
      >
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 flex items-center justify-center text-[#1e3a8a]">
            <ExternalLink size={12} />
          </span>
          <span>Open Related Record</span>
        </div>
        <span className="text-[11px] text-[#475569]">Ctrl+Shift+O</span>
      </button>

      <div className="my-0.5 ml-6 border-t border-[#bfd6f2]" />

      {/* 4. Reset View Settings */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onResetViewSettings();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#2563eb]">
          <RotateCcw size={12} />
        </span>
        <span>Reset View Settings</span>
      </button>

      {/* 5. Export To ▸ */}
      <div
        className="relative"
        onMouseEnter={() => setShowExportSub(true)}
        onMouseLeave={() => setShowExportSub(false)}
      >
        <button
          type="button"
          onClick={() => setShowExportSub((v) => !v)}
          className={cn(
            "w-full px-1.5 py-[3px] flex items-center justify-between hover:bg-[#cde1f9] text-left cursor-pointer",
            showExportSub && "bg-[#cde1f9]"
          )}
        >
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 flex items-center justify-center text-[#059669]">
              <Share size={12} />
            </span>
            <span>Export To</span>
          </div>
          <ChevronRight size={12} className="text-[#334155]" />
        </button>

        {showExportSub && (
          <div
            className={cn(
              "absolute top-0 w-[155px] bg-[#eef5fd] border border-[#8db2e3] shadow-xl py-0.5 z-50",
              subLeft ? "right-full mr-[1px]" : "left-full ml-[1px]"
            )}
          >
            {(
              [
                { id: "xls", label: "XLS File (.xls)" },
                { id: "csv", label: "CSV File (.csv)" },
                { id: "html", label: "HTML File (.html)" },
                { id: "txt", label: "Text File (.txt)" },
              ] as const
            ).map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => {
                  onClose();
                  onExportRecords(fmt.id);
                }}
                className="w-full px-2.5 py-[3px] text-left hover:bg-[#cde1f9] cursor-pointer"
              >
                {fmt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 6. Print Preview... */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onPrintPreview();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#1e3a8a]">
          <Printer size={12} />
        </span>
        <span>Print Preview...</span>
      </button>

      <div className="my-0.5 ml-6 border-t border-[#bfd6f2]" />

      {/* 7. Copy Cell Value (Ctrl+Shift+C) */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onCopyCellValue();
        }}
        className="w-full px-1.5 py-[3px] flex items-center justify-between hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 flex items-center justify-center text-[#475569]">
            <Copy size={12} />
          </span>
          <span>Copy Cell Value</span>
        </div>
        <span className="text-[11px] text-[#475569]">Ctrl+Shift+C</span>
      </button>

      {/* 8. Show Toolbar */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onToggleToolbar();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span
          className={cn(
            "w-4 h-4 flex items-center justify-center rounded-[1px]",
            showToolbar && "bg-[#cde1f9] border border-[#5b9bd5]"
          )}
        >
          <PanelTop size={12} className="text-[#1e3a8a]" />
        </span>
        <span>Show Toolbar</span>
      </button>
    </div>
  );
};

// ============================================================================
// 7. COLUMN HEADER RIGHT-CLICK MENU (12 ITEMS — VIDEO 01:05, 02:15, 03:35)
// ============================================================================
interface SellRecordsColumnHeaderMenuProps {
  xPct: number;
  yPct: number;
  colId: string;
  currentSort: { colId: string; dir: "asc" | "desc" } | null;
  groupedByColId: string | null;
  showGroupByBox: boolean;
  showFindPanel: boolean;
  showAutoFilterRow: boolean;
  canHideColumn: boolean;
  onSortAsc: () => void;
  onSortDesc: () => void;
  onClearSorting: () => void;
  onGroupByThisColumn: () => void;
  onToggleGroupByBox: () => void;
  onHideThisColumn: () => void;
  onOpenColumnChooser: () => void;
  onBestFitColumn: () => void;
  onBestFitAllColumns: () => void;
  onOpenFilterEditor: () => void;
  onToggleFindPanel: () => void;
  onToggleAutoFilterRow: () => void;
  onClose: () => void;
}

export const SellRecordsColumnHeaderContextMenu: React.FC<
  SellRecordsColumnHeaderMenuProps
> = ({
  xPct,
  yPct,
  colId,
  currentSort,
  groupedByColId,
  showGroupByBox,
  showFindPanel,
  showAutoFilterRow,
  canHideColumn,
  onSortAsc,
  onSortDesc,
  onClearSorting,
  onGroupByThisColumn,
  onToggleGroupByBox,
  onHideThisColumn,
  onOpenColumnChooser,
  onBestFitColumn,
  onBestFitAllColumns,
  onOpenFilterEditor,
  onToggleFindPanel,
  onToggleAutoFilterRow,
  onClose,
}) => {
  const posClass = getSafePopupPosClass(xPct, yPct);
  const isThisSorted = currentSort?.colId === colId;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "fixed z-50 w-[190px] bg-[#eef5fd] border border-[#8db2e3] shadow-xl py-0.5 select-none text-[12px] text-[#0f172a]",
        posClass
      )}
    >
      <button
        type="button"
        onClick={() => {
          onClose();
          onSortAsc();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span
          className={cn(
            "w-4 h-4 flex items-center justify-center text-[#1d4ed8]",
            isThisSorted && currentSort?.dir === "asc" && "bg-[#fbd784]"
          )}
        >
          <ArrowDownAZ size={13} />
        </span>
        <span>Sort Ascending</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onSortDesc();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span
          className={cn(
            "w-4 h-4 flex items-center justify-center text-[#1d4ed8]",
            isThisSorted && currentSort?.dir === "desc" && "bg-[#fbd784]"
          )}
        >
          <ArrowUpZA size={13} />
        </span>
        <span>Sort Descending</span>
      </button>

      <button
        type="button"
        disabled={!isThisSorted}
        onClick={() => {
          onClose();
          onClearSorting();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 enabled:hover:bg-[#cde1f9] disabled:opacity-45 text-left cursor-pointer disabled:cursor-default"
      >
        <span className="w-4 h-4 shrink-0" />
        <span>Clear Sorting</span>
      </button>

      <div className="my-0.5 ml-6 border-t border-[#bfd6f2]" />

      <button
        type="button"
        onClick={() => {
          onClose();
          onGroupByThisColumn();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#1e3a8a]">
          <Layers size={12} />
        </span>
        <span>
          {groupedByColId === colId ? "Ungroup This Column" : "Group By This Column"}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onToggleGroupByBox();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#1e3a8a]">
          <PanelTop size={12} />
        </span>
        <span>{showGroupByBox ? "Hide Group By Box" : "Show Group By Box"}</span>
      </button>

      <button
        type="button"
        disabled={!canHideColumn}
        onClick={() => {
          onClose();
          onHideThisColumn();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 enabled:hover:bg-[#cde1f9] disabled:opacity-45 text-left cursor-pointer disabled:cursor-default"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#64748b]">
          <EyeOff size={12} />
        </span>
        <span>Hide This Column</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenColumnChooser();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#1d4ed8]">
          <Columns3 size={13} />
        </span>
        <span>Column Chooser</span>
      </button>

      <div className="my-0.5 ml-6 border-t border-[#bfd6f2]" />

      <button
        type="button"
        onClick={() => {
          onClose();
          onBestFitColumn();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#2563eb]">
          <MoveHorizontal size={12} />
        </span>
        <span>Best Fit</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onBestFitAllColumns();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 shrink-0" />
        <span>Best Fit (all columns)</span>
      </button>

      <div className="my-0.5 ml-6 border-t border-[#bfd6f2]" />

      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenFilterEditor();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#d97706]">
          <Filter size={12} />
        </span>
        <span>Filter Editor...</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onToggleFindPanel();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#2563eb]">
          <Search size={12} />
        </span>
        <span>{showFindPanel ? "Hide Find Panel" : "Show Find Panel"}</span>
      </button>

      <button
        type="button"
        onClick={() => {
          onClose();
          onToggleAutoFilterRow();
        }}
        className="w-full px-1.5 py-[3px] flex items-center gap-2 hover:bg-[#cde1f9] text-left cursor-pointer"
      >
        <span className="w-4 h-4 shrink-0" />
        <span>{showAutoFilterRow ? "Hide Auto Filter Row" : "Show Auto Filter Row"}</span>
      </button>
    </div>
  );
};

// ============================================================================
// 8. FLOATING "Customization: Sell Record" (COLUMN CHOOSER + OBJECT MODEL)
// ============================================================================
interface SellRecordColumnChooserProps {
  visibleColumnIds: string[];
  availableChooserColumnIds: string[];
  onShowColumnOnGrid: (colId: string) => void;
  onHideColumnFromGrid: (colId: string) => void;
  onAddObjectModelColumns: (colIds: string[]) => void;
  onRemoveChooserColumn: (colId: string) => void;
  onStartDragChooserColumn: (colId: string | null) => void;
  onClose: () => void;
}

export const SellRecordColumnChooserWindow: React.FC<SellRecordColumnChooserProps> = ({
  visibleColumnIds,
  availableChooserColumnIds,
  onShowColumnOnGrid,
  onHideColumnFromGrid,
  onAddObjectModelColumns,
  onRemoveChooserColumn,
  onStartDragChooserColumn,
  onClose,
}) => {
  const [searchText, setSearchText] = useState("");
  const [selectedColId, setSelectedColId] = useState<string | null>(null);
  const [showObjectModel, setShowObjectModel] = useState(false);
  const [omFilter, setOmFilter] = useState("");
  const [omExpanded, setOmExpanded] = useState<Record<string, boolean>>({});
  const [omPending, setOmPending] = useState<string[]>([]);
  const [posXPct, setPosXPct] = useState(72);
  const [posYPct, setPosYPct] = useState(58);
  const [isDropOver, setIsDropOver] = useState(false);

  const chooserItems = useMemo(() => {
    const visibleSet = new Set(visibleColumnIds);
    const q = searchText.toLowerCase().trim();
    return availableChooserColumnIds
      .filter((id) => !visibleSet.has(id))
      .map((id) => SELL_GRID_COLUMN_MAP[id])
      .filter(Boolean)
      .filter((col) => !q || col.label.toLowerCase().includes(q));
  }, [visibleColumnIds, availableChooserColumnIds, searchText]);

  const boundSet = useMemo(
    () => new Set([...visibleColumnIds, ...availableChooserColumnIds]),
    [visibleColumnIds, availableChooserColumnIds]
  );

  const filteredOmTree = useMemo(() => {
    const q = omFilter.trim().replace(/^\*+|\*+$/g, "").toLowerCase();
    if (!q) return SELL_RECORD_OBJECT_MODEL_TREE;
    return SELL_RECORD_OBJECT_MODEL_TREE.filter(
      (n) =>
        n.label.toLowerCase().includes(q) ||
        n.children?.some((c) => c.label.toLowerCase().includes(q))
    );
  }, [omFilter]);

  const handleDragTitle = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    const onMove = (ev: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 320);
      const vh = Math.max(window.innerHeight, 320);
      setPosXPct(Math.max(2, Math.min(88, ((ev.clientX - 105) / vw) * 100)));
      setPosYPct(Math.max(4, Math.min(84, ((ev.clientY - 12) / vh) * 100)));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const posClass = getSafePopupPosClass(posXPct, posYPct);

  return (
    <>
      <div
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDropOver(true);
        }}
        onDragLeave={() => setIsDropOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDropOver(false);
          const droppedHeaderColId = e.dataTransfer.getData("text/sell-grid-header-col");
          if (droppedHeaderColId) {
            onHideColumnFromGrid(droppedHeaderColId);
          }
        }}
        className={cn(
          "fixed z-40 w-[224px] bg-[#d4e4f7] border-2 border-[#7aa3d9] shadow-2xl flex flex-col select-none text-[12px] text-[#0f172a]",
          posClass,
          isDropOver && "ring-2 ring-[#2563eb]"
        )}
      >
        {/* Title Bar */}
        <div
          onMouseDown={handleDragTitle}
          className="h-[25px] px-2 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] via-[#bfd7f3] to-[#b1cdef] border-b border-[#8db2e3] cursor-move"
        >
          <span className="truncate">Customization: Sell Record</span>
          <button
            type="button"
            onClick={onClose}
            className="w-[17px] h-[17px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] cursor-pointer"
          >
            <X size={11} strokeWidth={2.5} />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-1.5 pb-1 bg-[#eaf2fc]">
          <div className="flex items-center h-[22px] bg-white border border-[#9ebce0] focus-within:border-[#4b89dc] px-1.5">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search for a column..."
              className="flex-1 min-w-0 text-[11.5px] text-[#0f172a] placeholder:text-[#94a3b8] bg-transparent focus:outline-none"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText("")}
                className="text-[#64748b] hover:text-[#0f172a] cursor-pointer"
              >
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Column List / Empty Hint */}
        <div className="mx-1.5 h-[168px] overflow-y-auto bg-white border border-[#9ebce0]">
          {chooserItems.length === 0 ? (
            <div className="h-full p-3 flex items-center justify-center text-center text-[12px] text-[#334155] leading-snug">
              Drag and drop columns here to customize layout
            </div>
          ) : (
            <div className="p-1 space-y-0.5">
              {chooserItems.map((col) => {
                const isSel = selectedColId === col.id;
                return (
                  <div
                    key={col.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/sell-chooser-col", col.id);
                      onStartDragChooserColumn(col.id);
                    }}
                    onDragEnd={() => onStartDragChooserColumn(null)}
                    onClick={() => setSelectedColId(col.id)}
                    onDoubleClick={() => onShowColumnOnGrid(col.id)}
                    title="Drag onto Sell Records column header (or double-click)"
                    className={cn(
                      "px-2 py-1 border text-[11.5px] cursor-grab active:cursor-grabbing truncate",
                      isSel
                        ? "bg-[#cde2fc] border-[#5b9bd5] font-medium"
                        : "bg-gradient-to-b from-[#e8f2fd] to-[#cfe2f8] border-[#8db2e3] hover:from-[#f3f8fe] hover:to-[#dcebfa]"
                    )}
                  >
                    {col.label}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Buttons: Add... & Remove */}
        <div className="p-1.5 flex flex-col gap-1 bg-[#eaf2fc]">
          <button
            type="button"
            onClick={() => {
              setOmPending([]);
              setOmFilter("");
              setShowObjectModel(true);
            }}
            className="w-full h-[22px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] text-[12px] text-[#0f172a] cursor-pointer"
          >
            Add...
          </button>
          <button
            type="button"
            disabled={
              !selectedColId || DEFAULT_VISIBLE_SELL_COLUMN_IDS.includes(selectedColId)
            }
            onClick={() => {
              if (selectedColId) {
                onRemoveChooserColumn(selectedColId);
                setSelectedColId(null);
              }
            }}
            className="w-full h-[22px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] enabled:hover:from-[#ffffff] enabled:hover:to-[#d3e5fa] disabled:opacity-50 border border-[#8db2e3] text-[12px] text-[#0f172a] cursor-pointer disabled:cursor-default"
          >
            Remove
          </button>
        </div>
      </div>

      {/* Object Model Modal for "Sell Record" (VIDEO 01:15–01:19, 03:46–03:59) */}
      {showObjectModel && (
        <div
          onClick={() => setShowObjectModel(false)}
          onContextMenu={(e) => e.preventDefault()}
          className="fixed inset-0 z-50 bg-slate-950/35 flex items-center justify-center p-4 select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] bg-[#d4e4f7] border-2 border-[#6c9ad3] shadow-2xl flex flex-col text-[12px] text-[#0f172a]"
          >
            <div className="h-[26px] px-2.5 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] via-[#bfd7f3] to-[#a9c8ec] border-b border-[#8db2e3]">
              <span>Object Model</span>
              <button
                type="button"
                onClick={() => setShowObjectModel(false)}
                className="w-[18px] h-[18px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] cursor-pointer"
              >
                <X size={11} strokeWidth={2.5} />
              </button>
            </div>

            <div className="p-2 pb-1">
              <input
                type="text"
                value={omFilter}
                onChange={(e) => setOmFilter(e.target.value)}
                className="w-full h-[23px] px-1.5 bg-white border border-[#8db2e3] focus:border-[#3b82f6] focus:outline-none text-[12px]"
              />
            </div>

            <div className="mx-2 h-[285px] overflow-y-auto bg-white border border-[#8db2e3] text-[12px]">
              <div className="px-2 py-0.5 bg-[#3399ff] text-white font-medium">
                Sell Record
              </div>
              <div className="p-1.5 space-y-0.5">
                {filteredOmTree.map((node) => {
                  const hasChildren = Boolean(node.children && node.children.length > 0);
                  const isExp = Boolean(omExpanded[node.id]);
                  const isBound = Boolean(
                    node.alwaysBound || (node.colId && boundSet.has(node.colId))
                  );
                  const isPend = Boolean(node.colId && omPending.includes(node.colId));

                  const toggleNodeCol = (cId?: string) => {
                    if (!cId || boundSet.has(cId)) return;
                    setOmPending((prev) =>
                      prev.includes(cId) ? prev.filter((x) => x !== cId) : [...prev, cId]
                    );
                  };

                  return (
                    <div key={node.id}>
                      <div className="flex items-center gap-1.5 py-[1px]">
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={() =>
                              setOmExpanded((p) => ({ ...p, [node.id]: !p[node.id] }))
                            }
                            className="text-[#475569] hover:text-[#0f172a] cursor-pointer"
                          >
                            {isExp ? <MinusSquare size={11} /> : <PlusSquare size={11} />}
                          </button>
                        ) : (
                          <span className="w-[11px] shrink-0" />
                        )}

                        <button
                          type="button"
                          disabled={isBound || !node.colId}
                          onClick={() => toggleNodeCol(node.colId)}
                          className={cn(
                            "w-[13px] h-[13px] border flex items-center justify-center shrink-0",
                            isBound
                              ? "bg-[#e2e8f0] border-[#cbd5e1] text-[#64748b] cursor-default"
                              : isPend
                                ? "bg-[#2563eb] border-[#1d4ed8] text-white cursor-pointer"
                                : "bg-white border-[#64748b] cursor-pointer"
                          )}
                        >
                          {(isBound || isPend) && <Check size={10} strokeWidth={3} />}
                        </button>

                        <span
                          onClick={() => toggleNodeCol(node.colId)}
                          className={cn(
                            isBound ? "text-[#94a3b8]" : "text-[#0f172a] cursor-pointer"
                          )}
                        >
                          {node.label}
                        </span>
                      </div>

                      {hasChildren && isExp && (
                        <div className="pl-6 space-y-0.5">
                          {node.children!.map((ch) => {
                            const chBound = Boolean(
                              ch.alwaysBound || (ch.colId && boundSet.has(ch.colId))
                            );
                            const chPend = Boolean(
                              ch.colId && omPending.includes(ch.colId)
                            );
                            return (
                              <div key={ch.id} className="flex items-center gap-1.5 py-[1px]">
                                <button
                                  type="button"
                                  disabled={chBound || !ch.colId}
                                  onClick={() => toggleNodeCol(ch.colId)}
                                  className={cn(
                                    "w-[13px] h-[13px] border flex items-center justify-center shrink-0",
                                    chBound
                                      ? "bg-[#e2e8f0] border-[#cbd5e1] text-[#64748b] cursor-default"
                                      : chPend
                                        ? "bg-[#2563eb] border-[#1d4ed8] text-white cursor-pointer"
                                        : "bg-white border-[#64748b] cursor-pointer"
                                  )}
                                >
                                  {(chBound || chPend) && (
                                    <Check size={10} strokeWidth={3} />
                                  )}
                                </button>
                                <span
                                  onClick={() => toggleNodeCol(ch.colId)}
                                  className={cn(
                                    chBound
                                      ? "text-[#94a3b8]"
                                      : "text-[#0f172a] cursor-pointer"
                                  )}
                                >
                                  {ch.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  if (omPending.length > 0) {
                    onAddObjectModelColumns(omPending);
                  }
                  setShowObjectModel(false);
                }}
                className="w-[74px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#7aa3d9] text-[12px] text-[#0f172a] cursor-pointer"
              >
                OK
              </button>
              <button
                type="button"
                onClick={() => setShowObjectModel(false)}
                className="w-[74px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] text-[12px] text-[#0f172a] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ============================================================================
// 9. BAR MANAGER "Customization" DIALOG (Toolbars / Commands / Options)
//    (VIDEO 01:24–01:33, 01:41–01:48, 04:10–04:22)
// ============================================================================
export interface CustomToolbarEntry {
  id: string;
  name: string;
  visible: boolean;
  builtIn?: boolean;
}

interface BarCustomizationModalProps {
  toolbars: CustomToolbarEntry[];
  onToggleToolbarId: (id: string) => void;
  onCreateToolbar: (name: string) => void;
  onRenameToolbar: (id: string, name: string) => void;
  onDeleteToolbar: (id: string) => void;
  onResetToolbar: (id: string) => void;
  onClose: () => void;
}

const ALL_BAR_COMMANDS: Array<{
  label: string;
  shortcut?: string;
  category: string;
  desc: string;
}> = [
  { label: "Records Creation", category: "Menus", desc: "Create new Sell Record entries" },
  { label: "Edit", category: "Menus", desc: "Modify or delete selected records" },
  { label: "Link", category: "Menus", desc: "Link or unlink related records" },
  { label: "Reports", category: "Menus", desc: "Generate invoice & sales reports" },
  { label: "Save", category: "Menus", desc: "Save current Sell Invoice" },
  { label: "Open Related Record", category: "Menus", desc: "Open linked Product record" },
  { label: "Export", category: "Menus", desc: "Export Sell Records table" },
  { label: "Workflow", category: "Menus", desc: "Workflow actions" },
  { label: "View", category: "Menus", desc: "Grid view configuration" },
  { label: "Other", category: "Menus", desc: "Miscellaneous actions" },
  { label: "Filters", category: "Menus", desc: "Filter Sell Records" },
  { label: "Menu", category: "Menus", desc: "Toolbar menu actions" },
  { label: "Records Navigation", category: "Menus", desc: "Navigate previous / next records" },
  { label: "Print", category: "Menus", desc: "Print Cash Memo or POS receipt" },
  { label: "Diagnostic", category: "Menus", desc: "Layout & view diagnostics" },
  { label: "New", shortcut: "Ctrl+N", category: "Actions", desc: "Open Sell Record detail window" },
  { label: "Delete", shortcut: "Ctrl+D", category: "Actions", desc: "Delete selected Sell Record(s)" },
  {
    label: "Open Related Record",
    shortcut: "Ctrl+Shift+O",
    category: "Actions",
    desc: "Inspect related product record",
  },
  { label: "Reset View Settings", category: "Actions", desc: "Restore default grid settings" },
  { label: "Export To", category: "Actions", desc: "Export Sell Records to XLS/CSV/HTML" },
  { label: "View in Model", category: "Actions", desc: "Inspect Sell Record in Object Model" },
  {
    label: "Copy Cell Value",
    shortcut: "Ctrl+Shift+C",
    category: "Actions",
    desc: "Copy focused cell text to clipboard",
  },
  { label: "Show Toolbar", category: "Actions", desc: "Show or hide Sell Records toolbar" },
  {
    label: "Previous Record",
    shortcut: "Ctrl+PageUp",
    category: "Actions",
    desc: "Move focus to previous record",
  },
  {
    label: "Next Record",
    shortcut: "Ctrl+PageDown",
    category: "Actions",
    desc: "Move focus to next record",
  },
  { label: "Quick Purchase", category: "Actions", desc: "Instant stock-in and add to invoice" },
  { label: "Quick Return", category: "Actions", desc: "Apply customer return credit" },
];

export const ExpandedCustomizationCategoryStrip: React.FC = () => {
  const groups = [
    "Records Creation",
    "Save",
    "Link",
    "Edit",
    "Open Related Record",
    "Workflow",
    "View",
    "Reports",
    "Diagnostic",
    "Records Navigation",
    "Other",
    "Filters",
    "Export",
    "MISC",
  ];
  return (
    <div className="px-1.5 py-0.5 flex items-center gap-1.5 flex-wrap bg-gradient-to-b from-[#eef5fd] to-[#cde0f6] border-b border-[#8db2e3] text-[11px] text-[#0d2b5e]">
      {groups.map((g) => (
        <span
          key={g}
          className="px-1.5 py-0.5 bg-[#dceafa] border border-[#9ebce0] flex items-center gap-0.5"
        >
          <span>{g}</span>
          <ChevronDown size={9} />
        </span>
      ))}
    </div>
  );
};

export const SellRecordsBarCustomizationModal: React.FC<BarCustomizationModalProps> = ({
  toolbars,
  onToggleToolbarId,
  onCreateToolbar,
  onRenameToolbar,
  onDeleteToolbar,
  onResetToolbar,
  onClose,
}) => {
  const [tab, setTab] = useState<"toolbars" | "commands" | "options">("toolbars");
  const [selectedTbId, setSelectedTbId] = useState<string>(toolbars[0]?.id || "main");
  const [showNewTbPrompt, setShowNewTbPrompt] = useState<null | "new" | "rename">(null);
  const [tbDraftName, setTbDraftName] = useState("");

  // Commands tab state
  const [catFilter, setCatFilter] = useState("");
  const [selectedCat, setSelectedCat] = useState<"(Items w/o Category)" | "(All Items)">(
    "(Items w/o Category)"
  );
  const [cmdFilter, setCmdFilter] = useState("");
  const [selectedCmdIdx, setSelectedCmdIdx] = useState<number>(0);
  const [popupEditorCmdIdx, setPopupEditorCmdIdx] = useState<number | null>(null);

  // Options tab state
  const [alwaysFullMenus, setAlwaysFullMenus] = useState(true);
  const [onlyFrequent, setOnlyFrequent] = useState(false);
  const [fullAfterDelay, setFullAfterDelay] = useState(true);
  const [largeIcons, setLargeIcons] = useState(false);
  const [showScreenTips, setShowScreenTips] = useState(true);
  const [showShortcutsInTips, setShowShortcutsInTips] = useState(false);
  const [menuAnim, setMenuAnim] = useState("(System default)");

  const selectedTb = toolbars.find((t) => t.id === selectedTbId) || toolbars[0];
  const isCustomTb = Boolean(selectedTb && !selectedTb.builtIn);

  const filteredCommands = useMemo(() => {
    const q = cmdFilter.toLowerCase().trim();
    return ALL_BAR_COMMANDS.filter((c) => !q || c.label.toLowerCase().includes(q));
  }, [cmdFilter]);

  const openCreatePrompt = () => {
    const nextNum = toolbars.filter((t) => !t.builtIn).length + 1;
    setTbDraftName(`Custom ${nextNum}`);
    setShowNewTbPrompt("new");
  };

  const openRenamePrompt = () => {
    if (!selectedTb || selectedTb.builtIn) return;
    setTbDraftName(selectedTb.name);
    setShowNewTbPrompt("rename");
  };

  return (
    <div
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 bg-slate-950/25 flex items-center justify-center p-4 select-none"
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (popupEditorCmdIdx !== null) setPopupEditorCmdIdx(null);
        }}
        className="w-full max-w-[465px] bg-[#d4e4f7] border-2 border-[#6c9ad3] shadow-2xl flex flex-col text-[12px] text-[#0f172a] relative"
      >
        {/* Title Bar */}
        <div className="h-[26px] px-2.5 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] via-[#bfd7f3] to-[#a9c8ec] border-b border-[#8db2e3]">
          <span>Customization</span>
          <button
            type="button"
            onClick={onClose}
            className="w-[18px] h-[18px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] cursor-pointer"
          >
            <X size={11} strokeWidth={2.5} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-2 pt-2 flex items-end gap-0.5 bg-[#d4e4f7]">
          {(
            [
              { id: "toolbars", label: "Toolbars" },
              { id: "commands", label: "Commands" },
              { id: "options", label: "Options" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "px-2.5 py-1 text-[12px] border-t border-x border-[#8db2e3] rounded-t-[2px] cursor-pointer",
                tab === t.id
                  ? "bg-[#eaf2fc] text-[#0f172a] font-medium -mb-px pb-[5px] z-10"
                  : "bg-[#c6dcf4] text-[#1e3a5f] hover:bg-[#d8e8fa]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Panel */}
        <div className="mx-2 p-2.5 bg-[#eaf2fc] border border-[#8db2e3] h-[360px] flex flex-col">
          {tab === "toolbars" && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="mb-1 text-[12px]">Toolbars:</div>
              <div className="flex-1 flex gap-2.5 min-h-0">
                <div className="flex-1 bg-white border border-[#8db2e3] overflow-y-auto">
                  {toolbars.map((tb) => {
                    const isSel = tb.id === selectedTb?.id;
                    return (
                      <div
                        key={tb.id}
                        onClick={() => setSelectedTbId(tb.id)}
                        className={cn(
                          "px-2 py-1 flex items-center gap-2 cursor-pointer",
                          isSel ? "bg-[#9cc2ef]" : "hover:bg-[#eef5fd]"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={tb.visible}
                          onChange={() => onToggleToolbarId(tb.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-[13px] h-[13px] accent-[#2563eb] cursor-pointer"
                        />
                        <span>{tb.name}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="w-[82px] flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={openCreatePrompt}
                    className="h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#7aa3d9] cursor-pointer"
                  >
                    New
                  </button>
                  <button
                    type="button"
                    disabled={!isCustomTb}
                    onClick={openRenamePrompt}
                    className="h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] enabled:hover:from-[#ffffff] enabled:hover:to-[#d3e5fa] disabled:opacity-50 border border-[#8db2e3] cursor-pointer disabled:cursor-default"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    disabled={!isCustomTb}
                    onClick={() => {
                      if (selectedTb && !selectedTb.builtIn) {
                        onDeleteToolbar(selectedTb.id);
                        setSelectedTbId("main");
                      }
                    }}
                    className="h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] enabled:hover:from-[#ffffff] enabled:hover:to-[#d3e5fa] disabled:opacity-50 border border-[#8db2e3] cursor-pointer disabled:cursor-default"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedTb) onResetToolbar(selectedTb.id);
                    }}
                    className="h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "commands" && (
            <div className="flex-1 flex flex-col gap-2 min-h-0">
              <div className="flex-1 grid grid-cols-12 gap-2 min-h-0">
                {/* Categories */}
                <div className="col-span-5 flex flex-col min-h-0">
                  <div className="mb-1">Categories:</div>
                  <input
                    type="text"
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    placeholder="Enter text to search..."
                    className="h-[22px] px-1.5 mb-1 bg-white border border-[#8db2e3] text-[11.5px] placeholder:italic placeholder:text-[#94a3b8] focus:outline-none"
                  />
                  <div className="flex-1 bg-white border border-[#8db2e3] overflow-y-auto">
                    {(["(Items w/o Category)", "(All Items)"] as const)
                      .filter(
                        (c) =>
                          !catFilter.trim() ||
                          c.toLowerCase().includes(catFilter.toLowerCase().trim())
                      )
                      .map((cat) => (
                        <div
                          key={cat}
                          onClick={() => setSelectedCat(cat)}
                          className={cn(
                            "px-2 py-0.5 cursor-pointer",
                            selectedCat === cat
                              ? "bg-[#3399ff] text-white"
                              : "hover:bg-[#eef5fd]"
                          )}
                        >
                          {cat}
                        </div>
                      ))}
                  </div>
                </div>

                {/* Commands */}
                <div className="col-span-7 flex flex-col min-h-0">
                  <div className="mb-1">Commands:</div>
                  <div className="flex items-center h-[22px] px-1.5 mb-1 bg-white border border-[#8db2e3]">
                    <input
                      type="text"
                      value={cmdFilter}
                      onChange={(e) => setCmdFilter(e.target.value)}
                      placeholder="Enter text to search..."
                      className="flex-1 min-w-0 text-[11.5px] placeholder:italic placeholder:text-[#94a3b8] bg-transparent focus:outline-none"
                    />
                    {cmdFilter && (
                      <button
                        type="button"
                        onClick={() => setCmdFilter("")}
                        className="text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>
                  <div className="flex-1 bg-white border border-[#8db2e3] overflow-y-auto relative">
                    {filteredCommands.map((cmd, idx) => (
                      <div
                        key={`${cmd.label}-${idx}`}
                        onClick={() => setSelectedCmdIdx(idx)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedCmdIdx(idx);
                          setPopupEditorCmdIdx(idx);
                        }}
                        className={cn(
                          "px-2 py-0.5 flex items-center justify-between cursor-pointer relative",
                          selectedCmdIdx === idx
                            ? "bg-[#cde2fc]"
                            : "hover:bg-[#eef5fd]"
                        )}
                      >
                        <span>{cmd.label}</span>
                        {cmd.shortcut && (
                          <span className="text-[11px] text-[#64748b]">{cmd.shortcut}</span>
                        )}

                        {popupEditorCmdIdx === idx && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute left-4 top-5 z-30 w-[132px] bg-[#d4e4f7] border border-[#7aa3d9] shadow-lg p-1 text-[11px]"
                          >
                            <div className="flex items-center justify-between pb-1 mb-1 border-b border-[#8db2e3]">
                              <span>Popup Menu Editor</span>
                              <button
                                type="button"
                                onClick={() => setPopupEditorCmdIdx(null)}
                                className="px-1 bg-[#e11d48] text-white cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                            <div className="text-[#334155] py-0.5">{cmd.label}</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11.5px] mb-0.5">Description</div>
                <div className="h-[44px] px-2 py-1 bg-[#e3eefb] border border-[#9ebce0] text-[11px] text-[#334155]">
                  {filteredCommands[selectedCmdIdx]?.desc || ""}
                </div>
              </div>
            </div>
          )}

          {tab === "options" && (
            <div className="flex-1 space-y-4 pt-1 text-[12px]">
              <div className="space-y-2">
                <div className="font-medium text-[#1e3a5f] border-b border-[#bfd6f2] pb-0.5">
                  Personalized Menus and Toolbars
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alwaysFullMenus}
                    onChange={(e) => setAlwaysFullMenus(e.target.checked)}
                    className="accent-[#2563eb]"
                  />
                  <span>Always show full menus</span>
                </label>
                <label
                  className={cn(
                    "flex items-center gap-2 pl-5",
                    alwaysFullMenus ? "opacity-50" : "cursor-pointer"
                  )}
                >
                  <input
                    type="checkbox"
                    disabled={alwaysFullMenus}
                    checked={onlyFrequent}
                    onChange={(e) => setOnlyFrequent(e.target.checked)}
                    className="accent-[#2563eb]"
                  />
                  <span>Only show frequently used commands</span>
                </label>
                <label
                  className={cn(
                    "flex items-center gap-2 pl-5",
                    alwaysFullMenus ? "opacity-50" : "cursor-pointer"
                  )}
                >
                  <input
                    type="checkbox"
                    disabled={alwaysFullMenus}
                    checked={fullAfterDelay}
                    onChange={(e) => setFullAfterDelay(e.target.checked)}
                    className="accent-[#2563eb]"
                  />
                  <span>Show full menus after a short delay</span>
                </label>
                <div>
                  <button
                    type="button"
                    onClick={() => {}}
                    className="px-3 h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] cursor-pointer"
                  >
                    Reset my usage data
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-medium text-[#1e3a5f] border-b border-[#bfd6f2] pb-0.5">
                  Other
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={largeIcons}
                    onChange={(e) => setLargeIcons(e.target.checked)}
                    className="accent-[#2563eb]"
                  />
                  <span>Large icons</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showScreenTips}
                    onChange={(e) => setShowScreenTips(e.target.checked)}
                    className="accent-[#2563eb]"
                  />
                  <span>Show ScreenTips on toolbars</span>
                </label>
                <label className="flex items-center gap-2 pl-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showShortcutsInTips}
                    onChange={(e) => setShowShortcutsInTips(e.target.checked)}
                    className="accent-[#2563eb]"
                  />
                  <span>Show shortcut keys in ScreenTips</span>
                </label>
                <div className="flex items-center gap-2 pt-1">
                  <span>Menu animations:</span>
                  <select
                    value={menuAnim}
                    onChange={(e) => setMenuAnim(e.target.value)}
                    className="h-[22px] px-1.5 bg-white border border-[#8db2e3] text-[12px] focus:outline-none"
                  >
                    <option value="(System default)">(System default)</option>
                    <option value="None">None</option>
                    <option value="Random">Random</option>
                    <option value="Unfold">Unfold</option>
                    <option value="Slide">Slide</option>
                    <option value="Fade">Fade</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-[76px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#7aa3d9] cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Sub-Modal: New Toolbar / Rename Toolbar (VIDEO 01:45–01:47) */}
        {showNewTbPrompt && (
          <div
            onClick={() => setShowNewTbPrompt(null)}
            className="absolute inset-0 bg-slate-950/20 flex items-center justify-center p-4 z-30"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-[265px] bg-[#d4e4f7] border-2 border-[#6c9ad3] shadow-xl text-[12px]"
            >
              <div className="h-[24px] px-2 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] to-[#b1cdef] border-b border-[#8db2e3]">
                <span>{showNewTbPrompt === "new" ? "New Toolbar" : "Rename Toolbar"}</span>
                <button
                  type="button"
                  onClick={() => setShowNewTbPrompt(null)}
                  className="w-[16px] h-[16px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] hover:text-white border border-[#8db2e3] cursor-pointer"
                >
                  <X size={10} />
                </button>
              </div>
              <div className="p-3 space-y-2 bg-[#eaf2fc]">
                <label className="block">Toolbar Name:</label>
                <input
                  type="text"
                  autoFocus
                  value={tbDraftName}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setTbDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && tbDraftName.trim()) {
                      if (showNewTbPrompt === "new") {
                        onCreateToolbar(tbDraftName.trim());
                      } else if (selectedTb) {
                        onRenameToolbar(selectedTb.id, tbDraftName.trim());
                      }
                      setShowNewTbPrompt(null);
                    }
                  }}
                  className="w-full h-[22px] px-1.5 bg-white border border-[#8db2e3] selection:bg-[#0078d7] selection:text-white focus:outline-none"
                />
                <div className="pt-1 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!tbDraftName.trim()) return;
                      if (showNewTbPrompt === "new") {
                        onCreateToolbar(tbDraftName.trim());
                      } else if (selectedTb) {
                        onRenameToolbar(selectedTb.id, tbDraftName.trim());
                      }
                      setShowNewTbPrompt(null);
                    }}
                    className="w-[68px] h-[22px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] border border-[#7aa3d9] cursor-pointer"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewTbPrompt(null)}
                    className="w-[68px] h-[22px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] border border-[#8db2e3] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 10. "Sell Record" DETAIL WINDOW (VIDEO 00:05–00:09 & 01:37)
// ============================================================================
export interface SellRecordDetailDraft {
  category: string;
  productName: string;
  quantity: number;
  bonusQuantity: number;
  sellInvoice: string;
  sellRate: number;
  discountPct: number;
  vatPct: number;
  editableTotal: number;
  costRate: number;
  sellDate: string;
  measurementUnit: string;
  lastPurchasedFrom: string;
  creationDate: string;
}

interface SellRecordDetailModalProps {
  products: ProductItem[];
  invoiceMemo: string;
  invoiceDateFormatted: string;
  onSaveRecord: (rec: SellRecordDetailDraft, closeAfter: boolean, resetAfter: boolean) => void;
  onClose: () => void;
}

export const SellRecordDetailModal: React.FC<SellRecordDetailModalProps> = ({
  products,
  invoiceMemo,
  invoiceDateFormatted,
  onSaveRecord,
  onClose,
}) => {
  const [maximized, setMaximized] = useState(false);
  const [form, setForm] = useState<SellRecordDetailDraft>({
    category: "",
    productName: "",
    quantity: 1,
    bonusQuantity: 0,
    sellInvoice: invoiceMemo || "Auto",
    sellRate: 0,
    discountPct: 0,
    vatPct: 0,
    editableTotal: 0,
    costRate: 0,
    sellDate: invoiceDateFormatted,
    measurementUnit: "",
    lastPurchasedFrom: "",
    creationDate: invoiceDateFormatted,
  });

  const computedTotal = useMemo(() => {
    if (form.editableTotal > 0) return form.editableTotal;
    const gross = form.quantity * form.sellRate;
    const afterDisc = gross * (1 - form.discountPct / 100);
    return afterDisc * (1 + form.vatPct / 100);
  }, [form]);

  const totalCostValue = useMemo(
    () => form.quantity * form.costRate,
    [form.quantity, form.costRate]
  );

  const resetBlank = () => {
    setForm({
      category: "",
      productName: "",
      quantity: 1,
      bonusQuantity: 0,
      sellInvoice: invoiceMemo || "Auto",
      sellRate: 0,
      discountPct: 0,
      vatPct: 0,
      editableTotal: 0,
      costRate: 0,
      sellDate: invoiceDateFormatted,
      measurementUnit: "",
      lastPurchasedFrom: "",
      creationDate: invoiceDateFormatted,
    });
  };

  return (
    <div
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 bg-slate-950/25 flex items-center justify-center p-3 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "bg-[#dce8f7] border-2 border-[#6c9ad3] shadow-2xl flex flex-col text-[12px] text-[#0f172a]",
          maximized ? "w-full h-[92vh]" : "w-full max-w-[650px] min-h-[470px]"
        )}
      >
        {/* Window Title Bar */}
        <div className="h-[26px] px-2 flex items-center justify-between bg-gradient-to-b from-[#cde1f8] via-[#b4d0f0] to-[#9ec0e8] border-b border-[#7aa3d9]">
          <div className="flex items-center gap-1.5 font-medium text-[#0f172a]">
            <FilePlus2 size={13} className="text-[#1d4ed8]" />
            <span>Sell Record</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onClose}
              className="w-[20px] h-[18px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#eef5fd] border border-[#8db2e3] cursor-pointer"
            >
              <Minus size={10} />
            </button>
            <button
              type="button"
              onClick={() => setMaximized((v) => !v)}
              className="w-[20px] h-[18px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#eef5fd] border border-[#8db2e3] cursor-pointer"
            >
              <Square size={9} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-[24px] h-[18px] flex items-center justify-center bg-[#e06c75] hover:bg-[#e11d48] text-white border border-[#be123c] cursor-pointer"
            >
              <X size={11} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Menu Strip: File Edit View Tools */}
        <div className="h-[22px] px-2 flex items-center gap-3 bg-[#e6f0fc] border-b border-[#b0c9e8] text-[11.5px]">
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Tools</span>
        </div>

        {/* Action Ribbon Toolbar */}
        <div className="h-[28px] px-2 flex items-center gap-1 bg-gradient-to-b from-[#f2f7fe] to-[#d5e5f8] border-b border-[#8db2e3]">
          <button
            type="button"
            title="Save"
            onClick={() => onSaveRecord(form, false, false)}
            className="p-1 hover:bg-[#c5dcf7] rounded-[2px] text-[#1d4ed8] cursor-pointer"
          >
            <Save size={14} />
          </button>
          <button
            type="button"
            title="Save and Close"
            onClick={() => onSaveRecord(form, true, false)}
            className="px-1.5 py-0.5 hover:bg-[#c5dcf7] rounded-[2px] text-[#15803d] flex items-center gap-1 text-[11px] font-medium cursor-pointer"
          >
            <Save size={13} />
            <span>Save &amp; Close</span>
          </button>
          <button
            type="button"
            title="Save and New"
            onClick={() => {
              onSaveRecord(form, false, true);
              resetBlank();
            }}
            className="p-1 hover:bg-[#c5dcf7] rounded-[2px] text-[#0f172a] cursor-pointer"
          >
            <FilePlus2 size={14} />
          </button>
          <span className="h-4 w-px bg-[#9cbbe3] mx-0.5" />
          <button
            type="button"
            title="Reset"
            onClick={resetBlank}
            className="p-1 hover:bg-[#c5dcf7] rounded-[2px] text-[#475569] cursor-pointer"
          >
            <Undo2 size={13} />
          </button>
          <button
            type="button"
            title="Refresh"
            onClick={resetBlank}
            className="p-1 hover:bg-[#c5dcf7] rounded-[2px] text-[#2563eb] cursor-pointer"
          >
            <RefreshCw size={13} />
          </button>
          <span className="h-4 w-px bg-[#9cbbe3] mx-0.5" />
          <button
            type="button"
            className="p-1 text-[#94a3b8] cursor-default"
            disabled
          >
            <ArrowLeft size={13} />
          </button>
          <button
            type="button"
            className="p-1 text-[#94a3b8] cursor-default"
            disabled
          >
            <ArrowRight size={13} />
          </button>
          <span className="h-4 w-px bg-[#9cbbe3] mx-0.5" />
          <button
            type="button"
            title="Close"
            onClick={onClose}
            className="p-1 hover:bg-[#fee2e2] rounded-[2px] text-[#dc2626] cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Section Header */}
        <div className="h-[24px] px-2.5 flex items-center bg-gradient-to-b from-[#dce9f9] to-[#bfd6f2] border-b border-[#8db2e3] font-bold text-[#0d2b5e]">
          Sell Record
        </div>

        {/* Two-Column Form Body */}
        <div className="flex-1 p-3 bg-[#e3eefb] grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 content-start">
          {/* Left Column */}
          <div className="space-y-1.5">
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Category:</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="col-span-7 h-[22px] px-1.5 bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Products:*</label>
              <select
                value={form.productName}
                onChange={(e) => {
                  const chosen = products.find((p) => p.name === e.target.value);
                  setForm((f) => ({
                    ...f,
                    productName: e.target.value,
                    category: chosen?.category || f.category,
                    sellRate: chosen ? chosen.sellingRate : f.sellRate,
                    costRate: chosen ? chosen.purchaseRate : f.costRate,
                    measurementUnit: chosen?.unit || f.measurementUnit,
                  }));
                }}
                className="col-span-7 h-[22px] px-1 bg-white border border-[#9ebce0] text-[11.5px] focus:outline-none"
              >
                <option value="">-- Select Product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} ({p.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Quantity:</label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) =>
                  setForm((f) => ({ ...f, quantity: parseFloat(e.target.value) || 0 }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Bonus Quantity:</label>
              <input
                type="number"
                value={form.bonusQuantity}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    bonusQuantity: parseFloat(e.target.value) || 0,
                  }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Sell Invoice:</label>
              <input
                type="text"
                readOnly
                value={form.sellInvoice}
                className="col-span-7 h-[22px] px-1.5 bg-[#f4f8fe] border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Sell Rate:</label>
              <input
                type="number"
                step="any"
                value={form.sellRate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sellRate: parseFloat(e.target.value) || 0 }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Discount [%]:</label>
              <input
                type="number"
                step="any"
                value={form.discountPct}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    discountPct: parseFloat(e.target.value) || 0,
                  }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">VAT(%):</label>
              <input
                type="number"
                step="any"
                value={form.vatPct}
                onChange={(e) =>
                  setForm((f) => ({ ...f, vatPct: parseFloat(e.target.value) || 0 }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Editable Total:</label>
              <input
                type="number"
                step="any"
                value={form.editableTotal}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    editableTotal: parseFloat(e.target.value) || 0,
                  }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-1.5">
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Total:</label>
              <input
                type="text"
                readOnly
                value={`${computedTotal.toFixed(2)}৳`}
                className="col-span-7 h-[22px] px-1.5 text-right bg-[#f4f8fe] border border-[#9ebce0] tabular-nums focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Cost Rate:</label>
              <input
                type="number"
                step="any"
                value={form.costRate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, costRate: parseFloat(e.target.value) || 0 }))
                }
                className="col-span-7 h-[22px] px-1.5 text-right bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Total Cost Value:</label>
              <input
                type="text"
                readOnly
                value={`${totalCostValue.toFixed(2)}৳`}
                className="col-span-7 h-[22px] px-1.5 text-right bg-[#f4f8fe] border border-[#9ebce0] tabular-nums focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Sell Date:</label>
              <input
                type="text"
                value={form.sellDate}
                onChange={(e) => setForm((f) => ({ ...f, sellDate: e.target.value }))}
                className="col-span-7 h-[22px] px-1.5 bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Measurement Unit:</label>
              <input
                type="text"
                list="sell-record-unit-options"
                placeholder="e.g. Yard / Goj, Sft, Pcs, Ft"
                value={form.measurementUnit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, measurementUnit: e.target.value }))
                }
                className="col-span-7 h-[22px] px-1.5 bg-white border border-[#9ebce0] focus:outline-none"
              />
              <datalist id="sell-record-unit-options">
                {UNIT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Last Purchased From:</label>
              <input
                type="text"
                value={form.lastPurchasedFrom}
                onChange={(e) =>
                  setForm((f) => ({ ...f, lastPurchasedFrom: e.target.value }))
                }
                className="col-span-7 h-[22px] px-1.5 bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-[11.5px]">Creation Date:</label>
              <input
                type="text"
                value={form.creationDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, creationDate: e.target.value }))
                }
                className="col-span-7 h-[22px] px-1.5 bg-white border border-[#9ebce0] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="h-[22px] px-2.5 flex items-center justify-between bg-gradient-to-b from-[#d5e5f7] to-[#bfd5ef] border-t border-[#8db2e3] text-[11px] text-[#1e3a5f]">
          <span>User: Admin</span>
          <button
            type="button"
            onClick={() => onSaveRecord(form, true, false)}
            className="px-2.5 py-0.5 bg-[#1d4ed8] text-white text-[10.5px] font-medium rounded-[2px] cursor-pointer"
          >
            Apply to Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 11. FILTER EDITOR DIALOG (FROM COLUMN HEADER -> "Filter Editor...")
// ============================================================================
interface FilterEditorModalProps {
  filterQuery: string;
  onApplyFilter: (q: string) => void;
  onClose: () => void;
}

export const SellRecordFilterEditorModal: React.FC<FilterEditorModalProps> = ({
  filterQuery,
  onApplyFilter,
  onClose,
}) => {
  const [draft, setDraft] = useState(filterQuery);
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/30 flex items-center justify-center p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] bg-[#d4e4f7] border-2 border-[#6c9ad3] shadow-2xl text-[12px] text-[#0f172a]"
      >
        <div className="h-[25px] px-2.5 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] to-[#b1cdef] border-b border-[#8db2e3]">
          <span>Filter Editor</span>
          <button
            type="button"
            onClick={onClose}
            className="w-[17px] h-[17px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] hover:text-white border border-[#8db2e3] cursor-pointer"
          >
            <X size={11} />
          </button>
        </div>
        <div className="p-3 bg-[#eaf2fc] space-y-2">
          <div className="text-[#1e3a5f] font-medium">
            And [Products / Department] Contains:
          </div>
          <input
            type="text"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Enter filter text (e.g. Glass)..."
            className="w-full h-[24px] px-2 bg-white border border-[#8db2e3] focus:outline-none"
          />
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                onApplyFilter(draft);
                onClose();
              }}
              className="w-[72px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] border border-[#7aa3d9] cursor-pointer"
            >
              OK
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyFilter("");
                onClose();
              }}
              className="w-[72px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] border border-[#8db2e3] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-[72px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] border border-[#8db2e3] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 12. AUTHENTIC ERP CONFIRMATION & VALIDATION DIALOGS
//     - Layout reset confirmation (00:54, 03:26)
//     - Delete record confirmation (01:55)
//     - Unsaved changes on close ("Do you want to save changes?") (02:32)
//     - Validation error ('"Total" must be greater than "0".') (02:30)
// ============================================================================
interface ErpConfirmModalProps {
  title: string;
  message: string;
  iconType: "info" | "warning";
  showCancel?: boolean;
  onYes: () => void;
  onNo: () => void;
  onCancel?: () => void;
}

export const ErpNativeConfirmModal: React.FC<ErpConfirmModalProps> = ({
  title,
  message,
  iconType,
  showCancel = false,
  onYes,
  onNo,
  onCancel,
}) => {
  return (
    <div
      onClick={onCancel || onNo}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 bg-slate-950/25 flex items-center justify-center p-4 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[385px] bg-[#d4e4f7] border-2 border-[#6c9ad3] shadow-2xl text-[12px] text-[#0f172a]"
      >
        {/* Title Bar */}
        <div className="h-[25px] px-2.5 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] via-[#bfd7f3] to-[#a9c8ec] border-b border-[#8db2e3]">
          <span>{title}</span>
          <button
            type="button"
            onClick={onCancel || onNo}
            className="w-[18px] h-[17px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] cursor-pointer"
          >
            <X size={11} strokeWidth={2.5} />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-5 bg-[#eaf2fc] flex items-center gap-3.5">
          {iconType === "info" ? (
            <span className="w-8 h-8 rounded-full bg-[#1d70b8] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Info size={20} strokeWidth={2.4} />
            </span>
          ) : (
            <span className="w-8 h-8 rounded-full bg-[#f59e0b]/20 text-[#d97706] flex items-center justify-center shrink-0">
              <AlertTriangle size={24} className="fill-[#facc15] text-[#92400e]" />
            </span>
          )}
          <p className="text-[12px] text-[#0f172a] leading-snug">{message}</p>
        </div>

        {/* Buttons */}
        <div className="pb-3 pt-1 bg-[#eaf2fc] flex items-center justify-center gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={onYes}
            className="w-[74px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border-2 border-[#3b82f6] text-[12px] text-[#0f172a] cursor-pointer"
          >
            Yes
          </button>
          <button
            type="button"
            onClick={onNo}
            className="w-[74px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] text-[12px] text-[#0f172a] cursor-pointer"
          >
            No
          </button>
          {showCancel && (
            <button
              type="button"
              onClick={onCancel || onNo}
              className="w-[74px] h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] text-[12px] text-[#0f172a] cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface ErpValidationPopoverProps {
  contextLabel: string;
  errorMessage: string;
  onClose: () => void;
}

export const ErpValidationErrorModal: React.FC<ErpValidationPopoverProps> = ({
  contextLabel,
  errorMessage,
  onClose,
}) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/15 flex items-start justify-start pt-12 pl-24 select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[380px] h-[280px] bg-white border-2 border-[#7aa3d9] shadow-2xl flex flex-col text-[12px] text-[#0f172a]"
      >
        <div className="flex-1 grid grid-cols-12 border-b border-[#cbdcf0] overflow-y-auto">
          <div className="col-span-5 p-2 border-r border-[#cbdcf0] flex items-start gap-1.5 text-[11px] text-[#334155] break-all">
            <XCircle size={15} className="text-[#dc2626] shrink-0 mt-0.5" />
            <span>{contextLabel}</span>
          </div>
          <div className="col-span-7 p-2 text-[11.5px] text-[#0f172a]">
            {errorMessage}
          </div>
        </div>
        <div className="h-[34px] px-2.5 bg-[#dce9f9] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-[68px] h-[22px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#7aa3d9] text-[11.5px] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
