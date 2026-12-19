import React, { useState, useMemo } from "react";
import {
  Wrench,
  RotateCcw,
  Undo2,
  Redo2,
  Search,
  X,
  PlusSquare,
  MinusSquare,
  Check,
  MoveHorizontal,
  Minus,
  ChevronRight,
  EyeOff,
  PanelTop,
  Columns2,
  ArrowLeftToLine,
  Plus,
} from "lucide-react";
import { cn } from "../lib/utils";

export type FieldControlType =
  | "text"
  | "lookup"
  | "currency"
  | "integer"
  | "checkbox"
  | "textarea"
  | "date"
  | "referralsGrid"
  | "ledgersGrid"
  | "readonlyCurrency"
  | "readonlyText";

export type StructuralItemType = "emptySpace" | "label" | "separator" | "splitter";

export type TextPositionOption = "top" | "bottom" | "left" | "right";

export type SizeConstraintOption =
  | "default"
  | "free"
  | "lockSize"
  | "lockWidth"
  | "lockHeight";

export interface SellInvoiceFieldDef {
  id: string;
  label: string;
  bengaliLabel?: string;
  objectModelName: string;
  tooltipPath: string;
  controlType: FieldControlType;
  defaultOnForm?: boolean;
  removableFromHidden?: boolean;
}

export interface CellFormattingProps {
  customLabel?: string;
  hideText?: boolean;
  collapseTextPlaceholder?: boolean;
  textPosition?: TextPositionOption;
  sizeConstraint?: SizeConstraintOption;
  groupWrapperTitle?: string;
  groupCollapsed?: boolean;
}

export type LayoutCell =
  | ({
      cellId: string;
      type: "field";
      fieldId: string;
    } & CellFormattingProps)
  | ({
      cellId: string;
      type: "tabbedGroup";
      groupId: string;
      tabs: Array<{
        tabId: string;
        title: string;
        fieldId: string | null;
        showInnerText?: boolean;
        collapseInnerTextPlaceholder?: boolean;
      }>;
    } & CellFormattingProps)
  | ({
      cellId: string;
      type: "structural";
      structuralType: StructuralItemType;
      customText?: string;
    } & CellFormattingProps);

export interface LayoutRow {
  rowId: string;
  cells: LayoutCell[];
}

export type DragSourcePayload =
  | {
      kind: "hiddenField";
      fieldId: string;
    }
  | {
      kind: "hiddenTab";
      tabTitle: string;
      fieldId: string | null;
    }
  | {
      kind: "structural";
      structuralType: StructuralItemType;
    }
  | {
      kind: "formCell";
      rowId: string;
      cellId: string;
    }
  | {
      kind: "leftTopFormCell";
      rowId: string;
      cellId: string;
    }
  | {
      kind: "tabHeader";
      rowId: string;
      cellId: string;
      tabId: string;
    }
  | {
      kind: "tabInnerField";
      rowId: string;
      cellId: string;
      tabId: string;
      fieldId: string;
    };

export interface SavedInvoiceLayoutState {
  rows: LayoutRow[];
  leftTopRows?: LayoutRow[];
  extraHiddenTabTitles: string[];
  addedObjectModelFieldIds: string[];
}

export const CORE_SELL_INVOICE_FIELDS: SellInvoiceFieldDef[] = [
  // Default visible right-sidebar fields
  {
    id: "customerName",
    label: "Customer Name:",
    objectModelName: "Customer Name",
    tooltipPath: "Customer.Customer Name",
    controlType: "text",
    defaultOnForm: true,
  },
  {
    id: "customerMobile",
    label: "Customer Mobile:",
    objectModelName: "Customer Mobile",
    tooltipPath: "Customer.Customer Mobile",
    controlType: "text",
    defaultOnForm: true,
  },
  {
    id: "customerAddress",
    label: "Customer Address:",
    objectModelName: "Customer Address",
    tooltipPath: "Customer.Customer Address",
    controlType: "text",
    defaultOnForm: true,
  },
  {
    id: "rackTableNo",
    label: "Rack / Table No:*",
    bengaliLabel: "র্যাক নং / টেবিল নং বা নাম / রুম:",
    objectModelName: "Rack / Table No",
    tooltipPath: "Rack No, Table No, Room or Location (কোন র্যাক বা কোন ঘরে মাল আছে)",
    controlType: "text",
    defaultOnForm: true,
  },
  {
    id: "memoNo",
    label: "Memo:*",
    objectModelName: "Memo",
    tooltipPath: "Memo",
    controlType: "text",
    defaultOnForm: true,
  },
  {
    id: "dateIso",
    label: "Date:",
    objectModelName: "Date",
    tooltipPath: "Date",
    controlType: "date",
    defaultOnForm: true,
  },
  {
    id: "referrals",
    label: "Referrals:",
    objectModelName: "Referrals",
    tooltipPath: "Referrals",
    controlType: "referralsGrid",
    defaultOnForm: true,
  },
  {
    id: "modeOfPaymentInvoices",
    label: "Mode Of Payment Invoices:",
    objectModelName: "Mode Of Payment Invoices",
    tooltipPath: "Mode Of Payment Invoices",
    controlType: "ledgersGrid",
    defaultOnForm: true,
  },
  {
    id: "notes",
    label: "Notes:",
    objectModelName: "Notes",
    tooltipPath: "Notes",
    controlType: "textarea",
    defaultOnForm: true,
  },
  {
    id: "discount",
    label: "Discount (%):",
    bengaliLabel: "ডিসকাউন্ট (%):",
    objectModelName: "Discount (%)",
    tooltipPath: "Discount (%)",
    controlType: "currency",
    defaultOnForm: true,
  },
  {
    id: "lessAmount",
    label: "Less (৳):",
    bengaliLabel: "লেস / ছাড় (টাকা):",
    objectModelName: "Less (৳)",
    tooltipPath: "Less (Taka)",
    controlType: "currency",
    defaultOnForm: true,
  },
  {
    id: "deposit",
    label: "Deposit:",
    objectModelName: "Deposit",
    tooltipPath: "Deposit",
    controlType: "integer",
    defaultOnForm: true,
  },

  // Default Hidden Items matching the ERP customization catalog
  {
    id: "cardPayment",
    label: "Card Payment:",
    objectModelName: "Card Payment",
    tooltipPath: "Card Payment",
    controlType: "currency",
  },
  {
    id: "cashInHandVariable",
    label: "Cash In Hand Variable:",
    objectModelName: "Cash In Hand Variable",
    tooltipPath: "Transaction.Cash In Hand Variable",
    controlType: "lookup",
  },
  {
    id: "chequeDetails",
    label: "Cheque Details:",
    objectModelName: "Cheque Details",
    tooltipPath: "Cheque Details",
    controlType: "text",
  },
  {
    id: "customerAfterBalance",
    label: "Customer After Balance:",
    objectModelName: "Customer After Balance",
    tooltipPath: "Customer.Customer After Balance",
    controlType: "readonlyCurrency",
  },
  {
    id: "customerCanHaveDue",
    label: "Customer Can Have Due",
    objectModelName: "Customer Can Have Due",
    tooltipPath: "Customer.Customer Can Have Due",
    controlType: "checkbox",
  },
  {
    id: "customerPreviousBalance",
    label: "Customer Previous Balance:",
    objectModelName: "Customer Previous Balance",
    tooltipPath: "Customer.Customer Previous Balance",
    controlType: "readonlyCurrency",
  },
  {
    id: "remainingRewardPoint",
    label: "Remaining Reward Point:",
    objectModelName: "Remaining Reward Point",
    tooltipPath: "Remaining Reward Point",
    controlType: "integer",
  },
  {
    id: "returnDate",
    label: "Return Date:",
    objectModelName: "Return Date",
    tooltipPath: "Product Return.Return Date",
    controlType: "text",
  },
  {
    id: "returnFromInvoice",
    label: "Return From Invoice:",
    objectModelName: "Return From Invoice",
    tooltipPath: "Return From Invoice",
    controlType: "lookup",
  },
  {
    id: "returnToDealer",
    label: "Return To Dealer:",
    objectModelName: "Return To Dealer",
    tooltipPath: "Return To Dealer",
    controlType: "text",
  },
  {
    id: "_rewardPointAmount",
    label: "_rewardPointAmount:",
    objectModelName: "_rewardPointAmount",
    tooltipPath: "_rewardPointAmount",
    controlType: "currency",
  },
  {
    id: "rewardPointAmount",
    label: "Reward Point Amount:",
    objectModelName: "Reward Point Amount",
    tooltipPath: "Reward Point Amount",
    controlType: "currency",
  },
  {
    id: "sellInvoiceRef",
    label: "Sell Invoice:",
    objectModelName: "Sell Invoice",
    tooltipPath: "Sell Invoice",
    controlType: "lookup",
  },
  {
    id: "sellInvoiceDiscounts",
    label: "SellInvoiceDiscounts(21):",
    objectModelName: "SellInvoiceDiscounts",
    tooltipPath: "SellInvoiceDiscounts(21)",
    controlType: "text",
  },
  {
    id: "_serialNo",
    label: "_serialNo:",
    objectModelName: "_serialNo",
    tooltipPath: "_serialNo",
    controlType: "text",
  },
  {
    id: "newProductReturn_serialNo",
    label: "_serialNo:",
    objectModelName: "_serialNo",
    tooltipPath: "New Product Return._serialNo",
    controlType: "text",
  },
  {
    id: "serialNo",
    label: "Serial No:",
    objectModelName: "Serial No",
    tooltipPath: "Serial No",
    controlType: "text",
  },
  {
    id: "productReturn_serialNo",
    label: "Serial No:",
    objectModelName: "Serial No",
    tooltipPath: "Product Return.Serial No",
    controlType: "text",
  },
  {
    id: "specialCustomerDiscount",
    label: "Special Customer Discount:",
    objectModelName: "Special Customer Discount",
    tooltipPath: "Special Customer Discount",
    controlType: "currency",
  },
  {
    id: "specialDiscount",
    label: "Special Discount:",
    objectModelName: "Special Discount",
    tooltipPath: "Special Discount",
    controlType: "currency",
  },
  {
    id: "specialDiscountDetails",
    label: "Special Discount Details:",
    objectModelName: "Special Discount Details",
    tooltipPath: "Special Discount Details",
    controlType: "text",
  },
  {
    id: "statusField",
    label: "Status:",
    objectModelName: "Status",
    tooltipPath: "Status",
    controlType: "text",
  },
  {
    id: "summaryField",
    label: "Summary:",
    objectModelName: "Summary",
    tooltipPath: "Summary",
    controlType: "readonlyText",
  },
  {
    id: "syncedField",
    label: "Synced",
    objectModelName: "Synced",
    tooltipPath: "Synced",
    controlType: "checkbox",
  },
  {
    id: "totalField",
    label: "Total:",
    objectModelName: "Total",
    tooltipPath: "Total",
    controlType: "readonlyCurrency",
  },
  {
    id: "totalQuantity",
    label: "Total Quantity:",
    objectModelName: "Total Quantity",
    tooltipPath: "Total Quantity",
    controlType: "readonlyText",
  },
  {
    id: "totalReturnValue",
    label: "Total Return Value:",
    objectModelName: "Total Return Value",
    tooltipPath: "Total Return Value",
    controlType: "readonlyCurrency",
  },
  {
    id: "totalRewardPoint",
    label: "Total Reward Point:",
    objectModelName: "Total Reward Point",
    tooltipPath: "Total Reward Point",
    controlType: "integer",
  },
  {
    id: "totalWithVat",
    label: "Total With VAT:",
    objectModelName: "Total With VAT",
    tooltipPath: "Total With VAT",
    controlType: "readonlyCurrency",
  },
  {
    id: "totalWithVatInWords",
    label: "Total With VATIn Words:",
    objectModelName: "Total With VATIn Words",
    tooltipPath: "Total With VATIn Words",
    controlType: "readonlyText",
  },
  {
    id: "transactionId",
    label: "Transaction ID:",
    objectModelName: "Transaction ID",
    tooltipPath: "Transaction.Transaction ID",
    controlType: "text",
  },
  {
    id: "transactionType",
    label: "Transaction Type:",
    objectModelName: "Transaction Type",
    tooltipPath: "Transaction.Transaction Type",
    controlType: "lookup",
  },
  {
    id: "transportMedia",
    label: "Transport Media:",
    objectModelName: "Transport Media",
    tooltipPath: "Transport Media",
    controlType: "text",
  },
  {
    id: "transportMemoId",
    label: "Transport Memo ID:",
    objectModelName: "Transport Memo ID",
    tooltipPath: "Transport Memo ID",
    controlType: "text",
  },
  {
    id: "usedRewardPoint",
    label: "Used Reward Point:",
    objectModelName: "Used Reward Point",
    tooltipPath: "Used Reward Point",
    controlType: "integer",
  },
  {
    id: "vatField",
    label: "VAT:",
    objectModelName: "VAT",
    tooltipPath: "VAT",
    controlType: "currency",
  },
  {
    id: "_warehouse",
    label: "_warehouse:",
    objectModelName: "_warehouse",
    tooltipPath: "_warehouse",
    controlType: "lookup",
  },
  {
    id: "warehouseField",
    label: "Warehouse:",
    objectModelName: "Warehouse",
    tooltipPath: "Warehouse",
    controlType: "lookup",
  },
  {
    id: "warehouseName",
    label: "Ware House Name:*",
    objectModelName: "Ware House Name",
    tooltipPath: "Ware House Name",
    controlType: "text",
  },
];

// Extra Object Model fields available via "Add..." -> "Object Model" dialog
export const OBJECT_MODEL_EXTRA_FIELDS: SellInvoiceFieldDef[] = [
  {
    id: "employeeInternal",
    label: "_employee:",
    objectModelName: "_employee",
    tooltipPath: "_employee",
    controlType: "lookup",
    removableFromHidden: true,
  },
  {
    id: "apprProfit",
    label: "Appr Profit:",
    objectModelName: "Appr Profit",
    tooltipPath: "Appr Profit",
    controlType: "readonlyCurrency",
    removableFromHidden: true,
  },
  {
    id: "bkash",
    label: "BKash:",
    objectModelName: "BKash",
    tooltipPath: "BKash",
    controlType: "currency",
    removableFromHidden: true,
  },
  {
    id: "dueField",
    label: "Due:",
    objectModelName: "Due",
    tooltipPath: "Due",
    controlType: "readonlyCurrency",
    removableFromHidden: true,
  },
  {
    id: "employeeField",
    label: "Employee:",
    objectModelName: "Employee",
    tooltipPath: "Employee",
    controlType: "lookup",
    removableFromHidden: true,
  },
  {
    id: "expensesField",
    label: "Expenses:",
    objectModelName: "Expenses",
    tooltipPath: "Expenses",
    controlType: "currency",
    removableFromHidden: true,
  },
  {
    id: "invoiceSynced",
    label: "Invoice Synced",
    objectModelName: "Invoice Synced",
    tooltipPath: "Invoice Synced",
    controlType: "checkbox",
    removableFromHidden: true,
  },
  {
    id: "isCreditInvoice",
    label: "Is Credit Invoice",
    objectModelName: "Is Credit Invoice",
    tooltipPath: "Is Credit Invoice",
    controlType: "checkbox",
    removableFromHidden: true,
  },
  {
    id: "marketingPerson",
    label: "Marketing Person:",
    objectModelName: "Marketing Person",
    tooltipPath: "Marketing Person",
    controlType: "lookup",
    removableFromHidden: true,
  },
  {
    id: "nagad",
    label: "Nagad:",
    objectModelName: "Nagad",
    tooltipPath: "Nagad",
    controlType: "currency",
    removableFromHidden: true,
  },
  {
    id: "oidField",
    label: "Oid:",
    objectModelName: "Oid",
    tooltipPath: "Oid",
    controlType: "readonlyText",
    removableFromHidden: true,
  },
  {
    id: "productReturnField",
    label: "Product Return:",
    objectModelName: "Product Return",
    tooltipPath: "Product Return",
    controlType: "lookup",
    removableFromHidden: true,
  },
  {
    id: "vatTotal",
    label: "VATTotal:",
    objectModelName: "VATTotal",
    tooltipPath: "VATTotal",
    controlType: "currency",
    removableFromHidden: true,
  },
];

export const ALL_SELL_INVOICE_FIELD_MAP: Record<string, SellInvoiceFieldDef> = [
  ...CORE_SELL_INVOICE_FIELDS,
  ...OBJECT_MODEL_EXTRA_FIELDS,
].reduce<Record<string, SellInvoiceFieldDef>>((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {});

export function createDefaultSellInvoiceLayoutRows(): LayoutRow[] {
  return [
    {
      rowId: "row-cust-name",
      cells: [{ cellId: "cell-cust-name", type: "field", fieldId: "customerName" }],
    },
    {
      rowId: "row-cust-mobile",
      cells: [{ cellId: "cell-cust-mobile", type: "field", fieldId: "customerMobile" }],
    },
    {
      rowId: "row-cust-addr",
      cells: [{ cellId: "cell-cust-addr", type: "field", fieldId: "customerAddress" }],
    },
    {
      rowId: "row-rack-table",
      cells: [{ cellId: "cell-rack-table", type: "field", fieldId: "rackTableNo" }],
    },
    {
      rowId: "row-memo",
      cells: [{ cellId: "cell-memo", type: "field", fieldId: "memoNo" }],
    },
    {
      rowId: "row-date",
      cells: [{ cellId: "cell-date", type: "field", fieldId: "dateIso" }],
    },
    {
      rowId: "row-referrals",
      cells: [{ cellId: "cell-referrals", type: "field", fieldId: "referrals" }],
    },
    {
      rowId: "row-ledgers-group",
      cells: [
        {
          cellId: "cell-tabbed-ledgers",
          type: "tabbedGroup",
          groupId: "Item2(17)",
          tabs: [
            {
              tabId: "tab-ledgers",
              title: "Ledgers",
              fieldId: "modeOfPaymentInvoices",
              showInnerText: false,
              collapseInnerTextPlaceholder: true,
            },
          ],
        },
      ],
    },
    {
      rowId: "row-notes",
      cells: [{ cellId: "cell-notes", type: "field", fieldId: "notes" }],
    },
    {
      rowId: "row-discount",
      cells: [{ cellId: "cell-discount", type: "field", fieldId: "discount" }],
    },
    {
      rowId: "row-less",
      cells: [{ cellId: "cell-less", type: "field", fieldId: "lessAmount" }],
    },
    {
      rowId: "row-deposit",
      cells: [{ cellId: "cell-deposit", type: "field", fieldId: "deposit" }],
    },
  ];
}

export function getPlacedFieldIds(rows: LayoutRow[]): Set<string> {
  const placed = new Set<string>();
  for (const row of rows) {
    for (const cell of row.cells) {
      if (cell.type === "field") {
        placed.add(cell.fieldId);
      } else if (cell.type === "tabbedGroup") {
        for (const t of cell.tabs) {
          if (t.fieldId) placed.add(t.fieldId);
        }
      }
    }
  }
  return placed;
}

// Pure Tailwind coordinate grid mapper (zero inline styles)
const X_POS_CLASSES = [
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

const Y_POS_CLASSES = [
  "top-4",
  "top-[10%]",
  "top-[17%]",
  "top-[24%]",
  "top-[31%]",
  "top-[38%]",
  "top-[45%]",
  "top-[52%]",
  "top-[60%]",
  "bottom-8",
];

const TALL_MENU_Y_CLASSES = [
  "top-4",
  "top-[8%]",
  "top-[14%]",
  "top-[20%]",
  "top-[26%]",
  "top-[32%]",
  "bottom-24",
  "bottom-16",
  "bottom-8",
  "bottom-3",
];

export function getViewportGridPositionClass(
  xPct: number,
  yPct: number,
  isTallMenu = false
): string {
  const xi = Math.max(
    0,
    Math.min(X_POS_CLASSES.length - 1, Math.round((xPct / 100) * (X_POS_CLASSES.length - 1)))
  );
  const yPool = isTallMenu ? TALL_MENU_Y_CLASSES : Y_POS_CLASSES;
  const yi = Math.max(
    0,
    Math.min(yPool.length - 1, Math.round((yPct / 100) * (yPool.length - 1)))
  );
  return `${X_POS_CLASSES[xi]} ${yPool[yi]}`;
}

interface LayoutContextMenuProps {
  xPct: number;
  yPct: number;
  isCustomizingLayout: boolean;
  targetCell: LayoutCell | null;
  onCustomizeLayout: () => void;
  onHideCustomizationForm: () => void;
  onBestFit: () => void;
  onSetSizeConstraint: (mode: SizeConstraintOption) => void;
  onResetLayout: () => void;
  onStartRename: () => void;
  onToggleHideText: () => void;
  onToggleCollapseTextPlaceholder: () => void;
  onSetTextPosition: (pos: TextPositionOption) => void;
  onHideItem: () => void;
  onGroupItem: () => void;
  onCreateTabbedGroup: () => void;
  onAddStructuralItem: (itemType: StructuralItemType) => void;
  onClose: () => void;
}

export const SellInvoiceContextMenu: React.FC<LayoutContextMenuProps> = ({
  xPct,
  yPct,
  isCustomizingLayout,
  targetCell,
  onCustomizeLayout,
  onHideCustomizationForm,
  onBestFit,
  onSetSizeConstraint,
  onResetLayout,
  onStartRename,
  onToggleHideText,
  onToggleCollapseTextPlaceholder,
  onSetTextPosition,
  onHideItem,
  onGroupItem,
  onCreateTabbedGroup,
  onAddStructuralItem,
  onClose,
}) => {
  const [openSubmenu, setOpenSubmenu] = useState<
    null | "sizeConstraints" | "textPosition" | "addItem"
  >(null);

  const posClass = getViewportGridPositionClass(xPct, yPct, isCustomizingLayout);
  const submenuOpensLeft = xPct > 52;
  const submenuDirectionClass = submenuOpensLeft
    ? "right-full mr-[1px]"
    : "left-full ml-[1px]";

  // Normal (non-customizing) 2-item context menu
  if (!isCustomizingLayout) {
    return (
      <div
        className={cn(
          "fixed z-50 w-[166px] bg-[#f5f7fa] border border-[#8ba8cc] shadow-lg py-0.5 text-[12px] text-[#111827] select-none",
          posClass
        )}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        <button
          type="button"
          onClick={() => {
            onCustomizeLayout();
            onClose();
          }}
          className="w-full px-2 py-1 text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-4 h-4 flex items-center justify-center text-[#1e293b] shrink-0">
            <Wrench size={13} strokeWidth={2.3} />
          </span>
          <span>Customize Layout</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onResetLayout();
            onClose();
          }}
          className="w-full px-2 py-1 text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-4 h-4 flex items-center justify-center text-[#d9480f] shrink-0">
            <RotateCcw size={13} strokeWidth={2.4} />
          </span>
          <span>Reset Layout</span>
        </button>
      </div>
    );
  }

  // Determine whether the right-clicked cell currently has its caption text hidden
  const isCaptionHidden =
    targetCell?.type === "tabbedGroup"
      ? !targetCell.tabs[0]?.showInnerText
      : Boolean(targetCell?.hideText);

  const isPlaceholderCollapsed =
    targetCell?.type === "tabbedGroup"
      ? targetCell.tabs[0]?.collapseInnerTextPlaceholder !== false
      : targetCell?.collapseTextPlaceholder !== false;

  const currentSizeConstraint: SizeConstraintOption =
    targetCell?.sizeConstraint || "free";

  const currentTextPosition: TextPositionOption =
    targetCell?.textPosition || "top";

  return (
    <div
      className={cn(
        "fixed z-50 w-[206px] bg-[#f5f7fa] border border-[#8ba8cc] shadow-xl py-0.5 text-[12px] text-[#111827] select-none",
        posClass
      )}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* 1. Hide Customization Form */}
      <button
        type="button"
        onMouseEnter={() => setOpenSubmenu(null)}
        onClick={() => {
          onHideCustomizationForm();
          onClose();
        }}
        className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#1e293b] shrink-0">
          <Wrench size={13} strokeWidth={2.3} />
        </span>
        <span>Hide Customization Form</span>
      </button>

      {/* 2. Best Fit */}
      <button
        type="button"
        onMouseEnter={() => setOpenSubmenu(null)}
        onClick={() => {
          onBestFit();
          onClose();
        }}
        className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
      >
        <span className="w-4 h-4 rounded-[1px] bg-[#2563eb] text-white flex items-center justify-center shrink-0">
          <MoveHorizontal size={11} strokeWidth={2.6} />
        </span>
        <span>Best Fit</span>
      </button>

      {/* 3. Size Constraints ▸ */}
      <div
        className="relative"
        onMouseEnter={() => setOpenSubmenu("sizeConstraints")}
      >
        <button
          type="button"
          onClick={() =>
            setOpenSubmenu(
              openSubmenu === "sizeConstraints" ? null : "sizeConstraints"
            )
          }
          className={cn(
            "w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center justify-between cursor-pointer",
            openSubmenu === "sizeConstraints" && "bg-[#d8e8fa]"
          )}
        >
          <span className="flex items-center gap-2.5">
            <span className="w-4 h-4 shrink-0" />
            <span>Size Constraints</span>
          </span>
          <ChevronRight size={12} className="text-[#334155]" />
        </button>

        {openSubmenu === "sizeConstraints" && (
          <div
            className={cn(
              "absolute top-0 w-[148px] bg-[#f5f7fa] border border-[#8ba8cc] shadow-xl py-0.5 z-50",
              submenuDirectionClass
            )}
          >
            <button
              type="button"
              onClick={() => {
                onSetSizeConstraint("default");
                onClose();
              }}
              className="w-full px-3 py-1 text-left hover:bg-[#d8e8fa] flex items-center justify-between cursor-pointer"
            >
              <span>Reset to Default</span>
            </button>
            <div className="my-0.5 border-t border-[#d5e0ee]" />
            {(
              [
                { id: "free", label: "Free Sizing" },
                { id: "lockSize", label: "Lock Size" },
                { id: "lockWidth", label: "Lock Width" },
                { id: "lockHeight", label: "Lock Height" },
              ] as Array<{ id: SizeConstraintOption; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onSetSizeConstraint(opt.id);
                  onClose();
                }}
                className={cn(
                  "w-full px-3 py-1 text-left hover:bg-[#d8e8fa] flex items-center justify-between cursor-pointer",
                  currentSizeConstraint === opt.id && "bg-[#e3eefb] font-medium"
                )}
              >
                <span>{opt.label}</span>
                {currentSizeConstraint === opt.id && (
                  <Check size={11} className="text-[#1d4ed8]" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 4. Reset Layout */}
      <button
        type="button"
        onMouseEnter={() => setOpenSubmenu(null)}
        onClick={() => {
          onResetLayout();
          onClose();
        }}
        className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
      >
        <span className="w-4 h-4 flex items-center justify-center text-[#d9480f] shrink-0">
          <RotateCcw size={13} strokeWidth={2.4} />
        </span>
        <span>Reset Layout</span>
      </button>

      {targetCell && (
        <>
          <div className="my-0.5 border-t border-[#d5e0ee]" />

          {/* 5. Rename (shown when caption text is visible, matching 00:07–00:32 & 00:40) */}
          {!isCaptionHidden && (
            <button
              type="button"
              onMouseEnter={() => setOpenSubmenu(null)}
              onClick={() => {
                onStartRename();
                onClose();
              }}
              className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
            >
              <span className="w-4 h-4 flex items-center justify-center font-serif font-bold text-[12px] text-[#0f172a] shrink-0">
                A<span className="text-[#2563eb] font-sans text-[11px] -ml-[1px]">|</span>
              </span>
              <span>Rename</span>
            </button>
          )}

          {/* 6. Hide Text / Show Text */}
          <button
            type="button"
            onMouseEnter={() => setOpenSubmenu(null)}
            onClick={() => {
              onToggleHideText();
              onClose();
            }}
            className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-4 h-4 flex items-center justify-center font-serif font-bold text-[12px] text-[#0f172a] shrink-0 relative">
              A
              <span
                className={cn(
                  "text-[8px] font-sans font-black -ml-[1px] mt-1.5",
                  isCaptionHidden ? "text-[#16a34a]" : "text-[#dc2626]"
                )}
              >
                {isCaptionHidden ? "+" : "×"}
              </span>
            </span>
            <span>{isCaptionHidden ? "Show Text" : "Hide Text"}</span>
          </button>

          {/* 7. Text Position ▸ (when text visible) OR Collapse Text Placeholder (when text hidden, 00:38) */}
          {!isCaptionHidden ? (
            <div
              className="relative"
              onMouseEnter={() => setOpenSubmenu("textPosition")}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenSubmenu(
                    openSubmenu === "textPosition" ? null : "textPosition"
                  )
                }
                className={cn(
                  "w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center justify-between cursor-pointer",
                  openSubmenu === "textPosition" && "bg-[#d8e8fa]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span className="w-4 h-4 shrink-0" />
                  <span>Text Position</span>
                </span>
                <ChevronRight size={12} className="text-[#334155]" />
              </button>

              {openSubmenu === "textPosition" && (
                <div
                  className={cn(
                    "absolute top-0 w-[112px] bg-[#f5f7fa] border border-[#8ba8cc] shadow-xl py-0.5 z-50",
                    submenuDirectionClass
                  )}
                >
                  {(
                    [
                      { id: "top", label: "Top" },
                      { id: "bottom", label: "Bottom" },
                      { id: "left", label: "Left" },
                      { id: "right", label: "Right" },
                    ] as Array<{ id: TextPositionOption; label: string }>
                  ).map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => {
                        onSetTextPosition(pos.id);
                        onClose();
                      }}
                      className={cn(
                        "w-full px-3 py-1 text-left hover:bg-[#d8e8fa] flex items-center justify-between cursor-pointer",
                        currentTextPosition === pos.id && "bg-[#e3eefb] font-medium"
                      )}
                    >
                      <span>{pos.label}</span>
                      {currentTextPosition === pos.id && (
                        <Check size={11} className="text-[#1d4ed8]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onMouseEnter={() => setOpenSubmenu(null)}
              onClick={() => {
                onToggleCollapseTextPlaceholder();
                onClose();
              }}
              className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
            >
              <span
                className={cn(
                  "w-4 h-4 flex items-center justify-center rounded-[1px] shrink-0",
                  isPlaceholderCollapsed
                    ? "bg-[#dbeafe] border border-[#3b82f6] text-[#1d4ed8]"
                    : "text-[#475569]"
                )}
              >
                <ArrowLeftToLine size={11} strokeWidth={2.4} />
              </span>
              <span>Collapse Text Placeholder</span>
            </button>
          )}

          <div className="my-0.5 border-t border-[#d5e0ee]" />

          {/* 8. Hide Item */}
          <button
            type="button"
            onMouseEnter={() => setOpenSubmenu(null)}
            onClick={() => {
              onHideItem();
              onClose();
            }}
            className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-4 h-4 flex items-center justify-center text-[#2563eb] shrink-0">
              <EyeOff size={13} strokeWidth={2.2} />
            </span>
            <span>Hide Item</span>
          </button>

          {/* 9. Group */}
          <button
            type="button"
            onMouseEnter={() => setOpenSubmenu(null)}
            onClick={() => {
              onGroupItem();
              onClose();
            }}
            className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-4 h-4 flex items-center justify-center text-[#1d4ed8] shrink-0">
              <PanelTop size={13} strokeWidth={2.2} />
            </span>
            <span>Group</span>
          </button>

          {/* 10. Create Tabbed Group */}
          <button
            type="button"
            onMouseEnter={() => setOpenSubmenu(null)}
            onClick={() => {
              onCreateTabbedGroup();
              onClose();
            }}
            className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-4 h-4 flex items-center justify-center text-[#2563eb] shrink-0">
              <Columns2 size={13} strokeWidth={2.2} />
            </span>
            <span>Create Tabbed Group</span>
          </button>

          {/* 11. Add Item ▸ (Label / Separator / Splitter) */}
          <div
            className="relative"
            onMouseEnter={() => setOpenSubmenu("addItem")}
          >
            <button
              type="button"
              onClick={() =>
                setOpenSubmenu(openSubmenu === "addItem" ? null : "addItem")
              }
              className={cn(
                "w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center justify-between cursor-pointer",
                openSubmenu === "addItem" && "bg-[#d8e8fa]"
              )}
            >
              <span className="flex items-center gap-2.5">
                <span className="w-4 h-4 shrink-0" />
                <span>Add Item</span>
              </span>
              <ChevronRight size={12} className="text-[#334155]" />
            </button>

            {openSubmenu === "addItem" && (
              <div
                className={cn(
                  "absolute bottom-0 w-[124px] bg-[#f5f7fa] border border-[#8ba8cc] shadow-xl py-0.5 z-50",
                  submenuDirectionClass
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    onAddStructuralItem("label");
                    onClose();
                  }}
                  className="w-full px-3 py-1 text-left hover:bg-[#d8e8fa] cursor-pointer"
                >
                  Label
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddStructuralItem("separator");
                    onClose();
                  }}
                  className="w-full px-3 py-1 text-left hover:bg-[#d8e8fa] cursor-pointer"
                >
                  Separator
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddStructuralItem("splitter");
                    onClose();
                  }}
                  className="w-full px-3 py-1 text-left hover:bg-[#d8e8fa] cursor-pointer"
                >
                  Splitter
                </button>
              </div>
            )}
          </div>

          {/* 12. Add Empty Space Item */}
          <button
            type="button"
            onMouseEnter={() => setOpenSubmenu(null)}
            onClick={() => {
              onAddStructuralItem("emptySpace");
              onClose();
            }}
            className="w-full px-2 py-[3.5px] text-left hover:bg-[#d8e8fa] flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-4 h-4 border border-dashed border-[#475569] bg-white flex items-center justify-center text-[#16a34a] shrink-0">
              <Plus size={10} strokeWidth={3} />
            </span>
            <span>Add Empty Space Item</span>
          </button>
        </>
      )}
    </div>
  );
};

interface ObjectModelNode {
  id: string;
  label: string;
  fieldId?: string;
  alwaysBound?: boolean;
  children?: ObjectModelNode[];
}

const OBJECT_MODEL_TREE: ObjectModelNode[] = [
  {
    id: "om-emp-priv",
    label: "_employee",
    fieldId: "employeeInternal",
    children: [
      { id: "om-emp-priv-name", label: "Full Name", fieldId: "employeeInternal" },
    ],
  },
  { id: "om-rpa-priv", label: "_rewardPointAmount", fieldId: "_rewardPointAmount" },
  { id: "om-serial-priv", label: "_serialNo", fieldId: "_serialNo" },
  {
    id: "om-wh-priv",
    label: "_warehouse",
    fieldId: "_warehouse",
    children: [
      { id: "om-wh-name", label: "Ware House Name", fieldId: "warehouseName" },
    ],
  },
  { id: "om-appr-profit", label: "Appr Profit", fieldId: "apprProfit" },
  { id: "om-bkash", label: "BKash", fieldId: "bkash" },
  { id: "om-card-payment", label: "Card Payment", fieldId: "cardPayment" },
  { id: "om-change-calc", label: "Change Calculated", alwaysBound: true },
  { id: "om-cheque", label: "Cheque Details", fieldId: "chequeDetails" },
  {
    id: "om-customer-group",
    label: "Customer",
    children: [
      { id: "om-cust-addr", label: "Customer Address", fieldId: "customerAddress" },
      { id: "om-cust-after", label: "Customer After Balance", fieldId: "customerAfterBalance" },
      { id: "om-cust-due", label: "Customer Can Have Due", fieldId: "customerCanHaveDue" },
      { id: "om-cust-mob", label: "Customer Mobile", fieldId: "customerMobile" },
      { id: "om-cust-name", label: "Customer Name", fieldId: "customerName" },
      { id: "om-cust-prev", label: "Customer Previous Balance", fieldId: "customerPreviousBalance" },
    ],
  },
  { id: "om-date", label: "Date", fieldId: "dateIso" },
  { id: "om-deposit", label: "Deposit", fieldId: "deposit" },
  { id: "om-discount", label: "Discount", fieldId: "discount" },
  { id: "om-due", label: "Due", fieldId: "dueField" },
  {
    id: "om-employee",
    label: "Employee",
    fieldId: "employeeField",
    children: [{ id: "om-emp-title", label: "Sales Officer", fieldId: "employeeField" }],
  },
  { id: "om-expenses", label: "Expenses", fieldId: "expensesField" },
  { id: "om-inv-synced", label: "Invoice Synced", fieldId: "invoiceSynced" },
  { id: "om-is-credit", label: "Is Credit Invoice", fieldId: "isCreditInvoice" },
  {
    id: "om-mkt",
    label: "Marketing Person",
    fieldId: "marketingPerson",
    children: [{ id: "om-mkt-sub", label: "Representative", fieldId: "marketingPerson" }],
  },
  { id: "om-memo", label: "Memo", fieldId: "memoNo" },
  { id: "om-mopi", label: "Mode Of Payment Invoices", fieldId: "modeOfPaymentInvoices" },
  { id: "om-nagad", label: "Nagad", fieldId: "nagad" },
  { id: "om-notes", label: "Notes", fieldId: "notes" },
  { id: "om-oid", label: "Oid", fieldId: "oidField" },
  {
    id: "om-prod-ret",
    label: "Product Return",
    fieldId: "productReturnField",
    children: [{ id: "om-ret-date", label: "Return Date", fieldId: "returnDate" }],
  },
  { id: "om-referrals", label: "Referrals", fieldId: "referrals" },
  { id: "om-ret-inv", label: "Return From Invoice", fieldId: "returnFromInvoice" },
  { id: "om-rpa", label: "Reward Point Amount", fieldId: "rewardPointAmount" },
  { id: "om-sell-records", label: "Sell Records", alwaysBound: true },
  { id: "om-spec-cust-disc", label: "Special Customer Discount", fieldId: "specialCustomerDiscount" },
  { id: "om-spec-disc", label: "Special Discount", fieldId: "specialDiscount" },
  { id: "om-spec-disc-det", label: "Special Discount Details", fieldId: "specialDiscountDetails" },
  { id: "om-status", label: "Status", fieldId: "statusField" },
  { id: "om-total", label: "Total", fieldId: "totalField" },
  { id: "om-total-cash", label: "Total Cash Paid", alwaysBound: true },
  { id: "om-total-qty", label: "Total Quantity", fieldId: "totalQuantity" },
  { id: "om-total-ret", label: "Total Return Value", fieldId: "totalReturnValue" },
  { id: "om-total-vat", label: "Total With VAT", fieldId: "totalWithVat" },
  { id: "om-total-vat-words", label: "Total With VATIn Words", fieldId: "totalWithVatInWords" },
  {
    id: "om-transaction",
    label: "Transaction",
    children: [
      { id: "om-tx-cash", label: "Cash In Hand Variable", fieldId: "cashInHandVariable" },
      { id: "om-tx-id", label: "Transaction ID", fieldId: "transactionId" },
      { id: "om-tx-type", label: "Transaction Type", fieldId: "transactionType" },
    ],
  },
  { id: "om-trans-media", label: "Transport Media", fieldId: "transportMedia" },
  { id: "om-trans-memo", label: "Transport Memo ID", fieldId: "transportMemoId" },
  { id: "om-used-rp", label: "Used Reward Point", fieldId: "usedRewardPoint" },
  { id: "om-vattotal", label: "VATTotal", fieldId: "vatTotal" },
  { id: "om-warehouse", label: "Warehouse", fieldId: "warehouseField" },
];

interface CustomizationFloatingWindowProps {
  rows: LayoutRow[];
  leftTopRows?: LayoutRow[];
  extraHiddenTabTitles: string[];
  addedObjectModelFieldIds: string[];
  canUndo: boolean;
  canRedo: boolean;
  selectedFormCellId: string | null;
  onSelectFormCell: (cellId: string | null) => void;
  onUndo: () => void;
  onRedo: () => void;
  onStartDrag: (payload: DragSourcePayload) => void;
  onEndDrag: () => void;
  onDropToHidden: () => void;
  onQuickAppendField: (payload: DragSourcePayload) => void;
  onAddObjectModelFields: (fieldIds: string[]) => void;
  onRemoveCustomField: (fieldId: string) => void;
  onClose: () => void;
}

export const SellInvoiceCustomizationWindow: React.FC<CustomizationFloatingWindowProps> = ({
  rows,
  leftTopRows = [],
  extraHiddenTabTitles,
  addedObjectModelFieldIds,
  canUndo,
  canRedo,
  selectedFormCellId,
  onSelectFormCell,
  onUndo,
  onRedo,
  onStartDrag,
  onEndDrag,
  onDropToHidden,
  onQuickAppendField,
  onAddObjectModelFields,
  onRemoveCustomField,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"hidden" | "tree">("hidden");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHiddenId, setSelectedHiddenId] = useState<string | null>(null);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);
  const [isDropOverWindow, setIsDropOverWindow] = useState(false);

  // Floating position percentages (default left of right sidebar so right sidebar remains clear for right-clicking!)
  const [posXPct, setPosXPct] = useState<number>(46);
  const [posYPct, setPosYPct] = useState<number>(36);
  const [isDraggingWindow, setIsDraggingWindow] = useState(false);

  // Object Model modal state
  const [showObjectModel, setShowObjectModel] = useState(false);
  const [omFilter, setOmFilter] = useState("*");
  const [omExpanded, setOmExpanded] = useState<Record<string, boolean>>({
    "om-customer-group": true,
  });
  const [omPendingChecked, setOmPendingChecked] = useState<string[]>([]);

  // Tree view expansion state
  const [treeExpanded, setTreeExpanded] = useState<Record<string, boolean>>({
    root: true,
    main: true,
    simpleEditors: true,
    sellInvoiceTopGroup: true,
    sellRecordsGroup: true,
    cashAutoGroup: true,
    rightPaneAuto: true,
    invoiceCustomerEntry: true,
    memoDateAuto: true,
    tabbedGroupNode: true,
    hiddenRoot: true,
  });

  const placedFieldIds = useMemo(
    () => getPlacedFieldIds([...leftTopRows, ...rows]),
    [leftTopRows, rows]
  );

  const availableFieldDefs = useMemo(() => {
    const extraSet = new Set(addedObjectModelFieldIds);
    const combined = [
      ...CORE_SELL_INVOICE_FIELDS,
      ...OBJECT_MODEL_EXTRA_FIELDS.filter((f) => extraSet.has(f.id)),
    ];
    return combined;
  }, [addedObjectModelFieldIds]);

  const hiddenFieldDefs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return availableFieldDefs
      .filter((f) => !placedFieldIds.has(f.id))
      .filter(
        (f) =>
          !q ||
          f.label.toLowerCase().includes(q) ||
          f.tooltipPath.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const cleanA = a.label.replace(/^_/, "").toLowerCase();
        const cleanB = b.label.replace(/^_/, "").toLowerCase();
        return cleanA.localeCompare(cleanB);
      });
  }, [availableFieldDefs, placedFieldIds, searchQuery]);

  const structuralItems: Array<{
    id: StructuralItemType;
    label: string;
  }> = useMemo(() => {
    const base: Array<{ id: StructuralItemType; label: string }> = [
      { id: "emptySpace", label: "Empty Space Item" },
      { id: "label", label: "Label" },
      { id: "separator", label: "Separator" },
      { id: "splitter", label: "Splitter" },
    ];
    const q = searchQuery.toLowerCase().trim();
    if (!q) return base;
    return base.filter((s) => s.label.toLowerCase().includes(q));
  }, [searchQuery]);

  const selectedRemovableFieldId = useMemo(() => {
    if (!selectedHiddenId || !selectedHiddenId.startsWith("field:")) return null;
    const fId = selectedHiddenId.replace("field:", "");
    if (addedObjectModelFieldIds.includes(fId)) return fId;
    return null;
  }, [selectedHiddenId, addedObjectModelFieldIds]);

  const handleWindowTitleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    setIsDraggingWindow(true);

    const onMove = (moveEvent: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 320);
      const vh = Math.max(window.innerHeight, 320);
      const nextX = Math.max(2, Math.min(88, ((moveEvent.clientX - 130) / vw) * 100));
      const nextY = Math.max(4, Math.min(82, ((moveEvent.clientY - 14) / vh) * 100));
      setPosXPct(nextX);
      setPosYPct(nextY);
    };

    const onUp = () => {
      setIsDraggingWindow(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const boundFieldIdSet = useMemo(() => {
    const s = new Set<string>();
    for (const f of CORE_SELL_INVOICE_FIELDS) s.add(f.id);
    for (const id of addedObjectModelFieldIds) s.add(id);
    return s;
  }, [addedObjectModelFieldIds]);

  const filteredObjectModelNodes = useMemo(() => {
    const raw = omFilter.trim().replace(/^\*+|\*+$/g, "").toLowerCase();
    if (!raw) return OBJECT_MODEL_TREE;
    return OBJECT_MODEL_TREE.filter((node) => {
      if (node.label.toLowerCase().includes(raw)) return true;
      if (node.children?.some((c) => c.label.toLowerCase().includes(raw))) return true;
      return false;
    });
  }, [omFilter]);

  const toggleTreeKey = (key: string) => {
    setTreeExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const windowPosClass = getViewportGridPositionClass(posXPct, posYPct);

  return (
    <>
      {/* ============================================================== */}
      {/* FLOATING WINDOW: Customization: Sell Invoice                   */}
      {/* ============================================================== */}
      <div
        className={cn(
          "fixed z-40 w-[285px] sm:w-[300px] bg-[#d4e4f7] border-2 border-[#7aa3d9] shadow-2xl flex flex-col select-none text-[12px] text-[#0f172a]",
          windowPosClass,
          isDropOverWindow && "ring-2 ring-[#2563eb]"
        )}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDropOverWindow(true);
        }}
        onDragLeave={() => setIsDropOverWindow(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDropOverWindow(false);
          onDropToHidden();
        }}
      >
        {/* Window Title Bar */}
        <div
          onMouseDown={handleWindowTitleMouseDown}
          className={cn(
            "h-[26px] px-2 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] via-[#bfd7f3] to-[#b1cdef] border-b border-[#8db2e3]",
            isDraggingWindow ? "cursor-grabbing" : "cursor-move"
          )}
        >
          <span className="text-[12px] font-normal text-[#0f172a] truncate">
            Customization: Sell Invoice
          </span>
          <button
            type="button"
            onClick={onClose}
            title="Close Customization"
            className="w-[18px] h-[18px] flex items-center justify-center bg-[#d7e6f7] hover:bg-[#e11d48] text-[#1e3a5f] hover:text-white border border-[#8db2e3] rounded-[1px] cursor-pointer"
          >
            <X size={11} strokeWidth={2.5} />
          </button>
        </div>

        {/* Undo / Redo + Tabs Header */}
        <div className="px-2 pt-1.5 flex items-end justify-between bg-[#d4e4f7] border-b border-[#8db2e3]">
          <div className="flex items-center gap-1 pb-1">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              title="Undo Layout Change"
              className="w-[24px] h-[22px] flex items-center justify-center bg-gradient-to-b from-[#f0f6fe] to-[#cbdff6] hover:from-[#ffffff] hover:to-[#dcebfa] disabled:opacity-45 border border-[#8db2e3] rounded-[2px] text-[#3b6ea5] cursor-pointer disabled:cursor-default"
            >
              <Undo2 size={13} strokeWidth={2.3} />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              title="Redo Layout Change"
              className="w-[24px] h-[22px] flex items-center justify-center bg-gradient-to-b from-[#f0f6fe] to-[#cbdff6] hover:from-[#ffffff] hover:to-[#dcebfa] disabled:opacity-45 border border-[#8db2e3] rounded-[2px] text-[#3b6ea5] cursor-pointer disabled:cursor-default"
            >
              <Redo2 size={13} strokeWidth={2.3} />
            </button>
          </div>

          <div className="flex items-end gap-0.5">
            <button
              type="button"
              onClick={() => setActiveTab("hidden")}
              className={cn(
                "px-2.5 py-1 text-[11.5px] border-t border-x border-[#8db2e3] rounded-t-[2px] cursor-pointer",
                activeTab === "hidden"
                  ? "bg-[#eaf2fc] text-[#0f172a] font-medium -mb-px pb-[5px] z-10"
                  : "bg-[#c6dcf4] text-[#1e3a5f] hover:bg-[#d8e8fa]"
              )}
            >
              Hidden Items
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("tree")}
              className={cn(
                "px-2.5 py-1 text-[11.5px] border-t border-x border-[#8db2e3] rounded-t-[2px] cursor-pointer",
                activeTab === "tree"
                  ? "bg-[#eaf2fc] text-[#0f172a] font-medium -mb-px pb-[5px] z-10"
                  : "bg-[#c6dcf4] text-[#1e3a5f] hover:bg-[#d8e8fa]"
              )}
            >
              Layout Tree View
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-2 bg-[#eaf2fc] flex flex-col gap-1.5 relative">
          {/* Search Input */}
          <div className="flex items-center h-[23px] bg-white border border-[#9ebce0] focus-within:border-[#4b89dc] px-1.5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter text to search..."
              className="flex-1 min-w-0 text-[11.5px] text-[#0f172a] placeholder:text-[#94a3b8] placeholder:italic focus:outline-none bg-transparent"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-[#64748b] hover:text-[#0f172a] cursor-pointer"
              >
                <X size={12} />
              </button>
            ) : (
              <Search size={12} className="text-[#3b82f6] shrink-0" />
            )}
          </div>

          {activeTab === "hidden" ? (
            <>
              {/* Hidden Items Scrollable List */}
              <div className="h-[238px] overflow-y-auto overflow-x-auto bg-white border border-[#9ebce0] py-0.5">
                {/* Structural Items */}
                {structuralItems.map((st) => {
                  const selKey = `struct:${st.id}`;
                  const isSel = selectedHiddenId === selKey;
                  return (
                    <div
                      key={st.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        onStartDrag({ kind: "structural", structuralType: st.id });
                      }}
                      onDragEnd={onEndDrag}
                      onClick={() => setSelectedHiddenId(selKey)}
                      onDoubleClick={() =>
                        onQuickAppendField({ kind: "structural", structuralType: st.id })
                      }
                      title={`Drag "${st.label}" onto the Sell Invoice layout (or double-click)`}
                      className={cn(
                        "px-1.5 py-[2px] flex items-center gap-2 text-[12px] cursor-grab active:cursor-grabbing whitespace-nowrap",
                        isSel ? "bg-[#cde2fc] text-[#0f172a]" : "hover:bg-[#eef5fd]"
                      )}
                    >
                      {st.id === "emptySpace" && (
                        <span className="w-3.5 h-3.5 border border-dashed border-[#64748b] bg-[#f8fafc] shrink-0" />
                      )}
                      {st.id === "label" && (
                        <span className="w-3.5 h-3.5 flex items-center justify-center font-serif font-bold text-[12px] text-[#334155] shrink-0">
                          A
                        </span>
                      )}
                      {st.id === "separator" && (
                        <span className="w-3.5 h-3.5 flex items-center justify-center text-[#334155] shrink-0">
                          <Minus size={13} strokeWidth={2.4} />
                        </span>
                      )}
                      {st.id === "splitter" && (
                        <span className="w-3.5 h-3.5 flex items-center justify-center text-[#1e3a8a] shrink-0">
                          <MoveHorizontal size={13} strokeWidth={2.3} />
                        </span>
                      )}
                      <span>{st.label}</span>
                    </div>
                  );
                })}

                {/* Hidden Tab Groups */}
                {extraHiddenTabTitles
                  .filter(
                    (title) =>
                      !searchQuery.trim() ||
                      title.toLowerCase().includes(searchQuery.toLowerCase().trim())
                  )
                  .map((tabTitle) => {
                    const selKey = `tab:${tabTitle}`;
                    const isSel = selectedHiddenId === selKey;
                    return (
                      <div
                        key={selKey}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "move";
                          onStartDrag({
                            kind: "hiddenTab",
                            tabTitle,
                            fieldId:
                              tabTitle === "Ledgers" && !placedFieldIds.has("modeOfPaymentInvoices")
                                ? "modeOfPaymentInvoices"
                                : null,
                          });
                        }}
                        onDragEnd={onEndDrag}
                        onClick={() => setSelectedHiddenId(selKey)}
                        onDoubleClick={() =>
                          onQuickAppendField({
                            kind: "hiddenTab",
                            tabTitle,
                            fieldId:
                              tabTitle === "Ledgers" && !placedFieldIds.has("modeOfPaymentInvoices")
                                ? "modeOfPaymentInvoices"
                                : null,
                          })
                        }
                        className={cn(
                          "px-1.5 py-[2px] flex items-center gap-2 text-[12px] cursor-grab active:cursor-grabbing whitespace-nowrap",
                          isSel ? "bg-[#cde2fc] text-[#0f172a]" : "hover:bg-[#eef5fd]"
                        )}
                      >
                        <span className="w-3 h-3 bg-[#15803d] border border-[#14532d] shrink-0" />
                        <span>{tabTitle}</span>
                      </div>
                    );
                  })}

                {/* Hidden Sell Invoice Fields */}
                {hiddenFieldDefs.map((field) => {
                  const selKey = `field:${field.id}`;
                  const isSel = selectedHiddenId === selKey;
                  return (
                    <div
                      key={field.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        onStartDrag({ kind: "hiddenField", fieldId: field.id });
                      }}
                      onDragEnd={onEndDrag}
                      onMouseEnter={() => setHoveredTooltip(field.tooltipPath)}
                      onMouseLeave={() => setHoveredTooltip(null)}
                      onClick={() => setSelectedHiddenId(selKey)}
                      onDoubleClick={() =>
                        onQuickAppendField({ kind: "hiddenField", fieldId: field.id })
                      }
                      title={field.tooltipPath}
                      className={cn(
                        "px-1.5 py-[2px] flex items-center gap-2 text-[12px] cursor-grab active:cursor-grabbing whitespace-nowrap",
                        isSel ? "bg-[#cde2fc] text-[#0f172a]" : "hover:bg-[#eef5fd]"
                      )}
                    >
                      <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                      <span>{field.label}</span>
                    </div>
                  );
                })}
              </div>

              {hoveredTooltip && (
                <div className="px-1.5 py-0.5 bg-[#ffffe1] border border-[#94a3b8] text-[10.5px] text-[#0f172a] truncate">
                  {hoveredTooltip}
                </div>
              )}

              {/* Bottom WinForms Action Buttons: Add... & Remove */}
              <div className="flex flex-col gap-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setOmPendingChecked([]);
                    setOmFilter("*");
                    setShowObjectModel(true);
                  }}
                  className="w-full h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] hover:from-[#ffffff] hover:to-[#d3e5fa] border border-[#8db2e3] text-[12px] text-[#0f172a] flex items-center justify-center cursor-pointer"
                >
                  Add...
                </button>
                <button
                  type="button"
                  disabled={!selectedRemovableFieldId}
                  onClick={() => {
                    if (selectedRemovableFieldId) {
                      onRemoveCustomField(selectedRemovableFieldId);
                      setSelectedHiddenId(null);
                    }
                  }}
                  className="w-full h-[23px] bg-gradient-to-b from-[#f3f8fe] via-[#dceafa] to-[#c7dcf5] enabled:hover:from-[#ffffff] enabled:hover:to-[#d3e5fa] disabled:opacity-50 border border-[#8db2e3] text-[12px] text-[#0f172a] flex items-center justify-center cursor-pointer disabled:cursor-default"
                >
                  Remove
                </button>
              </div>
            </>
          ) : (
            /* ============================================================ */
            /* TAB 2: Layout Tree View                                      */
            /* ============================================================ */
            <div className="h-[292px] overflow-auto bg-white border border-[#9ebce0] p-1 text-[11.5px] whitespace-nowrap">
              <div>
                <div
                  onClick={() => toggleTreeKey("root")}
                  className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                >
                  {treeExpanded.root ? <MinusSquare size={11} /> : <PlusSquare size={11} />}
                  <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                  <span>Root</span>
                </div>

                {treeExpanded.root && (
                  <div className="pl-4">
                    <div
                      onClick={() => toggleTreeKey("main")}
                      className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                    >
                      {treeExpanded.main ? <MinusSquare size={11} /> : <PlusSquare size={11} />}
                      <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                      <span>Main</span>
                    </div>

                    {treeExpanded.main && (
                      <div className="pl-4">
                        <div
                          onClick={() => toggleTreeKey("simpleEditors")}
                          className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                        >
                          {treeExpanded.simpleEditors ? (
                            <MinusSquare size={11} />
                          ) : (
                            <PlusSquare size={11} />
                          )}
                          <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                          <span>SimpleEditors</span>
                        </div>

                        {treeExpanded.simpleEditors && (
                          <div className="pl-4">
                            {leftTopRows.length > 0 && (
                              <div>
                                <div
                                  onClick={() => toggleTreeKey("sellInvoiceTopGroup")}
                                  className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                                >
                                  {treeExpanded.sellInvoiceTopGroup ? (
                                    <MinusSquare size={11} />
                                  ) : (
                                    <PlusSquare size={11} />
                                  )}
                                  <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                                  <span>SellInvoice</span>
                                </div>
                                {treeExpanded.sellInvoiceTopGroup && (
                                  <div className="pl-4">
                                    {leftTopRows.flatMap((r) =>
                                      r.cells.map((cell) => {
                                        const nodeLabel =
                                          cell.customLabel ||
                                          (cell.type === "field"
                                            ? ALL_SELL_INVOICE_FIELD_MAP[cell.fieldId]
                                                ?.label || cell.fieldId
                                            : cell.type === "tabbedGroup"
                                              ? cell.groupId
                                              : cell.customText || cell.structuralType);
                                        const q = searchQuery.toLowerCase().trim();
                                        if (q && !nodeLabel.toLowerCase().includes(q)) {
                                          return null;
                                        }
                                        return (
                                          <div
                                            key={cell.cellId}
                                            draggable
                                            onDragStart={(e) => {
                                              e.dataTransfer.effectAllowed = "move";
                                              onStartDrag({
                                                kind: "leftTopFormCell",
                                                rowId: r.rowId,
                                                cellId: cell.cellId,
                                              });
                                            }}
                                            onDragEnd={onEndDrag}
                                            onClick={() => onSelectFormCell(cell.cellId)}
                                            className={cn(
                                              "flex items-center gap-1.5 py-[1px] pl-3.5 cursor-grab active:cursor-grabbing",
                                              selectedFormCellId === cell.cellId
                                                ? "bg-[#cde2fc]"
                                                : "hover:bg-[#eef5fd]"
                                            )}
                                          >
                                            <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                                            <span>{nodeLabel}</span>
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            <div
                              onClick={() => toggleTreeKey("sellRecordsGroup")}
                              className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                            >
                              {treeExpanded.sellRecordsGroup ? (
                                <MinusSquare size={11} />
                              ) : (
                                <PlusSquare size={11} />
                              )}
                              <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                              <span>Sell Records</span>
                            </div>

                            {treeExpanded.sellRecordsGroup && (
                              <div className="pl-4">
                                <div className="flex items-center gap-1.5 py-[1px] pl-3.5">
                                  <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                                  <span>Sell Records:</span>
                                </div>
                                <div
                                  onClick={() => toggleTreeKey("cashAutoGroup")}
                                  className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                                >
                                  {treeExpanded.cashAutoGroup ? (
                                    <MinusSquare size={11} />
                                  ) : (
                                    <PlusSquare size={11} />
                                  )}
                                  <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                                  <span>Auto4ada2fb7-6ff8-4790-a129-ae50386214a</span>
                                </div>
                                {treeExpanded.cashAutoGroup && (
                                  <div className="pl-7">
                                    <div className="flex items-center gap-1.5 py-[1px]">
                                      <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                                      <span>Total Cash Paid:</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 py-[1px]">
                                      <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                                      <span>Change Calculated:</span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            <div
                              onClick={() => toggleTreeKey("rightPaneAuto")}
                              className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                            >
                              {treeExpanded.rightPaneAuto ? (
                                <MinusSquare size={11} />
                              ) : (
                                <PlusSquare size={11} />
                              )}
                              <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                              <span>Autod7391c13-703b-47f4-97c0-18413ae6d0bc</span>
                            </div>

                            {treeExpanded.rightPaneAuto && (
                              <div className="pl-4">
                                <div
                                  onClick={() => toggleTreeKey("invoiceCustomerEntry")}
                                  className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer"
                                >
                                  {treeExpanded.invoiceCustomerEntry ? (
                                    <MinusSquare size={11} />
                                  ) : (
                                    <PlusSquare size={11} />
                                  )}
                                  <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                                  <span>InvoiceCustomerEntry({rows.length})</span>
                                </div>

                                {treeExpanded.invoiceCustomerEntry && (
                                  <div className="pl-4">
                                    {rows
                                      .flatMap((r) => r.cells.map((c) => ({ row: r, cell: c })))
                                      .filter(({ cell }) => {
                                        const q = searchQuery.toLowerCase().trim();
                                        if (!q) return true;
                                        if (cell.type === "field") {
                                          const lbl =
                                            cell.customLabel ||
                                            ALL_SELL_INVOICE_FIELD_MAP[cell.fieldId]?.label ||
                                            cell.fieldId;
                                          return lbl.toLowerCase().includes(q);
                                        }
                                        if (cell.type === "tabbedGroup") {
                                          return (
                                            cell.groupId.toLowerCase().includes(q) ||
                                            cell.tabs.some((t) =>
                                              t.title.toLowerCase().includes(q)
                                            )
                                          );
                                        }
                                        return (
                                          cell.customLabel ||
                                          cell.customText ||
                                          cell.structuralType
                                        )
                                          .toLowerCase()
                                          .includes(q);
                                      })
                                      .map(({ cell }) => {
                                        if (cell.type === "tabbedGroup") {
                                          return (
                                            <div key={cell.cellId}>
                                              <div
                                                onClick={() => {
                                                  onSelectFormCell(cell.cellId);
                                                  toggleTreeKey("tabbedGroupNode");
                                                }}
                                                className={cn(
                                                  "flex items-center gap-1.5 py-[1px] cursor-pointer",
                                                  selectedFormCellId === cell.cellId
                                                    ? "bg-[#cde2fc]"
                                                    : "hover:bg-[#eef5fd]"
                                                )}
                                              >
                                                {treeExpanded.tabbedGroupNode ? (
                                                  <MinusSquare size={11} />
                                                ) : (
                                                  <PlusSquare size={11} />
                                                )}
                                                <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                                                <span>{cell.customLabel || cell.groupId}</span>
                                              </div>
                                              {treeExpanded.tabbedGroupNode && (
                                                <div className="pl-4">
                                                  {cell.tabs.map((tb) => (
                                                    <div key={tb.tabId} className="pl-2">
                                                      <div className="flex items-center gap-1.5 py-[1px]">
                                                        <span className="w-3 h-3 bg-[#22c55e] border border-[#15803d] shrink-0" />
                                                        <span>{tb.title}</span>
                                                      </div>
                                                      {tb.fieldId && (
                                                        <div className="pl-4 flex items-center gap-1.5 py-[1px]">
                                                          <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                                                          <span>
                                                            {ALL_SELL_INVOICE_FIELD_MAP[tb.fieldId]
                                                              ?.label || tb.fieldId}
                                                          </span>
                                                        </div>
                                                      )}
                                                    </div>
                                                  ))}
                                                </div>
                                              )}
                                            </div>
                                          );
                                        }

                                        const nodeLabel =
                                          cell.customLabel ||
                                          (cell.type === "field"
                                            ? ALL_SELL_INVOICE_FIELD_MAP[cell.fieldId]?.label ||
                                              cell.fieldId
                                            : cell.customText || cell.structuralType);

                                        return (
                                          <div
                                            key={cell.cellId}
                                            onClick={() => onSelectFormCell(cell.cellId)}
                                            className={cn(
                                              "flex items-center gap-1.5 py-[1px] pl-3.5 cursor-pointer",
                                              selectedFormCellId === cell.cellId
                                                ? "bg-[#cde2fc]"
                                                : "hover:bg-[#eef5fd]"
                                            )}
                                          >
                                            <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                                            <span>{nodeLabel}</span>
                                          </div>
                                        );
                                      })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Hidden Items Branch inside Tree View */}
                    <div
                      onClick={() => toggleTreeKey("hiddenRoot")}
                      className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-pointer mt-0.5"
                    >
                      {treeExpanded.hiddenRoot ? (
                        <MinusSquare size={11} />
                      ) : (
                        <PlusSquare size={11} />
                      )}
                      <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                      <span>Hidden Items</span>
                    </div>

                    {treeExpanded.hiddenRoot && (
                      <div className="pl-7">
                        {structuralItems.map((st) => (
                          <div
                            key={st.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.effectAllowed = "move";
                              onStartDrag({ kind: "structural", structuralType: st.id });
                            }}
                            onDragEnd={onEndDrag}
                            className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-grab"
                          >
                            <span className="w-3 h-3 border border-dashed border-[#64748b] shrink-0" />
                            <span>{st.label}</span>
                          </div>
                        ))}
                        {hiddenFieldDefs.map((hf) => (
                          <div
                            key={hf.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.effectAllowed = "move";
                              onStartDrag({ kind: "hiddenField", fieldId: hf.id });
                            }}
                            onDragEnd={onEndDrag}
                            onDoubleClick={() =>
                              onQuickAppendField({ kind: "hiddenField", fieldId: hf.id })
                            }
                            className="flex items-center gap-1.5 py-[1px] hover:bg-[#eef5fd] cursor-grab"
                          >
                            <span className="w-3 h-3 bg-[#2b579a] border border-[#1e3a8a] shrink-0" />
                            <span>{hf.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL: Object Model (Opened via "Add...")                      */}
      {/* ============================================================== */}
      {showObjectModel && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/35 flex items-center justify-center p-4 select-none"
          onClick={() => setShowObjectModel(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div
            className="w-full max-w-[390px] bg-[#d4e4f7] border-2 border-[#6c9ad3] shadow-2xl flex flex-col text-[12px] text-[#0f172a]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[26px] px-2.5 flex items-center justify-between bg-gradient-to-b from-[#d8e8fa] via-[#bfd7f3] to-[#a9c8ec] border-b border-[#8db2e3]">
              <span className="font-normal text-[#0f172a]">Object Model</span>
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

            <div className="mx-2 h-[290px] overflow-y-auto bg-white border border-[#8db2e3] text-[12px]">
              <div className="px-2 py-0.5 bg-[#3399ff] text-white font-medium">
                Sell Invoice
              </div>

              <div className="p-1.5 space-y-0.5">
                {filteredObjectModelNodes.map((node) => {
                  const hasChildren = Boolean(node.children && node.children.length > 0);
                  const isNodeExpanded = Boolean(omExpanded[node.id]);
                  const isAlreadyBound = Boolean(
                    node.alwaysBound || (node.fieldId && boundFieldIdSet.has(node.fieldId))
                  );
                  const isPendingChecked = Boolean(
                    node.fieldId && omPendingChecked.includes(node.fieldId)
                  );

                  const togglePending = (fId?: string) => {
                    if (!fId || boundFieldIdSet.has(fId)) return;
                    setOmPendingChecked((prev) =>
                      prev.includes(fId) ? prev.filter((x) => x !== fId) : [...prev, fId]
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
                            {isNodeExpanded ? (
                              <MinusSquare size={11} />
                            ) : (
                              <PlusSquare size={11} />
                            )}
                          </button>
                        ) : (
                          <span className="w-[11px] shrink-0" />
                        )}

                        <button
                          type="button"
                          disabled={isAlreadyBound || !node.fieldId}
                          onClick={() => togglePending(node.fieldId)}
                          className={cn(
                            "w-[13px] h-[13px] border flex items-center justify-center shrink-0",
                            isAlreadyBound
                              ? "bg-[#e2e8f0] border-[#cbd5e1] text-[#64748b] cursor-default"
                              : isPendingChecked
                                ? "bg-[#2563eb] border-[#1d4ed8] text-white cursor-pointer"
                                : "bg-white border-[#64748b] cursor-pointer"
                          )}
                        >
                          {(isAlreadyBound || isPendingChecked) && (
                            <Check size={10} strokeWidth={3} />
                          )}
                        </button>

                        <span
                          onClick={() => {
                            if (hasChildren && !node.fieldId) {
                              setOmExpanded((p) => ({ ...p, [node.id]: !p[node.id] }));
                            } else {
                              togglePending(node.fieldId);
                            }
                          }}
                          className={cn(
                            isAlreadyBound
                              ? "text-[#94a3b8]"
                              : "text-[#0f172a] cursor-pointer"
                          )}
                        >
                          {node.label}
                        </span>
                      </div>

                      {hasChildren && isNodeExpanded && (
                        <div className="pl-6 space-y-0.5">
                          {node.children!.map((child) => {
                            const childBound = Boolean(
                              child.alwaysBound ||
                                (child.fieldId && boundFieldIdSet.has(child.fieldId))
                            );
                            const childPending = Boolean(
                              child.fieldId && omPendingChecked.includes(child.fieldId)
                            );
                            return (
                              <div
                                key={child.id}
                                className="flex items-center gap-1.5 py-[1px]"
                              >
                                <button
                                  type="button"
                                  disabled={childBound || !child.fieldId}
                                  onClick={() => togglePending(child.fieldId)}
                                  className={cn(
                                    "w-[13px] h-[13px] border flex items-center justify-center shrink-0",
                                    childBound
                                      ? "bg-[#e2e8f0] border-[#cbd5e1] text-[#64748b] cursor-default"
                                      : childPending
                                        ? "bg-[#2563eb] border-[#1d4ed8] text-white cursor-pointer"
                                        : "bg-white border-[#64748b] cursor-pointer"
                                  )}
                                >
                                  {(childBound || childPending) && (
                                    <Check size={10} strokeWidth={3} />
                                  )}
                                </button>
                                <span
                                  onClick={() => togglePending(child.fieldId)}
                                  className={cn(
                                    childBound
                                      ? "text-[#94a3b8]"
                                      : "text-[#0f172a] cursor-pointer"
                                  )}
                                >
                                  {child.label}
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
                  if (omPendingChecked.length > 0) {
                    onAddObjectModelFields(omPendingChecked);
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
