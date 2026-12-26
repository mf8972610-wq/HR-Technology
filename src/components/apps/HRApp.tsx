import React, { useState, useEffect, useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Home,
  Package,
  ShoppingCart,
  History,
  Factory,
  CreditCard,
  FolderPlus,
  Tag,
  Filter,
  Users,
  Briefcase,
  BarChart3,
  Sparkles,
  Search,
  X,
  Plus,
  Trash2,
  Edit,
  ShieldCheck,
  Key,
  Lock,
  UserCheck,
  UserPlus,
  KeyRound,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Printer,
  ExternalLink,
  Phone,
  MapPin,
  Mail,
  Settings,
  PlusCircle,
  Facebook,
  Youtube,
  CloudSun,
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Shield,
  Activity,
  Clock,
  Database,
  Download,
  Play,
  RefreshCw,
  Check,
  QrCode,
  Copy,
  Maximize2,
  Scan,
  Camera,
  Sliders,
  FileSpreadsheet,
  Building,
  Building2,
  BookOpen,
  FileText,
  Layers,
  RotateCcw,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { BarcodeScannerModal } from "./BarcodeScannerModal";
import { PWAInstallButton } from "../PWAInstallButton";
import { UNIT_OPTIONS, getDefaultUnit, setDefaultUnit } from "../../lib/unitConfig";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "../../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { WeatherWidget } from "../WeatherWidget";
import { DeviceWidget } from "../DeviceWidget";
import { WeatherApp } from "./WeatherApp";
import { SalarySheetView } from "../SalarySheetView";
import { AdvanceEntriesView } from "../AdvanceEntriesView";
import { MatchingSalarySheetPrint } from "../MatchingSalarySheetPrint";
import { IndividualPayslipModal } from "../IndividualPayslipModal";
import { SalaryPrintPreviewModal } from "../SalaryPrintPreviewModal";
import {
  AutoSellInvoiceView,
  AutoSellInvoiceSavePayload,
} from "../AutoSellInvoiceView";
import {
  triggerSalarySheetPrintPreview,
  REQUEST_SALARY_SHEET_PREVIEW_EVENT,
  SalaryPrintPreviewOptions,
} from "../../utils/salaryPrintPreview";
import { TerizApp, TerizActiveView } from "./TerizApp";
import { getTriCalendarDateTime } from "../../utils/bengaliDateTime";
import { SalesModule } from "../SalesModule";
import { PurchasesModule } from "../PurchasesModule";
import { ReturnModule } from "../ReturnModule";
import { ChartOfAccountsView } from "../ChartOfAccountsView";
import {
  SALES_OPTIONS,
  RETURN_OPTIONS,
  PURCHASE_OPTIONS,
  MISC_OPTIONS,
  SETUP_OPTIONS,
  ModuleOptionsGrid,
  SalesOptionKey,
  ReturnOptionKey,
  PurchaseOptionKey,
  MiscOptionKey,
  SetupOptionKey
} from "../EnterpriseModuleOptions";
import {
  SalesBookingListView,
  NewBookingFormView,
  CustomerPaymentEntryView,
  NewProductReturnFormView,
  ProductReturnListView,
  CustomerReturnView,
  CompanyReturnView,
  PurchaseMemoListView,
  NewPurchaseMemoFormView,
  ReturnToDealerFormView,
  LedgerTransferView,
  ReceiptArchiveView,
  AddExpenseVoucherView,
  ExpenseDetailsView,
  ManageExpenseHeadsView,
  StoreTransfersView,
  CheckSmsBalanceView,
  CurrentPromotionsView,
  SetupProductsListView,
  SetupCategoriesView,
  SetupBrandsView,
  SetupDepartmentsView,
  SetupMultiProductsBatchView,
  SetupWarehousesView,
  SetupCloudSyncView,
  MoneyReceiptPrintModal,
  saveMoneyReceipt,
  type MoneyReceiptItem,
} from "../EnterpriseOptionViews";
import { CustomerLedgerView } from "../CustomerLedgerView";
import { ServerInvoiceControlPanel } from "../ServerInvoiceControlPanel";
import { archiveInvoiceToServerAndMaster } from "../../lib/invoiceStore";
import { INITIAL_ACCOUNT_HEADS, INITIAL_VOUCHERS } from "../../data/initialData";
import { 
  INITIAL_COMPANY_PROFILE, 
  INITIAL_EMPLOYEES, 
  INITIAL_ADVANCES, 
  generateInitialSalarySheet,
  INITIAL_CUSTOM_MONTHS
} from "../../data/salaryData";
import { SalarySheetEntry, SalaryAdvance, Employee, CompanyProfile, AccountHeadItem, ExpenseVoucher } from "../../types";

// @ts-ignore
import starryNightMountains from "../../assets/images/starry_night_mountains_1781891872644.jpg";

type Page =
  | "dashboard"
  | "sales"
  | "returns"
  | "purchases"
  | "miscellaneous"
  | "setup"
  | "salarySheet"
  | "advanceEntries"
  | "matchingPrintSheet"
  | "terizApp"
  | "product"
  | "salesHistory"
  | "supplier"
  | "expense"
  | "customer"
  | "staff"
  | "report"
  | "settings";

export interface CustomerItem {
  id: string;
  name: string;
  bengaliName?: string;
  phone: string;
  address: string;
  totalBilled: number;
  totalPaid: number;
  dueAmount: number;
  lastPaymentDate: string;
}

export interface SupplierItem {
  id: string;
  name: string;
  bengaliName?: string;
  phone: string;
  address: string;
  materialType: string;
  totalPurchased: number;
  totalPaid: number;
  dueAmount: number;
  lastPaymentDate: string;
}

const INITIAL_CUSTOMERS: CustomerItem[] = [];

const INITIAL_SUPPLIERS: SupplierItem[] = [];

export function HRApp() {
  const [activePage, setActivePage] = useState<Page>("dashboard");
  const [terizSubView, setTerizSubView] = useState<TerizActiveView>("desktop");
  const [salesOption, setSalesOption] = useState<SalesOptionKey>("newInvoice");
  const [returnOption, setReturnOption] = useState<ReturnOptionKey>("newProductReturn");
  const [purchaseOption, setPurchaseOption] = useState<PurchaseOptionKey>("newPurchaseMemo");
  const [miscOption, setMiscOption] = useState<MiscOptionKey>("addExpense");
  const [setupOption, setSetupOption] = useState<SetupOptionKey>("newProducts");
  const [salesSubTab, setSalesSubTab] = useState<'invoices' | 'salesEntry' | 'salesRegister' | 'customerDue'>('invoices');
  const [purchaseSubTab, setPurchaseSubTab] = useState<'invoices' | 'purchaseEntry' | 'supplierDue'>('invoices');
  const [miscSubTab, setMiscSubTab] = useState<'salarySheet' | 'advanceEntries' | 'matchingPrintSheet' | 'staff'>('salarySheet');
  const [setupSubTab, setSetupSubTab] = useState<'companyProfile' | 'chartOfAccounts' | 'databaseBackup'>('companyProfile');
  const [purchaseViewMode, setPurchaseViewMode] = useState<'option' | 'subtab'>('option');
  const [miscViewMode, setMiscViewMode] = useState<'option' | 'subtab'>('subtab');
  const [setupViewMode, setSetupViewMode] = useState<'option' | 'subtab'>('option');
  const [isAutoSellInvoiceOpen, setIsAutoSellInvoiceOpen] = useState<boolean>(false);
  const [invoiceListTrigger, setInvoiceListTrigger] = useState<number>(0);
  const [globalMenuDropdown, setGlobalMenuDropdown] = useState<string | null>(null);
  const [terizTrigger, setTerizTrigger] = useState<number>(0);
  const [isLeftSidebarCollapsed, setIsLeftSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("hr_left_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [receiptPreview, setReceiptPreview] = useState<MoneyReceiptItem | null>(null);
  const toggleLeftSidebar = () => {
    setIsLeftSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("hr_left_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };
  const topMenuBarRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideMenuClick = (e: MouseEvent) => {
      if (topMenuBarRef.current && !topMenuBarRef.current.contains(e.target as Node)) {
        setGlobalMenuDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideMenuClick);
    return () => document.removeEventListener("mousedown", handleOutsideMenuClick);
  }, []);
  
  // Customers & Suppliers data
  const [customers, setCustomers] = useState<CustomerItem[]>(() => {
    const saved = localStorage.getItem("astgd_customers");
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });
  const [suppliers, setSuppliers] = useState<SupplierItem[]>(() => {
    const saved = localStorage.getItem("astgd_suppliers");
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [supplierSearchQuery, setSupplierSearchQuery] = useState("");
  const [selectedCustomerForPayment, setSelectedCustomerForPayment] = useState<CustomerItem | null>(null);
  const [selectedCustomerForLedger, setSelectedCustomerForLedger] = useState<CustomerItem | null>(null);
  const [paymentAmountReceived, setPaymentAmountReceived] = useState<number>(0);
  const [customerPaymentNote, setCustomerPaymentNote] = useState("");
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [newCustAddress, setNewCustAddress] = useState("");
  const [newCustBilled, setNewCustBilled] = useState<number>(0);
  const [newCustDue, setNewCustDue] = useState<number>(0);

  const [selectedSupplierForPay, setSelectedSupplierForPay] = useState<SupplierItem | null>(null);
  const [supplierAmountPaid, setSupplierAmountPaid] = useState<number>(0);
  const [supplierPaymentNote, setSupplierPaymentNote] = useState("");
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [newSuppName, setNewSuppName] = useState("");
  const [newSuppPhone, setNewSuppPhone] = useState("");
  const [newSuppAddress, setNewSuppAddress] = useState("");
  const [newSuppMaterial, setNewSuppMaterial] = useState("");
  const [newSuppPurchased, setNewSuppPurchased] = useState<number>(0);
  const [newSuppDue, setNewSuppDue] = useState<number>(0);

  useEffect(() => {
    localStorage.setItem("astgd_customers", JSON.stringify(customers));
  }, [customers]);

  const handleRecordCustomerPayment = (customerId: string, amount: number, method: string, note: string) => {
    const todayIso = new Date().toISOString().split("T")[0];
    const targetCust = customers.find((c) => c.id === customerId);
    const paymentEntry = {
      id: `cpay-${Date.now()}`,
      voucherNo: `MR-${todayIso.slice(2).replace(/-/g, "")}-${Math.floor(10 + Math.random() * 90)}`,
      customerId,
      customerName: targetCust?.name || "",
      customerPhone: targetCust?.phone || "",
      date: todayIso,
      amount,
      method,
      note: note || "Customer payment received",
    };

    setCustomerPayments((prev) => {
      const updated = [paymentEntry, ...prev];
      localStorage.setItem("customer_payments", JSON.stringify(updated));
      return updated;
    });

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          const newPaid = c.totalPaid + amount;
          const newDue = Math.max(0, c.totalBilled - newPaid);
          const updatedCust = {
            ...c,
            totalPaid: newPaid,
            dueAmount: newDue,
            lastPaymentDate: todayIso,
          };
          if (selectedCustomerForLedger?.id === customerId) {
            setSelectedCustomerForLedger(updatedCust);
          }
          return updatedCust;
        }
        return c;
      })
    );
    window.dispatchEvent(new Event("storage"));
  };

  const handleAutoInvoiceSaved = (payload: AutoSellInvoiceSavePayload) => {
    const { historyEntry } = payload;
    setSalesHistory((prev) => {
      const updated = [historyEntry, ...prev];
      localStorage.setItem("sales_history", JSON.stringify(updated));
      return updated;
    });
    void archiveInvoiceToServerAndMaster(historyEntry);
    setInvoiceListTrigger((prev) => prev + 1);

    if (
      historyEntry.customerName &&
      historyEntry.customerName !== "Walk In Customer"
    ) {
      setCustomers((prev) => {
        const matchIdx = prev.findIndex(
          (c) =>
            c.name.toLowerCase() === historyEntry.customerName.toLowerCase() ||
            (historyEntry.customerPhone && c.phone === historyEntry.customerPhone)
        );
        if (matchIdx >= 0) {
          return prev.map((c, idx) => {
            if (idx !== matchIdx) return c;
            const newBilled = c.totalBilled + historyEntry.netTotal;
            const newPaid = c.totalPaid + Math.min(historyEntry.netTotal, historyEntry.paidTotal);
            return {
              ...c,
              totalBilled: newBilled,
              totalPaid: newPaid,
              dueAmount: Math.max(0, newBilled - newPaid),
              lastPaymentDate: historyEntry.date,
            };
          });
        }
        if (historyEntry.dueAmount > 0) {
          const newCust: CustomerItem = {
            id: "cust-" + Date.now(),
            name: historyEntry.customerName,
            bengaliName: historyEntry.customerName,
            phone: historyEntry.customerPhone || "—",
            address: historyEntry.customerAddress || "—",
            totalBilled: historyEntry.netTotal,
            totalPaid: Math.min(historyEntry.netTotal, historyEntry.paidTotal),
            dueAmount: historyEntry.dueAmount,
            lastPaymentDate: historyEntry.date,
          };
          return [newCust, ...prev];
        }
        return prev;
      });
    }
  };

  const [accountHeads, setAccountHeads] = useState<AccountHeadItem[]>(() => {
    const saved = localStorage.getItem("astgd_account_heads");
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNT_HEADS;
  });
  const [vouchers, setVouchers] = useState<ExpenseVoucher[]>(() => {
    const saved = localStorage.getItem("astgd_vouchers");
    return saved ? JSON.parse(saved) : INITIAL_VOUCHERS;
  });
  const [dateTime, setDateTime] = useState(() => getTriCalendarDateTime(new Date()));
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [savedSalaryStaffId, setSavedSalaryStaffId] = useState<number | null>(null);

  const openTerizView = (view: TerizActiveView = "desktop") => {
    setIsAutoSellInvoiceOpen(false);
    setTerizSubView(view);
    setTerizTrigger((prev) => prev + 1);
    setActivePage("terizApp");
    setGlobalMenuDropdown(null);
  };

  // --- SALARY SHEET & ADVANCES SYSTEM STATE ---
  const [selectedSalaryMonth, setSelectedSalaryMonth] = useState<string>("June 2026");
  const [defaultUnit, setDefaultUnitState] = useState<string>(() => getDefaultUnit());
  const loadSanitizedCompanyProfile = (): CompanyProfile => {
    try {
      const saved = localStorage.getItem("it_company_profile");
      if (!saved) return INITIAL_COMPANY_PROFILE;
      const parsed: CompanyProfile = JSON.parse(saved);
      const rawJson = JSON.stringify(parsed);
      if (
        rawJson.includes("InterThaiGlass") ||
        rawJson.includes("\u09A4\u09C7\u09B0\u09BF\u099C") ||
        rawJson.includes("\u09B9\u09BF\u09B8\u09BE\u09AC\u09C7\u09B0 \u0996\u09C7\u09B2\u09BE\u0998\u09B0")
      ) {
        localStorage.setItem("it_company_profile", JSON.stringify(INITIAL_COMPANY_PROFILE));
        return INITIAL_COMPANY_PROFILE;
      }
      return parsed;
    } catch {
      return INITIAL_COMPANY_PROFILE;
    }
  };
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(loadSanitizedCompanyProfile);
  const [editingProfile, setEditingProfile] = useState<CompanyProfile>(loadSanitizedCompanyProfile);

  // Listen for print preview requests when #printable-voucher is not yet mounted on screen
  useEffect(() => {
    const handleRequestPreview = (event: Event) => {
      const customEvent = event as CustomEvent<SalaryPrintPreviewOptions>;
      const opts = customEvent.detail ?? {};
      setActivePage("miscellaneous");
      setMiscViewMode("subtab");
      setMiscSubTab("salarySheet");
      window.setTimeout(() => {
        triggerSalarySheetPrintPreview({
          month: opts.month || selectedSalaryMonth,
          companyName: opts.companyName || companyProfile.name,
          paperSize: opts.paperSize || "A4",
          orientation: opts.orientation || "landscape",
          showLegalFooter: opts.showLegalFooter ?? true,
        });
      }, 80);
    };

    window.addEventListener(REQUEST_SALARY_SHEET_PREVIEW_EVENT, handleRequestPreview);
    return () => {
      window.removeEventListener(REQUEST_SALARY_SHEET_PREVIEW_EVENT, handleRequestPreview);
    };
  }, [selectedSalaryMonth, companyProfile.name]);

  const handleUpdateCompanyProfile = (updated: CompanyProfile) => {
    setCompanyProfile(updated);
    setEditingProfile(updated);
    localStorage.setItem("it_company_profile", JSON.stringify(updated));
    setCustomAlert({
      title: "Company Profile Saved",
      message: `Company name successfully updated to "${updated.bengaliName}".`,
      type: "success",
    });
  };
  const [salaryEmployees, setSalaryEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("it_salary_employees");
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [salaryAdvances, setSalaryAdvances] = useState<SalaryAdvance[]>(() => {
    const saved = localStorage.getItem("it_salary_advances");
    return saved ? JSON.parse(saved) : INITIAL_ADVANCES;
  });

  const [salaryEntries, setSalaryEntries] = useState<SalarySheetEntry[]>(() => {
    const saved = localStorage.getItem("it_salary_entries");
    return saved ? JSON.parse(saved) : generateInitialSalarySheet("June 2026");
  });

  const [activePayslipEntry, setActivePayslipEntry] = useState<SalarySheetEntry | null>(null);

  useEffect(() => {
    localStorage.setItem("it_salary_employees", JSON.stringify(salaryEmployees));
  }, [salaryEmployees]);

  useEffect(() => {
    localStorage.setItem("it_salary_advances", JSON.stringify(salaryAdvances));
  }, [salaryAdvances]);

  useEffect(() => {
    localStorage.setItem("it_salary_entries", JSON.stringify(salaryEntries));
  }, [salaryEntries]);

  const [showSalaryEmpModal, setShowSalaryEmpModal] = useState(false);
  const [editingSalaryEmpId, setEditingSalaryEmpId] = useState<string | null>(null);
  const [salaryEmpForm, setSalaryEmpForm] = useState({
    empId: "",
    name: "",
    designation: "",
    department: "",
    phone: "",
    joiningDate: new Date().toISOString().split("T")[0],
    basicSalary: "",
    houseRent: "",
    foodAllowance: "",
    conveyance: "",
    overtimeHourlyRate: "",
    paymentMethod: "Cash" as Employee["paymentMethod"],
    accountDetails: "",
    status: "Active" as Employee["status"],
    notes: "",
  });

  const savedDepartments = useMemo<string[]>(() => {
    try {
      const raw = localStorage.getItem("company_departments");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((d: any) => (typeof d === "string" ? d : d?.name || ""))
        .filter(Boolean);
    } catch {
      return [];
    }
  }, [showSalaryEmpModal]);

  const normalizeSalaryMonthKey = (raw: string): string => {
    const str = (raw || "").trim();
    if (!str) return "";
    if (/^\d{4}-\d{2}/.test(str)) return str.slice(0, 7);
    const months = [
      "january", "february", "march", "april", "may", "june",
      "july", "august", "september", "october", "november", "december",
    ];
    const parts = str.split(/\s+/);
    if (parts.length >= 2) {
      const mIdx = months.indexOf(parts[0].toLowerCase());
      const yr = parts.find((p) => /^\d{4}$/.test(p));
      if (mIdx >= 0 && yr) {
        return `${yr}-${String(mIdx + 1).padStart(2, "0")}`;
      }
    }
    return str.toLowerCase();
  };

  const rebuildEntriesForEmployees = (
    empList: Employee[],
    targetMonth = selectedSalaryMonth,
    advancesList: SalaryAdvance[] = salaryAdvances
  ) => {
    const workingDays = 26;
    const targetKey = normalizeSalaryMonthKey(targetMonth);
    return empList.map((emp) => {
      const existing = salaryEntries.find(
        (e) => e.employeeId === emp.id && normalizeSalaryMonthKey(e.month) === targetKey
      );
      const dutyDays = existing ? existing.dutyDays : 26;
      const absentDays = existing ? existing.absentDays : 0;
      const overtimeHours = existing ? existing.overtimeHours : 0;
      const bonusAmount = existing ? existing.bonusAmount : 0;
      const otherDeductions = existing ? existing.otherDeductions : 0;

      const perDaySalary = Math.round(emp.basicSalary / workingDays);
      const absentDeduction = absentDays * perDaySalary;
      const overtimeAmount = overtimeHours * emp.overtimeHourlyRate;
      const totalAllowance = emp.houseRent + emp.foodAllowance + emp.conveyance;
      const grossPayable = emp.basicSalary + totalAllowance + overtimeAmount + bonusAmount;

      const empAdvances = advancesList.filter(
        (a) =>
          a.employeeId === emp.id &&
          (normalizeSalaryMonthKey(a.deductionMonth) === targetKey ||
            normalizeSalaryMonthKey(a.month) === targetKey)
      );
      const advanceDeduction = empAdvances.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
      const totalDeductions = absentDeduction + advanceDeduction + otherDeductions;
      const netPayable = grossPayable - totalDeductions;

      return {
        id: `sal-${targetMonth.replace(/\s+/g, "-")}-${emp.id}`,
        month: targetMonth,
        employeeId: emp.id,
        empCode: emp.empId,
        employeeName: emp.name,
        designation: emp.designation,
        department: emp.department,
        basicSalary: emp.basicSalary,
        houseRent: emp.houseRent,
        foodAllowance: emp.foodAllowance,
        conveyance: emp.conveyance,
        totalAllowance,
        workingDaysInMonth: workingDays,
        dutyDays,
        absentDays,
        absentDeduction,
        overtimeHours,
        overtimeHourlyRate: emp.overtimeHourlyRate,
        overtimeAmount,
        bonusAmount,
        grossPayable,
        advanceDeduction,
        otherDeductions,
        totalDeductions,
        netPayable,
        paymentStatus: existing ? existing.paymentStatus : ("Unpaid" as const),
        paymentMode: emp.paymentMethod as any,
        voucherNo: `V-${emp.empId}`,
        rowColor: emp.rowColor,
        remarks: `${targetMonth} salary statement`,
      };
    });
  };

  const openAddSalaryEmpModal = () => {
    setEditingSalaryEmpId(null);
    const nextNum = salaryEmployees.length + 1;
    setSalaryEmpForm({
      empId: `EMP-${String(nextNum).padStart(3, "0")}`,
      name: "",
      designation: "",
      department: "",
      phone: "",
      joiningDate: new Date().toISOString().split("T")[0],
      basicSalary: "",
      houseRent: "",
      foodAllowance: "",
      conveyance: "",
      overtimeHourlyRate: "",
      paymentMethod: "Cash",
      accountDetails: "",
      status: "Active",
      notes: "",
    });
    setShowSalaryEmpModal(true);
  };

  const openEditSalaryEmpModal = (emp: Employee) => {
    setEditingSalaryEmpId(emp.id);
    setSalaryEmpForm({
      empId: emp.empId,
      name: emp.name,
      designation: emp.designation,
      department: emp.department,
      phone: emp.phone,
      joiningDate: emp.joiningDate || new Date().toISOString().split("T")[0],
      basicSalary: String(emp.basicSalary || ""),
      houseRent: String(emp.houseRent || ""),
      foodAllowance: String(emp.foodAllowance || ""),
      conveyance: String(emp.conveyance || ""),
      overtimeHourlyRate: String(emp.overtimeHourlyRate || ""),
      paymentMethod: emp.paymentMethod || "Cash",
      accountDetails: emp.accountDetails || "",
      status: emp.status || "Active",
      notes: emp.notes || "",
    });
    setShowSalaryEmpModal(true);
  };

  const handleSaveSalaryEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!salaryEmpForm.name.trim() || !salaryEmpForm.designation.trim()) return;

    const payload: Employee = {
      id: editingSalaryEmpId || `emp-${Date.now()}`,
      empId: salaryEmpForm.empId.trim() || `EMP-${String(salaryEmployees.length + 1).padStart(3, "0")}`,
      name: salaryEmpForm.name.trim(),
      designation: salaryEmpForm.designation.trim(),
      department: salaryEmpForm.department.trim() || "General",
      phone: salaryEmpForm.phone.trim() || "—",
      joiningDate: salaryEmpForm.joiningDate || new Date().toISOString().split("T")[0],
      basicSalary: Math.max(0, Number(salaryEmpForm.basicSalary) || 0),
      houseRent: Math.max(0, Number(salaryEmpForm.houseRent) || 0),
      foodAllowance: Math.max(0, Number(salaryEmpForm.foodAllowance) || 0),
      conveyance: Math.max(0, Number(salaryEmpForm.conveyance) || 0),
      overtimeHourlyRate: Math.max(0, Number(salaryEmpForm.overtimeHourlyRate) || 0),
      paymentMethod: salaryEmpForm.paymentMethod,
      accountDetails: salaryEmpForm.accountDetails.trim(),
      status: salaryEmpForm.status,
      notes: salaryEmpForm.notes.trim(),
    };

    const nextList = editingSalaryEmpId
      ? salaryEmployees.map((emp) => (emp.id === editingSalaryEmpId ? payload : emp))
      : [payload, ...salaryEmployees];

    setSalaryEmployees(nextList);
    setSalaryEntries(rebuildEntriesForEmployees(nextList));
    setShowSalaryEmpModal(false);
    setEditingSalaryEmpId(null);
    setCustomAlert({
      title: editingSalaryEmpId ? "Staff Updated" : "Staff Added",
      message: `"${payload.name}" has been ${editingSalaryEmpId ? "updated" : "added"} and synced with the Salary Sheet.`,
      type: "success",
    });
  };

  const handleDeleteSalaryEmployee = (empId: string) => {
    const nextList = salaryEmployees.filter((e) => e.id !== empId);
    setSalaryEmployees(nextList);
    setSalaryEntries((prev) => prev.filter((entry) => entry.employeeId !== empId));
  };

  // Recalculate salary sheet entries when month or advances change
  const handleRecalculateSheet = (overrideAdvances?: SalaryAdvance[], targetMonth = selectedSalaryMonth) => {
    const recalculated = rebuildEntriesForEmployees(
      salaryEmployees,
      targetMonth,
      overrideAdvances ?? salaryAdvances
    );
    setSalaryEntries(recalculated);
    if (!overrideAdvances) {
      setCustomAlert({
        title: "Salary Sheet Updated",
        message: `Salary and advance calculations refreshed for ${salaryEmployees.length} employee(s) for ${targetMonth}.`,
        type: "success",
      });
    }
  };

  const handleUpdateSalaryEntry = (updatedEntry: SalarySheetEntry) => {
    setSalaryEntries((prev) =>
      prev.map((e) => (e.id === updatedEntry.id ? updatedEntry : e))
    );
  };

  const handleDisburseAllSalaries = () => {
    const updated = salaryEntries.map((e) => ({
      ...e,
      paymentStatus: "Paid" as const,
      paymentDate: new Date().toISOString().slice(0, 10),
    }));
    setSalaryEntries(updated);

    // Also auto-add matching entry to expenses!
    const totalDisbursed = updated.reduce((sum, e) => sum + e.netPayable, 0);
    const newExpense = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      category: "Staff Salary",
      amount: totalDisbursed,
      note: `${companyProfile.name} - ${selectedSalaryMonth} Full Salary Disbursed (${updated.length} staff)`,
    };
    setExpenses((prev) => [newExpense, ...prev]);

    setCustomAlert({
      title: "Salaries Disbursed",
      message: `Total ৳${totalDisbursed.toLocaleString()} for ${selectedSalaryMonth} marked as paid and recorded in the expense ledger.`,
      type: "success",
    });
  };

  // Live weather state for dashboard background
  const [weather, setWeather] = useState<{
    temperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
    isDay: number;
  } | null>(() => {
    const cached = localStorage.getItem("currentWeatherCached");
    return cached ? JSON.parse(cached) : null;
  });

  useEffect(() => {
    const handleWeatherUpdate = (e: any) => {
      if (e.detail) {
        setWeather(e.detail);
      }
    };
    
    const handleStorageUpdate = (e: StorageEvent) => {
      if (e.key === "currentWeatherCached" && e.newValue) {
        setWeather(JSON.parse(e.newValue));
      }
    };

    window.addEventListener("weatherCachedUpdate", handleWeatherUpdate as EventListener);
    window.addEventListener("storage", handleStorageUpdate);
    
    return () => {
      window.removeEventListener("weatherCachedUpdate", handleWeatherUpdate as EventListener);
      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, []);

  useEffect(() => {
    if (customerPayments.length > 0) {
      const customerNames = new Set(customers.map((c: any) => c.name));
      const cleanedPayments = customerPayments.filter((cp: any) => {
        if (!cp.customerName || cp.customerName === "Walk-in Customer") return true;
        return customerNames.has(cp.customerName);
      });
      if (cleanedPayments.length !== customerPayments.length) {
        setCustomerPayments(cleanedPayments);
        localStorage.setItem("customer_payments", JSON.stringify(cleanedPayments));
      }
    }
  }, []);

  useEffect(() => {
    if (!weather) {
      const loc = localStorage.getItem("weatherLocation");
      const locationObj = loc ? JSON.parse(loc) : { lat: 23.8103, lon: 90.4125 };
      
      const fetchInitialWeather = async () => {
        try {
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${locationObj.lat}&longitude=${locationObj.lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m&timezone=auto`
          );
          if (response.ok) {
            const data = await response.json();
            const current = data.current;
            const wInfo = {
              temperature: current.temperature_2m,
              humidity: current.relative_humidity_2m,
              windSpeed: current.wind_speed_10m,
              weatherCode: current.weather_code,
              isDay: current.is_day,
            };
            setWeather(wInfo);
            localStorage.setItem("currentWeatherCached", JSON.stringify(wInfo));
          }
        } catch (e) {
          console.error("Failed to fetch initial weather in HRApp background", e);
        }
      };
      fetchInitialWeather();
    }
  }, [weather]);

  const getDashboardTheme = () => {
    const hour = new Date().getHours();
    
    let timeOfDay: "morning" | "noon" | "afternoon" | "evening" | "night" = "noon";
    let themeName = "Noon";
    
    if (hour >= 5 && hour < 11) {
      timeOfDay = "morning";
      themeName = "Morning";
    } else if (hour >= 11 && hour < 15) {
      timeOfDay = "noon";
      themeName = "Noon";
    } else if (hour >= 15 && hour < 18) {
      timeOfDay = "afternoon";
      themeName = "Afternoon";
    } else if (hour >= 18 && hour < 20) {
      timeOfDay = "evening";
      themeName = "Evening";
    } else {
      timeOfDay = "night";
      themeName = "Night";
    }

    const code = weather?.weatherCode ?? 0;
    const isThunderstorm = [95, 96, 99].includes(code);
    const isSnow = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);
    const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code);
    const isCloudy = [3, 45, 48].includes(code);

    let weatherEffects: ("rain" | "snow" | "thunderstorm" | "clouds" | "stars" | "none") = "none";

    if (isThunderstorm) {
      weatherEffects = "thunderstorm";
    } else if (isSnow) {
      weatherEffects = "snow";
    } else if (isRain) {
      weatherEffects = "rain";
    } else if (isCloudy) {
      weatherEffects = "clouds";
    } else if (timeOfDay === "night" || timeOfDay === "evening") {
      weatherEffects = "stars";
    }

    let overlayColor = "";
    switch (timeOfDay) {
      case "morning":
        overlayColor = "from-amber-500/25 via-sky-300/5 to-[#020617]/95";
        break;
      case "noon":
        overlayColor = "from-sky-500/15 via-sky-100/2 to-[#020617]/95";
        break;
      case "afternoon":
        overlayColor = "from-orange-500/15 via-rose-500/5 to-[#020617]/95";
        break;
      case "evening":
        overlayColor = "from-indigo-950/40 via-pink-600/5 to-[#020617]/98";
        break;
      case "night":
      default:
        overlayColor = "from-[#030712]/5 via-[#0f172a]/10 to-[#020617]/98";
        break;
    }

    if (isRain || isThunderstorm) {
      overlayColor = "from-slate-900/50 via-slate-950/30 to-black/95";
    } else if (isSnow) {
      overlayColor = "from-blue-900/30 via-slate-950/20 to-[#020617]/95";
    } else if (isCloudy) {
      overlayColor = "from-slate-800/30 via-slate-950/15 to-[#020617]/95";
    }

    let imageFilter = "none";
    if (isThunderstorm) {
      imageFilter = "brightness(0.5) saturate(0.35) contrast(1.3) hue-rotate(30deg) grayscale(0.2)";
    } else if (isRain) {
      imageFilter = "brightness(0.6) saturate(0.45) contrast(0.95) hue-rotate(50deg) grayscale(0.3)";
    } else if (isSnow) {
      imageFilter = "brightness(1.1) saturate(0.6) contrast(1.05) sepia(0.1) hue-rotate(180deg)";
    } else if (isCloudy) {
      imageFilter = "brightness(0.7) saturate(0.4) contrast(0.9)";
    } else {
      switch (timeOfDay) {
        case "morning":
          imageFilter = "brightness(1.05) saturate(1.25) sepia(0.15) hue-rotate(10deg)";
          break;
        case "noon":
          imageFilter = "brightness(1.2) saturate(1.15) contrast(1.05) hue-rotate(-5deg)";
          break;
        case "afternoon":
          imageFilter = "brightness(0.9) saturate(1.35) sepia(0.25) hue-rotate(-20deg)";
          break;
        case "evening":
          imageFilter = "brightness(0.75) saturate(1.45) contrast(1.15) hue-rotate(-45deg)";
          break;
        case "night":
        default:
          imageFilter = "brightness(0.6) saturate(0.8) contrast(1.1) hue-rotate(15deg)";
          break;
      }
    }

    return {
      timeOfDay,
      themeName,
      overlayColor,
      weatherEffects,
      imageFilter,
    };
  };

  const dashboardTheme = getDashboardTheme();

  const [webSearchQuery, setWebSearchQuery] = useState("");
  const [showAddShortcutModal, setShowAddShortcutModal] = useState(false);
  const [newShortcutName, setNewShortcutName] = useState("");
  const [newShortcutUrl, setNewShortcutUrl] = useState("");
  const [dashboardShortcuts, setDashboardShortcuts] = useState<{name: string; url: string; logo?: string; color?: string}[]>(() => {
    const saved = localStorage.getItem("dashboard_shortcuts");
    if (saved) return JSON.parse(saved);
    return [
      { name: "Facebook", url: "https://facebook.com", color: "bg-[#1877f2]/90 hover:bg-[#1877f2]", logo: "F" },
      { name: "Google", url: "https://google.com", color: "bg-white/90 text-slate-800 border border-slate-250/20 hover:bg-white", logo: "G" },
      { name: "YouTube", url: "https://youtube.com", color: "bg-[#ff0000]/90 hover:bg-[#ff0000]", logo: "Y" },
      { name: "ChatGPT", url: "https://chatgpt.com", color: "bg-[#10a37f]/90 hover:bg-[#10a37f]", logo: "C" },
    ];
  });

  const handleAddShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortcutName || !newShortcutUrl) return;
    let url = newShortcutUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      url = "https://" + url;
    }
    const newShortcut = {
      name: newShortcutName,
      url,
      color: "bg-slate-800/80 hover:bg-slate-700/90 text-white border border-white/10",
      logo: newShortcutName.charAt(0).toUpperCase()
    };
    const updated = [...dashboardShortcuts, newShortcut];
    setDashboardShortcuts(updated);
    localStorage.setItem("dashboard_shortcuts", JSON.stringify(updated));
    setNewShortcutName("");
    setNewShortcutUrl("");
    setShowAddShortcutModal(false);
  };

  const handleDeleteShortcut = (nameToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = dashboardShortcuts.filter(s => s.name !== nameToDelete);
    setDashboardShortcuts(updated);
    localStorage.setItem("dashboard_shortcuts", JSON.stringify(updated));
  };

  // Products
  const [products, setProducts] = useState<any[]>(() =>
    JSON.parse(localStorage.getItem("products") || "[]"),
  );
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("product_categories");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [];
  });
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("All");
  const [posSelectedCategory, setPosSelectedCategory] = useState<string>("All");
  const [showCategoryManagerModal, setShowCategoryManagerModal] = useState<boolean>(false);
  const [editingCategoryIndex, setEditingCategoryIndex] = useState<number | null>(null);
  const [categoryRenameInput, setCategoryRenameInput] = useState<string>("");
  const [newCategoryInput, setNewCategoryInput] = useState<string>("");

  const handleAddCategory = (catName: string) => {
    const trimmed = catName.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCustomAlert({
        title: "Category Exists",
        message: `Category "${trimmed}" already exists.`,
        type: "warning",
      });
      return;
    }
    const updated = [...categories, trimmed];
    setCategories(updated);
    localStorage.setItem("product_categories", JSON.stringify(updated));
    setNewCategoryInput("");
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || oldName === trimmed) {
      setEditingCategoryIndex(null);
      return;
    }
    const updatedCategories = categories.map((c) => (c === oldName ? trimmed : c));
    setCategories(updatedCategories);
    localStorage.setItem("product_categories", JSON.stringify(updatedCategories));
    setEditingCategoryIndex(null);
  };

  const handleDeleteCategory = (catName: string) => {
    if (categories.length <= 1) return;
    const updatedCategories = categories.filter((c) => c !== catName);
    setCategories(updatedCategories);
    localStorage.setItem("product_categories", JSON.stringify(updatedCategories));
  };

  const categoryCounts = useMemo(() => {
    const counts: { [key: string]: number } = { All: products.length };
    categories.forEach((cat) => {
      counts[cat] = 0;
    });
    products.forEach((p) => {
      const cat = p.category || "General";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [products, categories]);

  const [isMultipleSN, setIsMultipleSN] = useState(false);
  const [multipleSNText, setMultipleSNText] = useState("");
  const [editSNText, setEditSNText] = useState("");
  const [isEditingMultipleSN, setIsEditingMultipleSN] = useState(false);

  const [mainName, setMainName] = useState("");
  const [mainBrand, setMainBrand] = useState("");
  const [mainWarranty, setMainWarranty] = useState("");
  const [mainPrice, setMainPrice] = useState<number | "">("");

  const [multipleSNItems, setMultipleSNItems] = useState<any[]>([]);
  const [editMultipleSNItems, setEditMultipleSNItems] = useState<any[]>([]);

  const [deleteConfirm, setDeleteConfirm] = useState<{
    ids: (number | string)[];
    label: string;
  } | null>(null);

  const [customConfirm, setCustomConfirm] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
    isDanger?: boolean;
    confirmText?: string;
    cancelText?: string;
  } | null>(null);

  const [customAlert, setCustomAlert] = useState<{
    title: string;
    message: string;
    type?: "success" | "warning" | "error" | "info";
  } | null>(null);

  const [customPrompt, setCustomPrompt] = useState<{
    title: string;
    message: string;
    placeholder?: string;
    defaultValue?: string;
    onConfirm: (val: string) => void;
  } | null>(null);

  const [customPromptValue, setCustomPromptValue] = useState("");

  const [cart, setCart] = useState<any[]>([]);
  const [salesHistory, setSalesHistory] = useState<any[]>(() =>
    JSON.parse(localStorage.getItem("sales_history") || "[]"),
  );
  const [selectedCustomer, setSelectedCustomer] = useState("Walk-in Customer");

  const [customerPayments, setCustomerPayments] = useState<any[]>(() => {
    const saved = localStorage.getItem("customer_payments");
    return saved ? JSON.parse(saved) : [];
  });

  const [supplierPurchases, setSupplierPurchases] = useState<any[]>(() => {
    const saved = localStorage.getItem("supplier_purchases");
    return saved ? JSON.parse(saved) : [];
  });

  const [supplierPayments, setSupplierPayments] = useState<any[]>(() => {
    const saved = localStorage.getItem("supplier_payments");
    return saved ? JSON.parse(saved) : [];
  });

  const DEFAULT_ADMIN_ACCOUNT = useMemo(() => ({
    id: "admin-owner",
    name: "Admin / Proprietor",
    phone: "01711234567",
    username: "admin",
    pin: "12345",
    role: "Admin",
    salary: 0,
    permissions: ["salarySheet", "advanceEntries", "matchingPrintSheet", "dashboard", "sales", "salesHistory", "product", "customer", "supplier", "expense", "staff", "report", "settings"],
    status: "active",
    isOwner: true,
  }), []);

  const [currentAccount, setCurrentAccount] = useState<any>(() => {
    const saved = localStorage.getItem("active_user_account");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_ADMIN_ACCOUNT;
  });

  const [isStaffLoginOpen, setIsStaffLoginOpen] = useState(false);
  const [selectedStaffForLogin, setSelectedStaffForLogin] = useState<any | null>(null);
  const [enteredPin, setEnteredPin] = useState("");
  const [loginError, setLoginError] = useState("");

  const [newStaffRole, setNewStaffRole] = useState("Sales Executive");
  const [newStaffPermissions, setNewStaffPermissions] = useState<string[]>(["salarySheet", "advanceEntries", "sales", "salesHistory", "customer"]);

  const [editingStaffRole, setEditingStaffRole] = useState("Sales Executive");
  const [editingStaffPermissions, setEditingStaffPermissions] = useState<string[]>(["salarySheet", "advanceEntries", "sales", "salesHistory", "customer"]);
  const [editingStaffStatus, setEditingStaffStatus] = useState("active");

  const [staffs, setStaffs] = useState<any[]>(() => {
    const saved = localStorage.getItem("staffs");
    return saved ? JSON.parse(saved) : [];
  });
  const [staffSearch, setStaffSearch] = useState("");
  const [staffSort, setStaffSort] = useState("newest");
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [deleteStaffConfirm, setDeleteStaffConfirm] = useState<any | null>(null);

  const [expenses, setExpenses] = useState<any[]>(() => {
    const saved = localStorage.getItem("expenses");
    return saved ? JSON.parse(saved) : [];
  });
  const [expenseCategories, setExpenseCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("expense_categories");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return [
      "Staff Salary",
      "Raw Materials",
      "Transport & Delivery",
      "Electricity & Utility",
      "Office Rent",
      "Office Stationery",
      "Maintenance & Servicing",
      "Refreshments & Snacks",
      "Other Expenses",
    ];
  });
  useEffect(() => {
    try {
      localStorage.setItem("expense_categories", JSON.stringify(expenseCategories));
    } catch {}
  }, [expenseCategories]);
  const [expenseFormCategory, setExpenseFormCategory] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");

  const [bankAccounts, setBankAccounts] = useState<any[]>(() => {
    const saved = localStorage.getItem("bank_accounts");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [
      { id: "cash", name: "Cash on Hand", accountNumber: "Physical Drawer", balance: 0 },
      { id: "bkash", name: "bKash Merchant", accountNumber: "", balance: 0 },
      { id: "citybank", name: "City Bank Ltd", accountNumber: "", balance: 0 },
      { id: "dbbl", name: "Dutch-Bangla Bank", accountNumber: "", balance: 0 },
    ];
  });

  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState("");
  const [newBankNumber, setNewBankNumber] = useState("");
  const [newBankBalance, setNewBankBalance] = useState("");
  const [adjustingBank, setAdjustingBank] = useState<any | null>(null);
  const [adjustBalanceValue, setAdjustBalanceValue] = useState("");

  useEffect(() => {
    localStorage.setItem("bank_accounts", JSON.stringify(bankAccounts));
  }, [bankAccounts]);

  const [backupFrequency, setBackupFrequency] = useState<string>("daily");
  const [lastBackupTime, setLastBackupTime] = useState<number>(0);
  const [autoDownloadBackup, setAutoDownloadBackup] = useState<boolean>(true);
  const [saveToLocalStorage, setSaveToLocalStorage] = useState<boolean>(true);
  const [backupHistory, setBackupHistory] = useState<any[]>([]);

  const [customerSearch, setCustomerSearch] = useState("");
  const [customerSort, setCustomerSort] = useState("newest");
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [selectedCustomerDetails, setSelectedCustomerDetails] = useState<any | null>(null);
  const [deleteCustomerConfirm, setDeleteCustomerConfirm] = useState<any | null>(null);
  const [collectingPaymentFor, setCollectingPaymentFor] = useState<any | null>(null);
  const [editingSale, setEditingSale] = useState<any | null>(null);
  const [lastSaleForPrint, setLastSaleForPrint] = useState<any | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [lastPaymentForPrint, setLastPaymentForPrint] = useState<any | null>(null);
  const [showPaymentPrintModal, setShowPaymentPrintModal] = useState(false);
  const [supplierSubTab, setSupplierSubTab] = useState<"list" | "purchases" | "payments" | "dues">("list");
  const [showAddPurchaseModal, setShowAddPurchaseModal] = useState(false);
  const [showSupplierPaymentModal, setShowSupplierPaymentModal] = useState(false);
  const [selectedSupplierForPayment, setSelectedSupplierForPayment] = useState<any | null>(null);
  const [supplierSearchText, setSupplierSearchText] = useState("");
  const [invoiceBackgroundImage, setInvoiceBackgroundImage] = useState<string | null>(null);
  const [activeSettingsTab, setActiveSettingsTab] = useState("dashboard");
  const [activeDeleteCategory, setActiveDeleteCategory] = useState("product");
  const [activeEditCategory, setActiveEditCategory] = useState("product");
  const [editSearchText, setEditSearchText] = useState("");
  const [editingSupplier, setEditingSupplier] = useState<any | null>(null);
  const [selectedQrProvider, setSelectedQrProvider] = useState<string>("bKash");
  const [showCounterQrModal, setShowCounterQrModal] = useState(false);
  const [showBarcodeScannerModal, setShowBarcodeScannerModal] = useState(false);

  const handleProductScannedFromCamera = (product: any, scannedCode: string) => {
    if (!product) return;
    const unitPrice = product.price;
    const newItem = {
      ...product,
      price: unitPrice,
      buyPrice: product.price,
      saleQty: 1,
      saleDiscount: 0,
      sn: product.barcode || scannedCode,
      warranty: product.warranty || "No Warranty",
      totalPrice: unitPrice * 1,
    };
    setCart((prev) => [...prev, newItem]);
  };

  const [copiedPayload, setCopiedPayload] = useState(false);
  const [salesHistorySearch, setSalesHistorySearch] = useState("");
  const [salesHistorySubTab, setSalesHistorySubTab] = useState<"all" | "qr">("all");
  const [qrProviderFilter, setQrProviderFilter] = useState<string>("ALL");
  const [scannedQrInvoices, setScannedQrInvoices] = useState<Record<string, any>>({});

  const [appSettings, setAppSettings] = useState({
    dashboard: { monthlyTarget: 250000, lowStockThreshold: 10, enableWeatherEffects: true },
    product: { defaultVat: 0, prefix: "ITA-", autoCode: true },
    sales: { defaultPayment: "Cash", invoiceFooter: "HR Technology - Quality Guaranteed", maxDiscount: 15 },
    salesHistory: { rowsPerPage: 10, showCancelled: true, defaultSort: "newest" },
    suppliers: { autoApprovePO: false, gracePeriodDays: 30, minOrderValue: 5000 },
    customers: { enableLoyalty: true, pointsRatio: 1, pointValue: 1 },
    staff: { standardDailyHours: 8, enableCommissions: false, commissionRate: 2.5 },
    expense: { monthlyBudget: 85000, defaultAccount: "Cash on Hand", remarksThreshold: 1000 },
    report: { defaultInterval: "Monthly" },
    qrPayment: {
      enableQrPayment: true,
      merchantName: "HR Technology",
      merchantNumber: "01711234567",
      defaultProvider: "bKash",
      bankName: "City Bank Ltd",
      accountNumber: "21094857201",
      branch: "Main Branch",
      upiId: "hrtechnology@bank",
      showOnPrintInvoice: true,
    },
    printOptions: {
      showLogo: true,
      showTaxId: true,
      taxIdNumber: "BIN-HRT",
      showThankYouNote: true,
      thankYouNoteText: "Thank you for choosing HR Technology!",
      showPaymentQr: true,
      showTerms: true,
      termsText: "Warranty applicable on aluminium hardware and profile anodizing. Glass breakage is not covered under warranty.",
      showSignatures: true,
      showCustomerDetails: true,
    },
  });

  const updateAppSettings = (category: string, key: string, value: any) => {
    setAppSettings((prev: any) => ({
      ...prev,
      [category]: { ...prev[category], [key]: value },
    }));
  };

  const [showConfigs, setShowConfigs] = useState(false);
  const [printConfig, setPrintConfig] = useState({
    topOffset: 48,
    slWidth: 6.5,
    descWidth: 49.5,
    qtyWidth: 14,
    priceWidth: 15,
    totalWidth: 15,
    rowHeight: 8.5,
    fontSize: 13,
  });

  const [reportStartDate, setReportStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  });
  const [reportEndDate, setReportEndDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );

  const [selectedSaleProduct, setSelectedSaleProduct] = useState("");
  const [saleSearch, setSaleSearch] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [saleDiscount, setSaleDiscount] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number | "">("");
  const [itemSN, setItemSN] = useState("");
  const [itemWarranty, setItemWarranty] = useState("");
  const [collectionAmount, setCollectionAmount] = useState<number>(0);
  const [saleDepositAccountId, setSaleDepositAccountId] = useState("cash");
  const [invoiceCustomerName, setInvoiceCustomerName] = useState("");
  const [invoiceCustomerPhone, setInvoiceCustomerPhone] = useState("");
  const [invoiceCustomerAddress, setInvoiceCustomerAddress] = useState("");

  const currentCustomerBalance = useMemo(() => {
    if (selectedCustomer === "Walk-in Customer") return 0;
    const c = customers.find((c) => c.name === selectedCustomer);
    return c?.balance || 0;
  }, [selectedCustomer, customers]);

  const [invoiceNumber, setInvoiceNumber] = useState(() => {
    return `INV-${Date.now().toString().slice(-6)}`;
  });

  useEffect(() => {
    const updateDateTime = () => {
      setDateTime(getTriCalendarDateTime(new Date()));
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const currentMonthStr = useMemo(() => todayStr.substring(0, 7), [todayStr]);

  const todayExpensesTotal = useMemo(() => {
    return expenses
      .filter((e) => e.date === todayStr)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, todayStr]);

  const thisMonthExpensesTotal = useMemo(() => {
    return expenses
      .filter((e) => e.date && e.date.startsWith(currentMonthStr))
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, currentMonthStr]);

  const totalExpensesSum = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const todaySalesTotal = useMemo(() => {
    return salesHistory
      .filter((s) => s.date && s.date.substring(0, 10) === todayStr)
      .reduce((sum, s) => sum + (s.netTotal || 0), 0);
  }, [salesHistory, todayStr]);

  const thisMonthSalesTotal = useMemo(() => {
    return salesHistory
      .filter((s) => s.date && s.date.startsWith(currentMonthStr))
      .reduce((sum, s) => sum + (s.netTotal || 0), 0);
  }, [salesHistory, currentMonthStr]);

  const todayCollectionsTotal = useMemo(() => {
    return customerPayments
      .filter((cp) => cp.date && cp.date.substring(0, 10) === todayStr)
      .reduce((sum, cp) => sum + (cp.amount || 0), 0);
  }, [customerPayments, todayStr]);

  const thisMonthCollectionsTotal = useMemo(() => {
    return customerPayments
      .filter((cp) => cp.date && cp.date.startsWith(currentMonthStr))
      .reduce((sum, cp) => sum + (cp.amount || 0), 0);
  }, [customerPayments, currentMonthStr]);

  const [expenseChartShape, setExpenseChartShape] = useState<"donut" | "pie">("donut");
  const [hoveredExpenseCategory, setHoveredExpenseCategory] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const chartData = useMemo(() => {
    const data: { dateStr: string; name: string; Sales: number; Expenses: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

      const daySales = salesHistory
        .filter((s) => s.date && String(s.date).substring(0, 10) === dateStr)
        .reduce((sum, s) => sum + Number(s.netTotal ?? s.total ?? 0), 0);

      const dayExpenses = expenses
        .filter((e) => e.date && String(e.date).substring(0, 10) === dateStr)
        .reduce((sum, e) => sum + Number(e.amount ?? 0), 0);

      data.push({
        dateStr,
        name: dayName,
        Sales: daySales,
        Expenses: dayExpenses,
      });
    }
    return data;
  }, [salesHistory, expenses]);

  const hasNonZeroChartData = useMemo(
    () => chartData.some((d) => d.Sales > 0 || d.Expenses > 0),
    [chartData]
  );

  const currentMonthExpenseSummary = useMemo(() => {
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const monthLabel = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const palette = [
      { hex: "#f43f5e", dotClass: "bg-rose-500" },
      { hex: "#38bdf8", dotClass: "bg-sky-400" },
      { hex: "#f59e0b", dotClass: "bg-amber-500" },
      { hex: "#10b981", dotClass: "bg-emerald-500" },
      { hex: "#a855f7", dotClass: "bg-purple-500" },
      { hex: "#fb923c", dotClass: "bg-orange-400" },
      { hex: "#14b8a6", dotClass: "bg-teal-500" },
    ];

    const monthItems = expenses.filter(
      (e) => e.date && String(e.date).startsWith(monthPrefix) && Number(e.amount) > 0
    );
    const totalSpent = monthItems.reduce((sum, e) => sum + Number(e.amount || 0), 0);

    const byCategory: Record<string, number> = {};
    monthItems.forEach((e) => {
      const cat = e.category || "General Expense";
      byCategory[cat] = (byCategory[cat] || 0) + Number(e.amount || 0);
    });

    const categories = Object.entries(byCategory)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => ({
        name,
        value,
        percent: totalSpent > 0 ? (value / totalSpent) * 100 : 0,
        color: palette[idx % palette.length].hex,
        dotClass: palette[idx % palette.length].dotClass,
      }));

    return {
      monthLabel,
      totalSpent,
      categories,
      activeCount: categories.length,
      topCategory: categories[0]?.name || "None",
    };
  }, [expenses]);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <div
        className={cn(
          "bg-slate-900 text-slate-300 flex flex-col z-10 shrink-0 border-r border-slate-800 shadow-2xl h-full font-sans select-none transition-all duration-200",
          isLeftSidebarCollapsed ? "w-14" : "w-64"
        )}
      >
        {/* Unified Enterprise Header - ONLY ONE SINGLE NAME */}
        <div
          className={cn(
            "border-b border-slate-800 bg-slate-950/80",
            isLeftSidebarCollapsed ? "p-2 flex flex-col items-center gap-2" : "p-4"
          )}
        >
          <div className={cn("flex items-center", isLeftSidebarCollapsed ? "justify-center" : "gap-2.5")}>
            <div
              className={cn(
                "rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-blue-600 flex items-center justify-center text-white font-black shadow-lg shadow-amber-500/20 shrink-0",
                isLeftSidebarCollapsed ? "w-9 h-9" : "w-10 h-10"
              )}
              title={`${companyProfile.name} — ${companyProfile.bengaliName}`}
            >
              <Building size={isLeftSidebarCollapsed ? 18 : 22} className="text-white" />
            </div>
            {!isLeftSidebarCollapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black tracking-wide text-white uppercase leading-none font-sans truncate" title={companyProfile.name}>
                    {companyProfile.name}
                  </div>
                  <div className="text-[10px] font-bold text-amber-400 tracking-wider mt-1 truncate" title={companyProfile.bengaliName}>
                    {companyProfile.bengaliName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleLeftSidebar}
                  className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/70 cursor-pointer shrink-0 transition-colors"
                  title="বাম বার ছোট করুন (Collapse sidebar)"
                >
                  <ChevronsLeft size={14} />
                </button>
              </>
            )}
          </div>
          {isLeftSidebarCollapsed ? (
            <button
              type="button"
              onClick={toggleLeftSidebar}
              className="w-9 h-7 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-white border border-slate-700 cursor-pointer transition-colors"
              title="বাম বার বড় করুন (Expand sidebar)"
            >
              <ChevronsRight size={14} />
            </button>
          ) : (
            <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center justify-between">
              <span className="text-emerald-400 font-semibold">
                Unified Business Suite
              </span>
              <button
                onClick={() => {
                  setActivePage("setup");
                  setSetupViewMode("subtab");
                  setSetupSubTab("companyProfile");
                }}
                className="text-amber-400 hover:text-white underline cursor-pointer text-[10px]"
                title="Edit company name and profile"
              >
                Edit Name
              </button>
            </div>
          )}
        </div>

        {/* Core Enterprise Modules Navigation */}
        <div
          className={cn(
            "flex-1 overflow-y-auto py-3 custom-scrollbar text-xs",
            isLeftSidebarCollapsed
              ? "px-1.5 space-y-2 [&_button]:justify-center [&_button]:px-0 [&_button_span.truncate]:hidden"
              : "px-3 space-y-3.5"
          )}
        >

          {/* Dashboard */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <button
                onClick={() => setActivePage("dashboard")}
                className="w-full text-[9px] font-bold text-indigo-400 tracking-widest uppercase px-2 mb-1 flex items-center justify-between hover:text-indigo-300 transition-colors cursor-pointer text-left"
              >
                <span>Dashboard</span>
              </button>
            )}
            <button
              onClick={() => setActivePage("dashboard")}
              title="Overview"
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                activePage === "dashboard"
                  ? "bg-indigo-600 text-white font-black shadow-md shadow-indigo-600/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              )}
            >
              <Home size={14} className={activePage === "dashboard" ? "text-white" : "text-indigo-400"} />
              <span className="truncate">Overview</span>
            </button>
          </div>

          {/* Sales */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <button
                onClick={() => {
                  setActivePage("sales");
                  setSalesOption("newInvoice");
                  setSalesSubTab("invoices");
                  setIsAutoSellInvoiceOpen(false);
                }}
                className="w-full text-[9px] font-bold text-teal-400 tracking-widest uppercase px-2 mb-1 flex items-center justify-between hover:text-teal-300 transition-colors cursor-pointer text-left"
              >
                <span>Sales</span>
              </button>
            )}
            {SALES_OPTIONS.map((item) => {
              const isActive =
                (activePage === "sales" || activePage === "salesHistory" || activePage === "customer") &&
                salesOption === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  title={item.title}
                  onClick={() => {
                    setActivePage("sales");
                    setSalesOption(item.key);
                    setIsAutoSellInvoiceOpen(false);
                    if (item.key === "newInvoice") {
                      setSalesSubTab("invoices");
                    } else if (item.key === "invoiceList") {
                      setSalesSubTab("salesRegister");
                      setInvoiceListTrigger((prev) => prev + 1);
                    } else if (item.key === "customerDetails") {
                      setSalesSubTab("customerDue");
                    }
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-teal-600 text-white font-black shadow-md shadow-teal-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-teal-400"} />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Return */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <button
                onClick={() => {
                  setActivePage("returns");
                  setReturnOption("newProductReturn");
                }}
                className="w-full text-[9px] font-bold text-rose-400 tracking-widest uppercase px-2 mb-1 flex items-center justify-between hover:text-rose-300 transition-colors cursor-pointer text-left"
              >
                <span>Customer Return</span>
              </button>
            )}
            {RETURN_OPTIONS.map((item) => {
              const isActive = activePage === "returns" && returnOption === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  title={item.title}
                  onClick={() => {
                    setActivePage("returns");
                    setReturnOption(item.key);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-rose-600 text-white font-black shadow-md shadow-rose-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-rose-400"} />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Purchase */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <button
                onClick={() => {
                  setActivePage("purchases");
                  setPurchaseViewMode("option");
                  setPurchaseOption("newPurchaseMemo");
                }}
                className="w-full text-[9px] font-bold text-emerald-400 tracking-widest uppercase px-2 mb-1 flex items-center justify-between hover:text-emerald-300 transition-colors cursor-pointer text-left"
              >
                <span>Purchase</span>
              </button>
            )}
            {PURCHASE_OPTIONS.map((item) => {
              const isActive =
                (activePage === "purchases" || activePage === "supplier") &&
                purchaseViewMode === "option" &&
                purchaseOption === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  title={item.title}
                  onClick={() => {
                    setActivePage("purchases");
                    setPurchaseViewMode("option");
                    setPurchaseOption(item.key);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-emerald-600 text-white font-black shadow-md shadow-emerald-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-emerald-400"} />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* 1. Purchase & Sales Entry */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <div className="w-full text-[9px] font-bold text-rose-400 tracking-wider px-2 mb-1 flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                <span className="truncate">Purchase &amp; Sales Entry</span>
              </div>
            )}
            {[
              { view: "purchaseEntry" as TerizActiveView, label: "Purchase Entry", icon: ShoppingCart },
              { view: "salesEntry" as TerizActiveView, label: "Sales Entry", icon: TrendingUp },
            ].map((item) => {
              const isActive = activePage === "terizApp" && terizSubView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  title={item.label}
                  onClick={() => openTerizView(item.view)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-[#D9534F] text-white font-black shadow-md shadow-rose-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-rose-400"} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 2. Voucher Entry */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <div className="w-full text-[9px] font-bold text-sky-400 tracking-wider px-2 mb-1 flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                <span className="truncate">Voucher Entry</span>
              </div>
            )}
            {[
              { view: "depositEntry" as TerizActiveView, label: "Deposit Entry", icon: ArrowDownLeft },
              { view: "expenseEntry" as TerizActiveView, label: "Expense Entry", icon: ArrowUpRight },
            ].map((item) => {
              const isActive = activePage === "terizApp" && terizSubView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  title={item.label}
                  onClick={() => openTerizView(item.view)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-[#1F618D] text-white font-black shadow-md shadow-sky-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-sky-400"} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 3. Inventory Reports */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <div className="w-full text-[9px] font-bold text-emerald-400 tracking-wider px-2 mb-1 flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="truncate">Inventory Reports</span>
              </div>
            )}
            {[
              { view: "stockReport" as TerizActiveView, label: "Stock Ledger", icon: Package },
              { view: "salesReport" as TerizActiveView, label: "Purchase & Sales Register", icon: History },
            ].map((item) => {
              const isActive = activePage === "terizApp" && terizSubView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  title={item.label}
                  onClick={() => openTerizView(item.view)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-[#2E7D32] text-white font-black shadow-md shadow-emerald-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-emerald-400"} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 4. Accounts Reports */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <div className="w-full text-[9px] font-bold text-purple-400 tracking-wider px-2 mb-1 flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                <span className="truncate">Accounts Reports</span>
              </div>
            )}
            {[
              { view: "cashBook" as TerizActiveView, label: "Cash Book", icon: BookOpen },
              { view: "journalBook" as TerizActiveView, label: "Journal Book", icon: FileText },
              { view: "ledgerBook" as TerizActiveView, label: "Ledger Book", icon: Layers },
              { view: "registerDialog" as TerizActiveView, label: "Register Filter", icon: Sliders },
            ].map((item) => {
              const isActive = activePage === "terizApp" && terizSubView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  title={item.label}
                  onClick={() => openTerizView(item.view)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                    isActive
                      ? "bg-[#6C3483] text-white font-black shadow-md shadow-purple-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-white" : "text-purple-400"} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Miscellaneous */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <button
                onClick={() => {
                  setActivePage("miscellaneous");
                  setMiscViewMode("option");
                  setMiscOption("addExpense");
                }}
                className="w-full text-[9px] font-bold text-amber-300 tracking-widest uppercase px-2 mb-1 flex items-center justify-between hover:text-amber-200 transition-colors cursor-pointer text-left"
              >
                <span>Miscellaneous</span>
              </button>
            )}
            {MISC_OPTIONS.map((item) => {
              const isActive =
                activePage === "miscellaneous" &&
                miscViewMode === "option" &&
                miscOption === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  title={item.title}
                  onClick={() => {
                    setActivePage("miscellaneous");
                    setMiscViewMode("option");
                    setMiscOption(item.key);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-medium cursor-pointer text-[11px]",
                    isActive
                      ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-slate-950" : "text-amber-400"} />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
            {/* Quick link to Salary Sheet */}
            <button
              title="Monthly Salary"
              onClick={() => {
                setActivePage("miscellaneous");
                setMiscViewMode("subtab");
                setMiscSubTab("salarySheet");
              }}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                activePage === "salarySheet" ||
                  (activePage === "miscellaneous" &&
                    miscViewMode === "subtab" &&
                    (miscSubTab === "salarySheet" || miscSubTab === "matchingPrintSheet"))
                  ? "bg-amber-600 text-white font-black shadow-md shadow-amber-600/30"
                  : "text-amber-300 hover:text-white hover:bg-slate-800/60"
              )}
            >
              <FileSpreadsheet size={14} />
              <span className="truncate">Monthly Salary</span>
            </button>
            {/* Quick trigger for Current Month Salary Sheet Print Preview */}
            <button
              onClick={() => {
                triggerSalarySheetPrintPreview({
                  month: selectedSalaryMonth,
                  companyName: companyProfile.name,
                  paperSize: "A4",
                  orientation: "landscape",
                  showLegalFooter: true,
                });
              }}
              className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px] text-indigo-300 hover:text-white hover:bg-indigo-600/30"
              title="Salary sheet print preview for current month"
            >
              <Printer size={14} className="text-indigo-400" />
              <span className="truncate">Salary Print Preview</span>
            </button>
          </div>

          {/* Setup */}
          <div className="space-y-1">
            {!isLeftSidebarCollapsed && (
              <button
                onClick={() => {
                  setActivePage("setup");
                  setSetupViewMode("option");
                  setSetupOption("newProducts");
                }}
                className="w-full text-[9px] font-bold text-amber-400 tracking-widest uppercase px-2 mb-1 flex items-center justify-between hover:text-amber-300 transition-colors cursor-pointer text-left"
              >
                <span>Setup</span>
              </button>
            )}
            {SETUP_OPTIONS.map((item) => {
              const isActive =
                (activePage === "setup" || activePage === "settings") &&
                setupViewMode === "option" &&
                setupOption === item.key;
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  title={item.title}
                  onClick={() => {
                    setActivePage("setup");
                    setSetupViewMode("option");
                    setSetupOption(item.key);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-medium cursor-pointer text-[11px]",
                    isActive
                      ? "bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  )}
                >
                  <Icon size={14} className={isActive ? "text-slate-950" : "text-amber-400"} />
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
            <button
              title="Company Profile"
              onClick={() => {
                setActivePage("setup");
                setSetupViewMode("subtab");
                setSetupSubTab("companyProfile");
              }}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all font-semibold cursor-pointer text-[11px]",
                (activePage === "setup" || activePage === "settings") &&
                  setupViewMode === "subtab" &&
                  setupSubTab === "companyProfile"
                  ? "bg-violet-600 text-white font-bold shadow-md shadow-violet-600/30"
                  : "text-violet-300 hover:text-white hover:bg-slate-800/60"
              )}
            >
              <Building size={14} />
              <span className="truncate">Company Profile</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div
          className={cn(
            "border-t border-slate-800 bg-slate-950/60 text-[11px] text-slate-400 flex items-center",
            isLeftSidebarCollapsed ? "p-2 justify-center" : "p-3 justify-between"
          )}
        >
          {!isLeftSidebarCollapsed && (
            <div className="truncate">
              <span className="text-white font-bold block truncate">{companyProfile.bengaliName}</span>
              <span className="text-[9px] text-emerald-400 font-mono">{salaryEmployees.length} Staff • Synced</span>
            </div>
          )}
          <button
            onClick={() => setShowWeatherModal(true)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-amber-400 cursor-pointer"
            title="Open Weather Radar"
          >
            <CloudSun size={15} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
        {/* Persistent Single-Line Top Bar — Always visible on one single row across all views */}
        <header className="shrink-0 relative z-[100] bg-slate-900 border-b border-slate-800 px-3 py-1.5 shadow-md">
          <div className="flex items-center justify-between gap-2 flex-nowrap text-white">
            {/* Left: Classic Menu Items (File | House Keeping | Data Entry | Stock Reports | Accounts Report | Help) */}
            <div
              ref={topMenuBarRef}
              className="flex items-center gap-0.5 bg-slate-950/80 px-1.5 py-1 rounded-xl border border-slate-800 text-[11px] font-semibold text-slate-200 select-none shrink-0 relative"
            >
              {/* File Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGlobalMenuDropdown(globalMenuDropdown === "file" ? null : "file")}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    globalMenuDropdown === "file" ? "bg-blue-600 text-white" : "hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  File
                </button>
                {globalMenuDropdown === "file" && (
                  <div className="absolute left-0 top-full mt-1.5 w-60 bg-[#ECE9D8] border border-[#7A756B] shadow-2xl z-[120] text-xs py-1 text-slate-900 font-medium rounded-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("sales");
                        setSalesOption("newInvoice");
                        setSalesSubTab("invoices");
                        setIsAutoSellInvoiceOpen(true);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      New Sales Invoice (Auto)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("sales");
                        setSalesOption("newInvoice");
                        setSalesSubTab("invoices");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Customer Bills &amp; Invoices
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("desktop")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Accounting &amp; Ledger Desktop
                    </button>
                    <div className="border-t border-[#ACA899] my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setGlobalMenuDropdown(null);
                        triggerSalarySheetPrintPreview({
                          month: selectedSalaryMonth,
                          companyName: companyProfile.name,
                          paperSize: "A4",
                          orientation: "landscape",
                          showLegalFooter: true,
                        });
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Salary Sheet Print Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("dashboard");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                )}
              </div>

              {/* House Keeping Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGlobalMenuDropdown(globalMenuDropdown === "houseKeeping" ? null : "houseKeeping")}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    globalMenuDropdown === "houseKeeping" ? "bg-blue-600 text-white" : "hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  House Keeping
                </button>
                {globalMenuDropdown === "houseKeeping" && (
                  <div className="absolute left-0 top-full mt-1.5 w-60 bg-[#ECE9D8] border border-[#7A756B] shadow-2xl z-[120] text-xs py-1 text-slate-900 font-medium rounded-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("setup");
                        setSetupViewMode("subtab");
                        setSetupSubTab("companyProfile");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Company Profile &amp; Name
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("setup");
                        setSetupViewMode("subtab");
                        setSetupSubTab("chartOfAccounts");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Chart of Accounts
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("setup");
                        setSetupViewMode("option");
                        setSetupOption("newProducts");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Products &amp; Categories Setup
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("setup");
                        setSetupViewMode("option");
                        setSetupOption("warehouses");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Warehouses
                    </button>
                    <div className="border-t border-[#ACA899] my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setActivePage("setup");
                        setSetupViewMode("subtab");
                        setSetupSubTab("databaseBackup");
                        setIsAutoSellInvoiceOpen(false);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Database Backup &amp; Reset
                    </button>
                  </div>
                )}
              </div>

              {/* Data Entry Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGlobalMenuDropdown(globalMenuDropdown === "dataEntry" ? null : "dataEntry")}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    globalMenuDropdown === "dataEntry" ? "bg-blue-600 text-white" : "hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  Data Entry
                </button>
                {globalMenuDropdown === "dataEntry" && (
                  <div className="absolute left-0 top-full mt-1.5 w-52 bg-[#ECE9D8] border border-[#7A756B] shadow-2xl z-[120] text-xs py-1 text-slate-900 font-medium rounded-sm">
                    <button
                      type="button"
                      onClick={() => openTerizView("purchaseEntry")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Purchase Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("salesEntry")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Sales Entry
                    </button>
                    <div className="border-t border-[#ACA899] my-1" />
                    <button
                      type="button"
                      onClick={() => openTerizView("depositEntry")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Deposit Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("expenseEntry")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Expense Entry
                    </button>
                  </div>
                )}
              </div>

              {/* Stock Reports Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGlobalMenuDropdown(globalMenuDropdown === "stock" ? null : "stock")}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    globalMenuDropdown === "stock" ? "bg-blue-600 text-white" : "hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  Stock Reports
                </button>
                {globalMenuDropdown === "stock" && (
                  <div className="absolute left-0 top-full mt-1.5 w-56 bg-[#ECE9D8] border border-[#7A756B] shadow-2xl z-[120] text-xs py-1 text-slate-900 font-medium rounded-sm">
                    <button
                      type="button"
                      onClick={() => openTerizView("stockReport")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Stock &amp; Valuation Report
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("salesReport")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Sales Statement / Register
                    </button>
                  </div>
                )}
              </div>

              {/* Accounts Report Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGlobalMenuDropdown(globalMenuDropdown === "accounts" ? null : "accounts")}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    globalMenuDropdown === "accounts" ? "bg-blue-600 text-white" : "hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  Accounts Report
                </button>
                {globalMenuDropdown === "accounts" && (
                  <div className="absolute left-0 top-full mt-1.5 w-52 bg-[#ECE9D8] border border-[#7A756B] shadow-2xl z-[120] text-xs py-1 text-slate-900 font-medium rounded-sm">
                    <button
                      type="button"
                      onClick={() => openTerizView("cashBook")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Cash Book
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("journalBook")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Journal Book
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("ledgerBook")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Ledger Book
                    </button>
                    <button
                      type="button"
                      onClick={() => openTerizView("registerDialog")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Register Filter
                    </button>
                  </div>
                )}
              </div>

              {/* Help Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGlobalMenuDropdown(globalMenuDropdown === "help" ? null : "help")}
                  className={`px-2 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    globalMenuDropdown === "help" ? "bg-blue-600 text-white" : "hover:bg-blue-600 hover:text-white"
                  }`}
                >
                  Help
                </button>
                {globalMenuDropdown === "help" && (
                  <div className="absolute left-0 top-full mt-1.5 w-60 bg-[#ECE9D8] border border-[#7A756B] shadow-2xl z-[120] text-xs py-1 text-slate-900 font-medium rounded-sm">
                    <button
                      type="button"
                      onClick={() => openTerizView("desktop")}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Accounting &amp; Ledger Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowWeatherModal(true);
                        setGlobalMenuDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      Weather &amp; System Diagnostics
                    </button>
                    <div className="border-t border-[#ACA899] my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setGlobalMenuDropdown(null);
                        setCustomAlert({
                          title: `${companyProfile.bengaliName} • Version 4.2`,
                          message: "Integrated sales, purchase, stock, accounting ledger, and salary management software.",
                          type: "info",
                        });
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-blue-600 hover:text-white block cursor-pointer"
                    >
                      About Software (v4.2)
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Center: Active Module Breadcrumb (Truncates cleanly so row never wraps) */}
            <div className="min-w-0 flex-1 flex items-center justify-center px-1 overflow-hidden">
              <span className="text-[11px] text-amber-400 font-bold tracking-wide font-mono truncate">
                {activePage === "dashboard" && `📊 DASHBOARD / ${companyProfile.bengaliName}`}
                {(activePage === "sales" || activePage === "salesHistory" || activePage === "customer") && `🛒 SALES / ${companyProfile.bengaliName}`}
                {activePage === "returns" && `🔄 RETURN / ${companyProfile.bengaliName}`}
                {(activePage === "purchases" || activePage === "supplier") && `📦 PURCHASE / ${companyProfile.bengaliName}`}
                {(activePage === "miscellaneous" || activePage === "salarySheet" || activePage === "advanceEntries" || activePage === "matchingPrintSheet" || activePage === "staff") && `📑 MISCELLANEOUS / ${companyProfile.bengaliName}`}
                {activePage === "terizApp" && `📖 ACCOUNTING & LEDGERS / ${companyProfile.bengaliName}`}
                {(activePage === "setup" || activePage === "settings") && `⚙️ SETUP / ${companyProfile.bengaliName}`}
              </span>
            </div>

            {/* Right: Primary Module Segmented Buttons */}
            <div className="flex items-center gap-0.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-[11px] shrink-0">
              {/* Dashboard */}
              <button
                onClick={() => {
                  setActivePage("dashboard");
                  setIsAutoSellInvoiceOpen(false);
                  setGlobalMenuDropdown(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap",
                  activePage === "dashboard"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-black"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
                title="Dashboard"
              >
                <Home size={13} className={activePage === "dashboard" ? "text-white" : "text-indigo-400"} />
                <span>Dashboard</span>
              </button>

              {/* Sales */}
              <button
                onClick={() => {
                  setActivePage("sales");
                  setSalesOption("newInvoice");
                  setSalesSubTab("invoices");
                  setIsAutoSellInvoiceOpen(false);
                  setGlobalMenuDropdown(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap",
                  activePage === "sales" || activePage === "salesHistory" || activePage === "customer"
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/30 font-black"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
                title="Sales"
              >
                <ShoppingCart size={13} className={(activePage === "sales" || activePage === "salesHistory" || activePage === "customer") ? "text-white" : "text-amber-400"} />
                <span>Sales</span>
              </button>

              {/* Return */}
              <button
                onClick={() => {
                  setActivePage("returns");
                  setIsAutoSellInvoiceOpen(false);
                  setGlobalMenuDropdown(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap",
                  activePage === "returns"
                    ? "bg-rose-600 text-white shadow-md shadow-rose-600/30 font-black"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
                title="Return"
              >
                <RotateCcw size={13} className={activePage === "returns" ? "text-white" : "text-rose-400"} />
                <span>Return</span>
              </button>

              {/* Purchase */}
              <button
                onClick={() => {
                  setActivePage("purchases");
                  setPurchaseViewMode("option");
                  setPurchaseOption("newPurchaseMemo");
                  setIsAutoSellInvoiceOpen(false);
                  setGlobalMenuDropdown(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap",
                  activePage === "purchases" || activePage === "supplier"
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-black"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
                title="Purchase"
              >
                <Package size={13} className={(activePage === "purchases" || activePage === "supplier") ? "text-white" : "text-emerald-400"} />
                <span>Purchase</span>
              </button>

              {/* Miscellaneous */}
              <button
                onClick={() => {
                  setActivePage("miscellaneous");
                  setMiscViewMode("subtab");
                  setMiscSubTab("salarySheet");
                  setIsAutoSellInvoiceOpen(false);
                  setGlobalMenuDropdown(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap",
                  activePage === "miscellaneous" || activePage === "salarySheet" || activePage === "advanceEntries" || activePage === "matchingPrintSheet" || activePage === "staff"
                    ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
                title="Miscellaneous (Salary, Cash Book, Journal, Ledger)"
              >
                <Layers size={13} className={(activePage === "miscellaneous" || activePage === "salarySheet" || activePage === "advanceEntries" || activePage === "matchingPrintSheet" || activePage === "staff") ? "text-slate-950" : "text-amber-400"} />
                <span>Miscellaneous</span>
              </button>

              <PWAInstallButton />

              {/* Setup */}
              <button
                onClick={() => {
                  setActivePage("setup");
                  setSetupViewMode("option");
                  setSetupOption("newProducts");
                  setIsAutoSellInvoiceOpen(false);
                  setGlobalMenuDropdown(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap",
                  activePage === "setup" || activePage === "settings"
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/30 font-black"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                )}
                title="Setup (Profile, Chart of Accounts, Backup)"
              >
                <Settings size={13} className={(activePage === "setup" || activePage === "settings") ? "text-white" : "text-violet-400"} />
                <span>Setup</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Body Switcher */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative z-0">

          {/* ======================================================== */}
          {/* MODULE: DASHBOARD */}
          {/* ======================================================== */}
          {activePage === "dashboard" && (
            <div className="p-6 space-y-8 max-w-7xl mx-auto">
              {/* Top Row: Weather, Live Tri-Calendar, and Device Widgets */}
              <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-center justify-items-center pt-2">
                {/* Weather Widget */}
                <div className="flex justify-center">
                  <WeatherWidget onOpen={() => setShowWeatherModal(true)} />
                </div>

                {/* Live Tri-Calendar Stack (ENGLISH, BENGALI, HIJRI) */}
                <div className="w-full sm:w-[306px] flex flex-col justify-center gap-3 select-text">
                  {/* ENGLISH Row */}
                  <div className="rounded-2xl bg-gradient-to-b from-[#25272c] to-[#15161a] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_6px_18px_rgba(0,0,0,0.45)] px-4 py-3.5 flex items-center gap-3">
                    <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#94a3b8] uppercase shrink-0">
                      ENGLISH:
                    </span>
                    <div className="flex-1 text-left text-[13.5px] font-bold leading-snug text-white tracking-tight">
                      <div>{dateTime.enLine1}</div>
                      <div className="flex items-center gap-1.5">
                        <span>{dateTime.enYear}</span>
                        <span className="text-slate-400 font-normal">|</span>
                        <span>{dateTime.enTime}</span>
                      </div>
                    </div>
                  </div>

                  {/* BENGALI Row */}
                  <div className="rounded-2xl bg-gradient-to-b from-[#1f2126] to-[#131417] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_6px_18px_rgba(0,0,0,0.45)] px-4 py-3.5 flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#94a3b8] uppercase shrink-0">
                      BENGALI:
                    </span>
                    <span className="text-[15px] font-extrabold text-[#facc15] tracking-wide text-right">
                      {dateTime.bn}
                    </span>
                  </div>

                  {/* HIJRI Row */}
                  <div className="rounded-2xl bg-gradient-to-b from-[#1f2126] to-[#131417] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_6px_18px_rgba(0,0,0,0.45)] px-4 py-3.5 flex items-center gap-3">
                    <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#94a3b8] uppercase shrink-0">
                      HIJRI:
                    </span>
                    <div className="flex-1 text-left text-[14px] font-extrabold leading-snug text-[#10b981] pl-1">
                      <div>{dateTime.hjWeekday}</div>
                      <div>{dateTime.hjDate}</div>
                    </div>
                  </div>
                </div>

                {/* Device Diagnostics Widget */}
                <div className="flex justify-center md:col-span-2 lg:col-span-1">
                  <DeviceWidget />
                </div>
              </div>

              {/* Analytics Row: Performance & Activities Chart + Monthly Expense Breakdown */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch">
                {/* Left Card: PERFORMANCE & ACTIVITIES CHART */}
                <div className="bg-[#050814] border border-slate-800/80 rounded-3xl p-6 shadow-2xl flex flex-col justify-between min-h-[450px]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <TrendingUp size={15} className="text-sky-400 shrink-0" />
                        <h3 className="text-xs sm:text-[13px] font-black uppercase tracking-wider text-white">
                          PERFORMANCE &amp; ACTIVITIES CHART
                        </h3>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Daily aggregated sales trends vs. operating expenses (Last 7 Days)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDateTime(getTriCalendarDateTime(new Date()))}
                      className="px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 text-[10px] font-mono font-bold text-sky-400 shrink-0 transition-colors cursor-pointer"
                      title="Live POS & Expense Sync Active"
                    >
                      Auto Sync
                    </button>
                  </div>

                  <div className="h-[275px] w-full my-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={chartData}
                        margin={{ top: 16, right: 12, left: -18, bottom: 4 }}
                      >
                        <defs>
                          <linearGradient id="dashSalesGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="dashExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="2 4"
                          stroke="#1e293b"
                          strokeOpacity={0.55}
                          vertical={true}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={{ stroke: "#1e293b" }}
                          tickLine={false}
                          dy={6}
                        />
                        <YAxis
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={{ stroke: "#1e293b" }}
                          tickLine={false}
                          domain={hasNonZeroChartData ? ["auto", "auto"] : [0, 4]}
                          ticks={hasNonZeroChartData ? undefined : [0, 1, 2, 3, 4]}
                        />
                        <Tooltip
                          cursor={{ stroke: "#e2e8f0", strokeWidth: 1 }}
                          content={({ active, payload, label }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const expEntry = payload.find((p: any) => p.dataKey === "Expenses");
                            const salesEntry = payload.find((p: any) => p.dataKey === "Sales");
                            const expVal = Number(expEntry?.value ?? 0);
                            const salesVal = Number(salesEntry?.value ?? 0);
                            return (
                              <div className="bg-[#0f172a]/95 border border-slate-700/80 rounded-2xl px-4 py-3 shadow-2xl backdrop-blur-md text-xs space-y-1.5 min-w-[125px]">
                                <div className="font-bold text-white mb-1">{label}</div>
                                <div className="text-rose-400 font-semibold">
                                  Expenses : {expVal.toLocaleString()}
                                </div>
                                <div className="text-blue-400 font-semibold">
                                  Sales : {salesVal.toLocaleString()}
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="Expenses"
                          stroke="#f43f5e"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#dashExpenseGrad)"
                          activeDot={{ r: 4.5, fill: "#f43f5e", stroke: "#ffffff", strokeWidth: 1.5 }}
                        />
                        <Area
                          type="monotone"
                          dataKey="Sales"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#dashSalesGrad)"
                          activeDot={{ r: 4.5, fill: "#3b82f6", stroke: "#ffffff", strokeWidth: 1.5 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                      <span className="font-bold text-blue-400">Gross Sales</span>
                      <span className="text-slate-500">vs</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                      <span className="font-bold text-rose-400">Operating Expense</span>
                    </div>
                    <span className="font-mono text-slate-400 text-[10.5px]">
                      Realtime POS &amp; Expense Sync
                    </span>
                  </div>
                </div>

                {/* Right Card: MONTHLY EXPENSE BREAKDOWN */}
                <div className="bg-[#050814] border border-slate-800/80 rounded-3xl p-6 shadow-2xl flex flex-col justify-between min-h-[450px]">
                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400 shrink-0 mt-0.5">
                        <PieChart size={17} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-xs sm:text-[13px] font-black uppercase tracking-wider text-white leading-tight">
                            MONTHLY EXPENSE BREAKDOWN
                          </h3>
                          <span className="text-[10px] font-mono font-bold text-rose-300 bg-rose-950/70 border border-rose-500/30 px-2 py-0.5 rounded-md">
                            {currentMonthExpenseSummary.monthLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Category distribution of recorded expenditures this month
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpenseChartShape((prev) => (prev === "donut" ? "pie" : "donut"))
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-bold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Toggle Donut or Pie View"
                      >
                        <PieChart size={12} className="text-rose-400" />
                        <span>{expenseChartShape === "donut" ? "Donut" : "Pie"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActivePage("miscellaneous");
                          setMiscViewMode("option");
                          setMiscOption("expenseDetails");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/30 text-[11px] font-bold text-rose-300 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Expenses Hub</span>
                        <span aria-hidden="true">&rsaquo;</span>
                      </button>
                    </div>
                  </div>

                  {/* 3 Mini Metric Boxes */}
                  <div className="grid grid-cols-3 gap-3 my-4">
                    <div className="rounded-2xl bg-[#0a0f1f] border border-slate-800/90 p-3.5">
                      <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">
                        TOTAL MONTH SPENT
                      </div>
                      <div className="mt-1.5 text-base sm:text-lg font-black text-white flex items-baseline gap-1 tabular-nums">
                        <span className="text-rose-400 font-bold">৳</span>
                        <span>{currentMonthExpenseSummary.totalSpent.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#0a0f1f] border border-slate-800/90 p-3.5">
                      <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">
                        ACTIVE CATEGORIES
                      </div>
                      <div className="mt-1 text-xs sm:text-sm font-extrabold text-sky-400 leading-tight">
                        <div>{currentMonthExpenseSummary.activeCount}</div>
                        <div>Categories</div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#0a0f1f] border border-slate-800/90 p-3.5">
                      <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400">
                        TOP EXPENDITURE
                      </div>
                      <div
                        className="mt-1.5 text-xs sm:text-sm font-extrabold text-amber-400 truncate"
                        title={currentMonthExpenseSummary.topCategory}
                      >
                        {currentMonthExpenseSummary.topCategory}
                      </div>
                    </div>
                  </div>

                  {/* Center Breakdown Area */}
                  {currentMonthExpenseSummary.categories.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
                      <div className="w-12 h-12 rounded-full bg-rose-950/50 border border-rose-500/20 flex items-center justify-center text-rose-400/80 mb-3">
                        <PieChart size={22} />
                      </div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-white">
                        No Expenses Logged for {currentMonthExpenseSummary.monthLabel}
                      </h4>
                      <p className="text-[11px] text-slate-400 max-w-sm mt-1 leading-relaxed">
                        Operating expenses recorded in the Expenses module for this calendar month will automatically categorize into this visual pie breakdown.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActivePage("miscellaneous");
                          setMiscViewMode("option");
                          setMiscOption("addExpense");
                        }}
                        className="mt-4 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold shadow-lg shadow-rose-600/30 inline-flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Plus size={14} strokeWidth={2.5} />
                        <span>Record New Expense</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center py-2">
                      <div className="h-[185px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={currentMonthExpenseSummary.categories}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={expenseChartShape === "donut" ? 46 : 0}
                              outerRadius={76}
                              paddingAngle={expenseChartShape === "donut" ? 3 : 1}
                              onMouseEnter={(_, index) => {
                                const item = currentMonthExpenseSummary.categories[index];
                                if (item) setHoveredExpenseCategory(item.name);
                              }}
                              onMouseLeave={() => setHoveredExpenseCategory(null)}
                            >
                              {currentMonthExpenseSummary.categories.map((entry) => (
                                <Cell
                                  key={entry.name}
                                  fill={entry.color}
                                  stroke="#050814"
                                  strokeWidth={2}
                                  opacity={
                                    hoveredExpenseCategory && hoveredExpenseCategory !== entry.name
                                      ? 0.45
                                      : 1
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              content={({ active, payload }) => {
                                if (!active || !payload || payload.length === 0) return null;
                                const entry = payload[0];
                                return (
                                  <div className="bg-[#0f172a]/95 border border-slate-700/80 rounded-xl px-3 py-2 shadow-xl backdrop-blur-md text-[11px] space-y-0.5">
                                    <div className="font-bold text-white">{entry.name}</div>
                                    <div className="font-mono font-bold text-rose-400">
                                      ৳ {Number(entry.value ?? 0).toLocaleString()}
                                    </div>
                                  </div>
                                );
                              }}
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-2">
                        <div className="max-h-[140px] overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
                          {currentMonthExpenseSummary.categories.map((item) => (
                            <div
                              key={item.name}
                              onMouseEnter={() => setHoveredExpenseCategory(item.name)}
                              onMouseLeave={() => setHoveredExpenseCategory(null)}
                              className={cn(
                                "px-2.5 py-1.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors",
                                hoveredExpenseCategory === item.name
                                  ? "bg-slate-800/90 border-slate-600"
                                  : "bg-[#0a0f1f]/70 border-slate-800/70"
                              )}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={cn("w-2.5 h-2.5 rounded-full shrink-0", item.dotClass)}
                                />
                                <span className="text-slate-200 font-semibold truncate">
                                  {item.name}
                                </span>
                              </div>
                              <div className="font-mono text-right shrink-0">
                                <span className="text-white font-bold">
                                  ৳{item.value.toLocaleString()}
                                </span>
                                <span className="text-[10px] text-slate-400 ml-1">
                                  ({item.percent.toFixed(0)}%)
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setActivePage("miscellaneous");
                            setMiscViewMode("option");
                            setMiscOption("addExpense");
                          }}
                          className="w-full py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Plus size={13} />
                          <span>Record New Expense</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Sparkles size={11} className="text-rose-400 shrink-0" />
                      <span>Hover over any pie slice or category row to inspect details.</span>
                    </span>
                    <span className="font-mono text-slate-400">
                      Source: Live Local Store Expense Register
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* MODULE: SALES */}
          {/* ======================================================== */}
          {(activePage === "sales" || activePage === "salesHistory" || activePage === "customer") &&
            isAutoSellInvoiceOpen && (
              <AutoSellInvoiceView
                companyProfile={companyProfile}
                customers={customers}
                onCloseToHome={() => setIsAutoSellInvoiceOpen(false)}
                onNavigateQuickPurchase={() => {
                  setIsAutoSellInvoiceOpen(false);
                  setActivePage("purchases");
                  setPurchaseViewMode("option");
                  setPurchaseOption("newPurchaseMemo");
                }}
                onNavigateQuickReturn={() => {
                  setIsAutoSellInvoiceOpen(false);
                  setActivePage("returns");
                  setReturnOption("newProductReturn");
                }}
                onNavigateInvoiceList={() => {
                  setIsAutoSellInvoiceOpen(false);
                  setSalesOption("invoiceList");
                  setSalesSubTab("salesRegister");
                  setInvoiceListTrigger((prev) => prev + 1);
                }}
                onInvoiceSaved={handleAutoInvoiceSaved}
              />
            )}

          {(activePage === "sales" || activePage === "salesHistory" || activePage === "customer") &&
            !isAutoSellInvoiceOpen && (
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
              {/* Header with Sub-Tab Switcher */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Sales &amp; Invoicing
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">POS &amp; Bills</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                    <ShoppingCart size={22} className="text-amber-400" />
                    <span>Sales Counter &amp; Customer Accounts</span>
                  </h2>
                </div>

                {/* Sub-Tabs for Sales */}
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => {
                      setSalesSubTab("invoices");
                      setSalesOption("newInvoice");
                      setIsAutoSellInvoiceOpen(false);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                      salesOption === "newInvoice"
                        ? "bg-amber-600 text-white font-black shadow-md shadow-amber-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <ShoppingCart size={13} />
                    <span>New Invoice</span>
                  </button>

                  <button
                    onClick={() => {
                      setSalesSubTab("salesRegister");
                      setSalesOption("invoiceList");
                      setInvoiceListTrigger((prev) => prev + 1);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                      salesOption === "invoiceList"
                        ? "bg-amber-600 text-white font-black shadow-md shadow-amber-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <FileSpreadsheet size={13} />
                    <span>Invoice List</span>
                  </button>

                  <button
                    onClick={() => {
                      setSalesSubTab("customerDue");
                      setSalesOption("customerDetails");
                      setSelectedCustomerForLedger(null);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                      salesOption === "customerDetails"
                        ? "bg-amber-600 text-white font-black shadow-md shadow-amber-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Users size={13} />
                    <span>Customer Due Ledger</span>
                  </button>

                  <button
                    onClick={() => {
                      setSalesOption("bookingList");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer",
                      salesOption === "bookingList"
                        ? "bg-amber-600 text-white font-black shadow-md shadow-amber-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Package size={13} />
                    <span>Booking List</span>
                  </button>
                </div>
              </div>

              {/* Sales Options Grid */}
              <ModuleOptionsGrid
                title="Sales"
                options={SALES_OPTIONS}
                activeKey={salesOption}
                onSelectOption={(k) => {
                  setSalesOption(k);
                  setIsAutoSellInvoiceOpen(false);
                  if (k === "newInvoice") {
                    setSalesSubTab("invoices");
                  } else if (k === "invoiceList") {
                    setSalesSubTab("salesRegister");
                    setInvoiceListTrigger((prev) => prev + 1);
                  } else if (k === "customerDetails") {
                    setSalesSubTab("customerDue");
                    setSelectedCustomerForLedger(null);
                  }
                }}
                themeColor="teal"
              />

              {/* Option 4: New Booking Form */}
              {salesOption === "newBooking" && (
                <NewBookingFormView
                  companyProfile={companyProfile}
                  onBookingCreated={() => setSalesOption("bookingList")}
                />
              )}

              {/* Option 5: Customer Payments */}
              {salesOption === "customerPayments" && (
                <CustomerPaymentEntryView
                  customers={customers}
                  companyProfile={companyProfile}
                  onRecordPayment={handleRecordCustomerPayment}
                />
              )}

              {/* Option 6: Booking List */}
              {salesOption === "bookingList" && (
                <SalesBookingListView companyProfile={companyProfile} />
              )}

              {/* Option 1 Overview: Working New Invoice List */}
              {salesOption === "newInvoice" && salesSubTab === "invoices" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg min-h-[82vh] flex flex-col">
                  <SalesModule
                    mode="newInvoice"
                    activeDatabaseName={companyProfile.name}
                    bengaliCompanyName={companyProfile.bengaliName}
                    companyAddress={companyProfile.address}
                    companyPhone={companyProfile.phone}
                    refreshKey={invoiceListTrigger}
                    onCreateInvoiceClick={() => setIsAutoSellInvoiceOpen(true)}
                  />
                </div>
              )}

              {/* Option 2: All Created Invoices List (Protected Master Server Archive) */}
              {salesOption === "invoiceList" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg min-h-[82vh] flex flex-col">
                  <SalesModule
                    key={`sales-invoice-list-${invoiceListTrigger}`}
                    mode="invoiceList"
                    activeDatabaseName={companyProfile.name}
                    bengaliCompanyName={companyProfile.bengaliName}
                    companyAddress={companyProfile.address}
                    companyPhone={companyProfile.phone}
                    refreshKey={invoiceListTrigger}
                    onCreateInvoiceClick={() => setIsAutoSellInvoiceOpen(true)}
                    onOpenServerControl={() => {
                      setActivePage("setup");
                      setSetupViewMode("subtab");
                      setSetupSubTab("databaseBackup");
                    }}
                  />
                </div>
              )}

              {/* Option 3: Customer Receivables Ledger */}
              {(salesOption === "customerDetails" || (salesSubTab === "customerDue" && salesOption !== "newInvoice" && salesOption !== "invoiceList" && salesOption !== "newBooking" && salesOption !== "customerPayments" && salesOption !== "bookingList")) && (
                selectedCustomerForLedger ? (
                  <CustomerLedgerView
                    customer={selectedCustomerForLedger}
                    customers={customers}
                    companyProfile={companyProfile}
                    onSelectCustomer={(cust) => setSelectedCustomerForLedger(cust)}
                    onBack={() => setSelectedCustomerForLedger(null)}
                    onRecordPayment={(cust) => {
                      setSelectedCustomerForPayment(cust);
                      setPaymentAmountReceived(cust.dueAmount > 0 ? cust.dueAmount : 5000);
                    }}
                    onNewInvoice={(_cust) => {
                      setSalesOption("newInvoice");
                      setIsAutoSellInvoiceOpen(true);
                    }}
                  />
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          <Users size={18} className="text-amber-400" />
                          <span>Customer Receivables &amp; Collections</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Click any customer name to open their party ledger
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Search by customer name or phone..."
                            value={customerSearchQuery}
                            onChange={(e) => setCustomerSearchQuery(e.target.value)}
                            className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 w-64"
                          />
                        </div>
                        <button
                          onClick={() => setShowAddCustomerModal(true)}
                          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                        >
                          <Plus size={15} />
                          <span>New Customer</span>
                        </button>
                      </div>
                    </div>

                    {/* Summary Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Billed</span>
                        <strong className="text-lg font-mono text-white">
                          ৳{customers.reduce((sum, c) => sum + c.totalBilled, 0).toLocaleString()}
                        </strong>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-[10px] text-emerald-400 block uppercase font-bold">Total Collected</span>
                        <strong className="text-lg font-mono text-emerald-400">
                          ৳{customers.reduce((sum, c) => sum + c.totalPaid, 0).toLocaleString()}
                        </strong>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span className="text-[10px] text-rose-400 block uppercase font-bold">Total Outstanding Due</span>
                        <strong className="text-lg font-mono text-rose-400">
                          ৳{customers.reduce((sum, c) => sum + c.dueAmount, 0).toLocaleString()}
                        </strong>
                      </div>
                    </div>

                    {/* Customer Table */}
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                          <tr>
                            <th className="p-3">SL</th>
                            <th className="p-3">Customer Name &amp; Ledger</th>
                            <th className="p-3">Phone</th>
                            <th className="p-3 text-right">Total Billed</th>
                            <th className="p-3 text-right">Paid</th>
                            <th className="p-3 text-right">Due Balance</th>
                            <th className="p-3">Last Payment</th>
                            <th className="p-3 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-200">
                          {customers
                            .filter(
                              (c) =>
                                c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
                                (c.bengaliName && c.bengaliName.includes(customerSearchQuery)) ||
                                c.phone.includes(customerSearchQuery)
                            )
                            .map((cust, idx) => (
                              <tr key={cust.id} className="hover:bg-slate-800/40 transition-colors">
                                <td className="p-3 font-mono text-slate-400">#{idx + 1}</td>
                                <td className="p-3">
                                  {/* Clickable Customer Name opening Ledger directly */}
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCustomerForLedger(cust)}
                                    className="text-left group cursor-pointer block focus:outline-none w-full"
                                    title="Open customer party ledger"
                                  >
                                    <div className="flex items-center gap-2">
                                      <strong className="text-white group-hover:text-amber-400 group-hover:underline transition-colors block text-sm font-bold">
                                        {cust.name}
                                      </strong>
                                      <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-md font-semibold group-hover:bg-amber-500 group-hover:text-slate-950 transition-all flex items-center gap-1">
                                        <BookOpen size={10} />
                                        <span>View Ledger</span>
                                      </span>
                                    </div>
                                    {cust.bengaliName && (
                                      <span className="text-[11px] text-amber-300/80 group-hover:text-amber-300 block transition-colors mt-0.5">
                                        {cust.bengaliName}
                                      </span>
                                    )}
                                    <span className="text-[10px] text-slate-400 block mt-0.5">{cust.address}</span>
                                  </button>
                                </td>
                                <td className="p-3 font-mono text-amber-300">{cust.phone}</td>
                                <td className="p-3 text-right font-mono font-bold">৳{cust.totalBilled.toLocaleString()}</td>
                                <td className="p-3 text-right font-mono text-emerald-400 font-bold">৳{cust.totalPaid.toLocaleString()}</td>
                                <td className="p-3 text-right font-mono">
                                  {cust.dueAmount > 0 ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                      ৳{cust.dueAmount.toLocaleString()}
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                                      Paid
                                    </span>
                                  )}
                                </td>
                                <td className="p-3 font-mono text-[11px] text-slate-400">{cust.lastPaymentDate || "—"}</td>
                                <td className="p-3 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      onClick={() => setSelectedCustomerForLedger(cust)}
                                      className="px-2.5 py-1 bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 rounded-lg text-[10px] font-bold border border-sky-500/30 transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                                      title="Open party ledger"
                                    >
                                      <BookOpen size={11} />
                                      <span>Ledger</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        setSelectedCustomerForPayment(cust);
                                        setPaymentAmountReceived(cust.dueAmount > 0 ? cust.dueAmount : 5000);
                                      }}
                                      className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 rounded-lg text-[10px] font-bold border border-amber-500/30 transition-all cursor-pointer"
                                    >
                                      Record Payment
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )
              )}

              {/* Sub-Tab 4: Sales Entry in Teriz */}
              {salesSubTab === "salesEntry" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg min-h-[750px]">
                  <TerizApp 
                    initialView="salesEntry"
                    onBackToMain={() => setSalesSubTab("invoices")}
                    companyName={companyProfile.name}
                    bengaliCompanyName={companyProfile.bengaliName}
                  />
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODULE: RETURNS & CREDIT NOTES */}
          {/* ======================================================== */}
          {activePage === "returns" && (
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Returns &amp; Credit Notes
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">Customer Return</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                    <RotateCcw size={22} className="text-rose-400" />
                    <span>Product Returns, Refunds &amp; Credit Notes</span>
                  </h2>
                </div>
              </div>

              {/* Return Options Grid - 4 Options */}
              <ModuleOptionsGrid
                title="Return"
                options={RETURN_OPTIONS}
                activeKey={returnOption}
                onSelectOption={(k) => setReturnOption(k)}
                themeColor="darkTeal"
              />

              {returnOption === "newProductReturn" && (
                <NewProductReturnFormView
                  companyProfile={companyProfile}
                  onReturnCreated={() => setReturnOption("productReturnList")}
                />
              )}

              {returnOption === "productReturnList" && (
                <ProductReturnListView />
              )}

              {returnOption === "customerReturn" && (
                <CustomerReturnView
                  companyProfile={companyProfile}
                  customers={customers}
                  onReturnSaved={() => setReturnOption("productReturnList")}
                />
              )}

              {returnOption === "companyReturn" && (
                <CompanyReturnView
                  companyProfile={companyProfile}
                  suppliers={suppliers}
                  onReturnSaved={() => setReturnOption("productReturnList")}
                />
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODULE: PURCHASES */}
          {/* ======================================================== */}
          {(activePage === "purchases" || activePage === "supplier") && (
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
              {/* Header with Sub-Tab Switcher */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                    <span>Purchases</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-400 font-mono">Procurement &amp; Suppliers</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                    <Package size={22} className="text-emerald-400" />
                    <span>Purchase Invoices &amp; Supplier Payables</span>
                  </h2>
                </div>

                {/* Sub-Tabs for Purchase */}
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => {
                      setPurchaseViewMode("subtab");
                      setPurchaseSubTab("invoices");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                      purchaseViewMode === "subtab" && purchaseSubTab === "invoices"
                        ? "bg-emerald-600 text-white font-black shadow-md shadow-emerald-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Package size={13} />
                    <span>Purchase Invoices</span>
                  </button>

                  <button
                    onClick={() => {
                      setPurchaseViewMode("subtab");
                      setPurchaseSubTab("purchaseEntry");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                      purchaseViewMode === "subtab" && purchaseSubTab === "purchaseEntry"
                        ? "bg-emerald-600 text-white font-black shadow-md shadow-emerald-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Plus size={13} />
                    <span>Material In Entry</span>
                  </button>

                  <button
                    onClick={() => {
                      setPurchaseViewMode("subtab");
                      setPurchaseSubTab("supplierDue");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                      (purchaseViewMode === "subtab" && purchaseSubTab === "supplierDue") ||
                        (purchaseViewMode === "option" &&
                          (purchaseOption === "dealerDetails" || purchaseOption === "dealerPayments"))
                        ? "bg-emerald-600 text-white font-black shadow-md shadow-emerald-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Factory size={13} />
                    <span>Supplier Payables</span>
                  </button>
                </div>
              </div>

              {/* Purchase Options Grid - 5 Options */}
              <ModuleOptionsGrid
                title="Purchase"
                options={PURCHASE_OPTIONS}
                activeKey={purchaseViewMode === "option" ? purchaseOption : null}
                onSelectOption={(k) => {
                  setPurchaseViewMode("option");
                  setPurchaseOption(k);
                }}
                themeColor="green"
              />

              {/* Option 1: New Purchase Memo Form */}
              {purchaseViewMode === "option" && purchaseOption === "newPurchaseMemo" && (
                <NewPurchaseMemoFormView
                  suppliers={suppliers}
                  onSaveMemo={() => {
                    setPurchaseViewMode("option");
                    setPurchaseOption("memoList");
                  }}
                />
              )}

              {/* Option 2: Purchase Memo List */}
              {purchaseViewMode === "option" && purchaseOption === "memoList" && (
                <PurchaseMemoListView companyProfile={companyProfile} />
              )}

              {/* Option 5: Return to Dealer */}
              {purchaseViewMode === "option" && purchaseOption === "newReturnToDealer" && (
                <ReturnToDealerFormView
                  suppliers={suppliers}
                  onReturnSaved={() => {
                    setPurchaseViewMode("option");
                    setPurchaseOption("memoList");
                  }}
                />
              )}

              {/* Sub-Tab 1: PurchasesModule */}
              {purchaseViewMode === "subtab" && purchaseSubTab === "invoices" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <PurchasesModule activeDatabaseName={companyProfile.name} />
                </div>
              )}

              {/* Sub-Tab 2: Purchase Entry */}
              {purchaseViewMode === "subtab" && purchaseSubTab === "purchaseEntry" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg min-h-[760px] flex flex-col">
                  <TerizApp 
                    initialView="purchaseEntry"
                    onBackToMain={() => {
                      setPurchaseViewMode("subtab");
                      setPurchaseSubTab("invoices");
                    }}
                    companyName={companyProfile.name}
                    bengaliCompanyName={companyProfile.bengaliName}
                  />
                </div>
              )}

              {/* Option 3 & 4 / Sub-Tab 3: Supplier Payables Ledger */}
              {((purchaseViewMode === "option" &&
                (purchaseOption === "dealerDetails" || purchaseOption === "dealerPayments")) ||
                (purchaseViewMode === "subtab" && purchaseSubTab === "supplierDue")) && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Factory size={18} className="text-emerald-400" />
                        <span>Supplier Payables &amp; Payments</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Track balances owed to suppliers, dealers, and manufacturers
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search supplier or material..."
                          value={supplierSearchQuery}
                          onChange={(e) => setSupplierSearchQuery(e.target.value)}
                          className="pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 w-64"
                        />
                      </div>
                      <button
                        onClick={() => setShowAddSupplierModal(true)}
                        className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                      >
                        <Plus size={15} />
                        <span>New Supplier</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Purchased</span>
                      <strong className="text-lg font-mono text-white">
                        ৳{suppliers.reduce((sum, s) => sum + s.totalPurchased, 0).toLocaleString()}
                      </strong>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                      <span className="text-[10px] text-emerald-400 block uppercase font-bold">Total Paid</span>
                      <strong className="text-lg font-mono text-emerald-400">
                        ৳{suppliers.reduce((sum, s) => sum + s.totalPaid, 0).toLocaleString()}
                      </strong>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                      <span className="text-[10px] text-rose-400 block uppercase font-bold">Total Payable Due</span>
                      <strong className="text-lg font-mono text-rose-400">
                        ৳{suppliers.reduce((sum, s) => sum + s.dueAmount, 0).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  {/* Supplier Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800">
                        <tr>
                          <th className="p-3">SL</th>
                          <th className="p-3">Supplier Name</th>
                          <th className="p-3">Materials Supplied</th>
                          <th className="p-3">Phone</th>
                          <th className="p-3 text-right">Total Purchased</th>
                          <th className="p-3 text-right">Paid</th>
                          <th className="p-3 text-right">Due Payable</th>
                          <th className="p-3">Last Payment</th>
                          <th className="p-3 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-200">
                        {suppliers
                          .filter(
                            (s) =>
                              s.name.toLowerCase().includes(supplierSearchQuery.toLowerCase()) ||
                              (s.bengaliName && s.bengaliName.includes(supplierSearchQuery)) ||
                              s.materialType.toLowerCase().includes(supplierSearchQuery.toLowerCase()) ||
                              s.phone.includes(supplierSearchQuery)
                          )
                          .map((supp, idx) => (
                            <tr key={supp.id} className="hover:bg-slate-800/40 transition-colors">
                              <td className="p-3 font-mono text-slate-400">#{idx + 1}</td>
                              <td className="p-3">
                                <strong className="text-white block">{supp.name}</strong>
                                {supp.bengaliName && (
                                  <span className="text-[11px] text-emerald-300 block">{supp.bengaliName}</span>
                                )}
                                <span className="text-[10px] text-slate-400">{supp.address}</span>
                              </td>
                              <td className="p-3 text-slate-300 text-[11px]">{supp.materialType}</td>
                              <td className="p-3 font-mono text-amber-300">{supp.phone}</td>
                              <td className="p-3 text-right font-mono font-bold">৳{supp.totalPurchased.toLocaleString()}</td>
                              <td className="p-3 text-right font-mono text-emerald-400 font-bold">৳{supp.totalPaid.toLocaleString()}</td>
                              <td className="p-3 text-right font-mono">
                                {supp.dueAmount > 0 ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                    ৳{supp.dueAmount.toLocaleString()}
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                                    Paid
                                  </span>
                                )}
                              </td>
                              <td className="p-3 font-mono text-[11px] text-slate-400">{supp.lastPaymentDate || "—"}</td>
                              <td className="p-3 text-center">
                                <button
                                  onClick={() => {
                                    setSelectedSupplierForPay(supp);
                                    setSupplierAmountPaid(supp.dueAmount > 0 ? supp.dueAmount : 10000);
                                  }}
                                  className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 rounded-lg text-[10px] font-bold border border-emerald-500/30 transition-all cursor-pointer"
                                >
                                  Pay Due
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODULE: MISCELLANEOUS & SALARY */}
          {/* ======================================================== */}
          {(activePage === "miscellaneous" || activePage === "salarySheet" || activePage === "advanceEntries" || activePage === "matchingPrintSheet" || activePage === "staff") && (
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
              {/* Header with Sub-Tab Switcher */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Miscellaneous &amp; Salary
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">Accounts &amp; Staff</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                    <Layers size={22} className="text-amber-400" />
                    <span>Salary Sheets, Advances &amp; Staff</span>
                  </h2>
                </div>

                {/* Sub-Tabs for Miscellaneous & Salary */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs flex-wrap">
                  {[
                    { tab: "salarySheet" as const, label: "Salary Sheet", icon: FileSpreadsheet },
                    { tab: "advanceEntries" as const, label: "Advances", icon: CreditCard },
                    { tab: "matchingPrintSheet" as const, label: "Print Sheet", icon: Printer },
                    { tab: "staff" as const, label: "Staff Directory", icon: Users },
                  ].map((item) => {
                    const isSubTabActive = miscViewMode === "subtab" && miscSubTab === item.tab;
                    return (
                      <button
                        key={item.tab}
                        onClick={() => {
                          setActivePage("miscellaneous");
                          setMiscViewMode("subtab");
                          setMiscSubTab(item.tab);
                        }}
                        className={cn(
                          "px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-xs",
                          isSubTabActive
                            ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20"
                            : "text-slate-300 hover:text-white hover:bg-slate-800"
                        )}
                      >
                        <item.icon size={13} className={isSubTabActive ? "text-slate-950" : "text-amber-400"} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() =>
                      triggerSalarySheetPrintPreview({
                        month: selectedSalaryMonth,
                        companyName: companyProfile.name,
                        paperSize: "A4",
                        orientation: "landscape",
                        showLegalFooter: true,
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm"
                    title="Open Print Preview Window for current month's salary sheet"
                  >
                    <Eye size={13} />
                    <span>Print Preview</span>
                  </button>
                </div>
              </div>

              {/* Miscellaneous Options Grid - 8 Unique Options */}
              <ModuleOptionsGrid
                title="Miscellaneous"
                options={MISC_OPTIONS}
                activeKey={miscViewMode === "option" ? miscOption : null}
                onSelectOption={(k) => {
                  setActivePage("miscellaneous");
                  setMiscViewMode("option");
                  setMiscOption(k);
                }}
                themeColor="slate"
              />

              {/* Unique Miscellaneous Option Views */}
              {miscViewMode === "option" && miscOption === "ledgerTransfer" && <LedgerTransferView />}

              {miscViewMode === "option" && miscOption === "receiptArchive" && (
                <ReceiptArchiveView companyProfile={companyProfile} />
              )}

              {miscViewMode === "option" && miscOption === "checkSmsBalance" && <CheckSmsBalanceView />}

              {miscViewMode === "option" && miscOption === "currentPromotion" && <CurrentPromotionsView />}

              {miscViewMode === "option" && miscOption === "addExpense" && (
                <AddExpenseVoucherView
                  expenseHeads={expenseCategories}
                  onUpdateExpenseHeads={(heads) => setExpenseCategories(heads)}
                  onOpenManageHeads={() => {
                    setMiscViewMode("option");
                    setMiscOption("manageExpenseHead");
                  }}
                  onExpenseAdded={(newExp) => {
                    if (newExp) {
                      setExpenses((prev) => [newExp, ...prev]);
                    }
                    setMiscOption("expenseDetails");
                  }}
                />
              )}

              {miscViewMode === "option" && miscOption === "expenseDetails" && (
                <ExpenseDetailsView
                  expenses={expenses}
                  onDeleteExpense={(id) => {
                    const next = expenses.filter((e) => e.id !== id);
                    setExpenses(next);
                    try {
                      localStorage.setItem("expenses", JSON.stringify(next));
                    } catch {}
                  }}
                />
              )}

              {miscViewMode === "option" && miscOption === "manageExpenseHead" && (
                <ManageExpenseHeadsView
                  expenseHeads={expenseCategories}
                  onUpdateExpenseHeads={(heads) => setExpenseCategories(heads)}
                />
              )}

              {miscViewMode === "option" && miscOption === "storeTransfers" && <StoreTransfersView />}

              {/* Sub-Tab: Salary Sheet (Guaranteed exclusive from MatchingSalarySheetPrint so #printable-voucher is unique) */}
              {miscViewMode === "subtab" && miscSubTab === "salarySheet" && (
                <SalarySheetView
                  salaryEntries={salaryEntries}
                  companyProfile={companyProfile}
                  selectedMonth={selectedSalaryMonth}
                  setSelectedMonth={(m) => {
                    setSelectedSalaryMonth(m);
                    const recalculated = rebuildEntriesForEmployees(salaryEmployees, m, salaryAdvances);
                    setSalaryEntries(recalculated);
                  }}
                  onUpdateEntry={handleUpdateSalaryEntry}
                  onOpenPrintSheet={() => {
                    setActivePage("miscellaneous");
                    setMiscViewMode("subtab");
                    setMiscSubTab("matchingPrintSheet");
                  }}
                  onOpenPayslip={(entry) => setActivePayslipEntry(entry)}
                  onOpenNewAdvance={() => {
                    setActivePage("miscellaneous");
                    setMiscViewMode("subtab");
                    setMiscSubTab("advanceEntries");
                  }}
                  onOpenEmployeeManager={() => {
                    setActivePage("miscellaneous");
                    setMiscViewMode("subtab");
                    setMiscSubTab("staff");
                  }}
                  onDisburseSalaries={handleDisburseAllSalaries}
                  onRecalculateSheet={handleRecalculateSheet}
                />
              )}

              {/* Sub-Tab: Matching Print Sheet */}
              {miscViewMode === "subtab" && miscSubTab === "matchingPrintSheet" && (
                <MatchingSalarySheetPrint
                  salaryEntries={salaryEntries}
                  companyProfile={companyProfile}
                  selectedMonth={selectedSalaryMonth}
                  onBack={() => {
                    setActivePage("miscellaneous");
                    setMiscViewMode("subtab");
                    setMiscSubTab("salarySheet");
                  }}
                  onSelectEmployeePayslip={(entry) => setActivePayslipEntry(entry)}
                />
              )}

              {/* Sub-Tab: Advance Entries View */}
              {miscViewMode === "subtab" && miscSubTab === "advanceEntries" && (
                <AdvanceEntriesView
                  advances={salaryAdvances}
                  employees={salaryEmployees}
                  selectedMonth={selectedSalaryMonth}
                  setSelectedMonth={(m) => {
                    setSelectedSalaryMonth(m);
                    setSalaryEntries(rebuildEntriesForEmployees(salaryEmployees, m, salaryAdvances));
                  }}
                  onAddAdvance={(newAdv) => {
                    const nextAdvances = [newAdv, ...salaryAdvances];
                    setSalaryAdvances(nextAdvances);
                    setSalaryEntries(rebuildEntriesForEmployees(salaryEmployees, selectedSalaryMonth, nextAdvances));
                  }}
                  onUpdateAdvance={(updated) => {
                    const nextAdvances = salaryAdvances.map((a) => (a.id === updated.id ? updated : a));
                    setSalaryAdvances(nextAdvances);
                    setSalaryEntries(rebuildEntriesForEmployees(salaryEmployees, selectedSalaryMonth, nextAdvances));
                  }}
                  onDeleteAdvance={(id) => {
                    const nextAdvances = salaryAdvances.filter((a) => a.id !== id);
                    setSalaryAdvances(nextAdvances);
                    setSalaryEntries(rebuildEntriesForEmployees(salaryEmployees, selectedSalaryMonth, nextAdvances));
                  }}
                  onSyncWithSalarySheet={() => handleRecalculateSheet()}
                  onGoToSalarySheet={() => {
                    setActivePage("miscellaneous");
                    setMiscViewMode("subtab");
                    setMiscSubTab("salarySheet");
                  }}
                />
              )}

              {/* Sub-Tab: Staff Roster */}
              {miscViewMode === "subtab" && miscSubTab === "staff" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Users size={22} className="text-amber-400" />
                        <span>Staff Directory ({salaryEmployees.length} Employee{salaryEmployees.length === 1 ? "" : "s"})</span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        Active employees and staff roster for {companyProfile.bengaliName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openAddSalaryEmpModal}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                    >
                      <UserPlus size={15} />
                      <span>Add Staff</span>
                    </button>
                  </div>

                  {salaryEmployees.length === 0 ? (
                    <div className="p-12 rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                        <Users size={22} />
                      </div>
                      <h3 className="text-sm font-bold text-white">No staff members added yet</h3>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        Add your employees here and they will automatically appear in the Salary Sheet, Advances, and Print Sheet.
                      </p>
                      <button
                        type="button"
                        onClick={openAddSalaryEmpModal}
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <UserPlus size={15} />
                        <span>Add Your First Staff Member</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {salaryEmployees.map((emp) => (
                        <div
                          key={emp.id}
                          className="p-4 rounded-xl border border-slate-700 bg-slate-900/90 shadow-sm flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-amber-400 border border-slate-700">
                                {emp.empId}
                              </span>
                              <div className="flex items-center gap-1">
                                <span
                                  className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-semibold",
                                    emp.status === "Active"
                                      ? "bg-emerald-500/15 text-emerald-300"
                                      : emp.status === "On Leave"
                                      ? "bg-amber-500/15 text-amber-300"
                                      : "bg-slate-700 text-slate-300"
                                  )}
                                >
                                  {emp.status}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => openEditSalaryEmpModal(emp)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800 cursor-pointer transition-colors"
                                  title="Edit staff"
                                >
                                  <Edit size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSalaryEmployee(emp.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer transition-colors"
                                  title="Delete staff"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>

                            <div className="font-bold text-base text-white">{emp.name}</div>
                            <div className="text-xs text-amber-300 font-medium">{emp.designation}</div>
                            <div className="text-[11px] text-slate-400">{emp.department} • Phone: {emp.phone}</div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs tabular-nums">
                            <div>
                              <span className="text-[10px] text-slate-400 block">Basic Salary</span>
                              <strong className="text-emerald-400 font-mono text-sm">৳{emp.basicSalary.toLocaleString()}</strong>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block">Overtime Rate</span>
                              <strong className="text-blue-300 font-mono">৳{emp.overtimeHourlyRate}/hr</strong>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODULE: SYSTEM & COMPANY SETUP */}
          {/* ======================================================== */}
          {(activePage === "setup" || activePage === "settings") && (
            <div className="p-6 space-y-6 max-w-7xl mx-auto">
              {/* Header with Sub-Tab Switcher */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-xs text-violet-300 font-semibold">
                    <span>System Setup</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-400 font-mono">Enterprise Setup</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                    <Settings size={22} className="text-violet-400" />
                    <span>Company Profile, Chart of Accounts &amp; Backup</span>
                  </h2>
                </div>

                {/* Sub-Tabs for Setup */}
                <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => {
                      setActivePage("setup");
                      setSetupViewMode("subtab");
                      setSetupSubTab("companyProfile");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                      setupViewMode === "subtab" && setupSubTab === "companyProfile"
                        ? "bg-violet-600 text-white font-black shadow-md shadow-violet-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Building size={13} />
                    <span>Company Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setActivePage("setup");
                      setSetupViewMode("subtab");
                      setSetupSubTab("chartOfAccounts");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                      setupViewMode === "subtab" && setupSubTab === "chartOfAccounts"
                        ? "bg-violet-600 text-white font-black shadow-md shadow-violet-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <BookOpen size={13} />
                    <span>Chart of Accounts</span>
                  </button>

                  <button
                    onClick={() => {
                      setActivePage("setup");
                      setSetupViewMode("subtab");
                      setSetupSubTab("databaseBackup");
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap",
                      setupViewMode === "subtab" && setupSubTab === "databaseBackup"
                        ? "bg-violet-600 text-white font-black shadow-md shadow-violet-600/30"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    )}
                  >
                    <Database size={13} />
                    <span>Database Backup &amp; Reset</span>
                  </button>
                </div>
              </div>

              {/* Setup Options Grid - 11 Options */}
              <ModuleOptionsGrid
                title="Setup"
                options={SETUP_OPTIONS}
                activeKey={setupViewMode === "option" ? setupOption : null}
                onSelectOption={(k) => {
                  setActivePage("setup");
                  setSetupViewMode("option");
                  setSetupOption(k);
                }}
                themeColor="amber"
              />

              {/* Option 1: New Products List */}
              {setupViewMode === "option" && setupOption === "newProducts" && <SetupProductsListView />}

              {/* Option 2: Categories */}
              {setupViewMode === "option" && setupOption === "categories" && <SetupCategoriesView />}

              {/* Option 3: Brands */}
              {setupViewMode === "option" && setupOption === "brands" && <SetupBrandsView />}

              {/* Option 4: Department & Sub-Units */}
              {setupViewMode === "option" && setupOption === "department" && (
                <SetupDepartmentsView />
              )}

              {/* Option 5: New Customer */}
              {setupViewMode === "option" && setupOption === "newCustomer" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <UserPlus size={18} className="text-amber-400" />
                      <span>New Customer Registration</span>
                    </h3>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newCustName || !newCustPhone) return;
                      const newC: CustomerItem = {
                        id: "cust-" + Date.now(),
                        name: newCustName,
                        bengaliName: newCustName,
                        phone: newCustPhone,
                        address: newCustAddress || "—",
                        totalBilled: Number(newCustBilled) || 0,
                        totalPaid: 0,
                        dueAmount: Number(newCustDue) || Number(newCustBilled) || 0,
                        lastPaymentDate: new Date().toISOString().split("T")[0]
                      };
                      setCustomers((prev) => [newC, ...prev]);
                      setNewCustName("");
                      setNewCustPhone("");
                      setNewCustAddress("");
                      setNewCustBilled(0);
                      setNewCustDue(0);
                      setActivePage("sales");
                      setSalesOption("customerDetails");
                    }}
                    className="space-y-4 text-xs"
                  >
                    <div>
                      <label className="text-slate-300 font-semibold block mb-1">Customer Name *</label>
                      <input
                        type="text"
                        required
                        value={newCustName}
                        onChange={(e) => setNewCustName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                        placeholder="Customer or company name"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-300 font-semibold block mb-1">Mobile Number *</label>
                        <input
                          type="text"
                          required
                          value={newCustPhone}
                          onChange={(e) => setNewCustPhone(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                          placeholder="017xxxxxxxx"
                        />
                      </div>
                      <div>
                        <label className="text-slate-300 font-semibold block mb-1">Address</label>
                        <input
                          type="text"
                          value={newCustAddress}
                          onChange={(e) => setNewCustAddress(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                          placeholder="e.g. Mirpur, Dhaka"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs cursor-pointer shadow-md"
                    >
                      Save Customer
                    </button>
                  </form>
                </div>
              )}

              {/* Option 6: New Dealer */}
              {setupViewMode === "option" && setupOption === "newDealer" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Factory size={18} className="text-emerald-400" />
                      <span>New Dealer / Supplier Entry</span>
                    </h3>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newSuppName || !newSuppPhone) return;
                      const newS: SupplierItem = {
                        id: "supp-" + Date.now(),
                        name: newSuppName,
                        bengaliName: newSuppName,
                        phone: newSuppPhone,
                        address: newSuppAddress || "—",
                        materialType: newSuppMaterial || "General Supplies",
                        totalPurchased: Number(newSuppPurchased) || 0,
                        totalPaid: 0,
                        dueAmount: Number(newSuppDue) || Number(newSuppPurchased) || 0,
                        lastPaymentDate: new Date().toISOString().split("T")[0]
                      };
                      setSuppliers((prev) => [newS, ...prev]);
                      setNewSuppName("");
                      setNewSuppPhone("");
                      setNewSuppAddress("");
                      setNewSuppMaterial("");
                      setNewSuppPurchased(0);
                      setNewSuppDue(0);
                      setActivePage("purchases");
                      setPurchaseViewMode("option");
                      setPurchaseOption("dealerDetails");
                    }}
                    className="space-y-4 text-xs"
                  >
                    <div>
                      <label className="text-slate-300 font-semibold block mb-1">Dealer or Company Name *</label>
                      <input
                        type="text"
                        required
                        value={newSuppName}
                        onChange={(e) => setNewSuppName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                        placeholder="Enter dealer or company name"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-slate-300 font-semibold block mb-1">Mobile Number *</label>
                        <input
                          type="text"
                          required
                          value={newSuppPhone}
                          onChange={(e) => setNewSuppPhone(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                          placeholder="018xxxxxxxx"
                        />
                      </div>
                      <div>
                        <label className="text-slate-300 font-semibold block mb-1">Products Supplied</label>
                        <input
                          type="text"
                          value={newSuppMaterial}
                          onChange={(e) => setNewSuppMaterial(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                          placeholder="e.g. Raw materials, hardware"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md"
                    >
                      Save Dealer
                    </button>
                  </form>
                </div>
              )}

              {/* Option 8: Multi Products Batch Rates */}
              {setupViewMode === "option" && setupOption === "multiProducts" && <SetupMultiProductsBatchView />}

              {/* Option 9: Warehouses */}
              {setupViewMode === "option" && setupOption === "warehouses" && <SetupWarehousesView />}

              {/* Option 9: Cloud Sync & Backup */}
              {setupViewMode === "option" && setupOption === "syncInvoices" && (
                <SetupCloudSyncView />
              )}

              {/* Sub-Tab 1: Company Profile Settings */}
              {setupViewMode === "subtab" && setupSubTab === "companyProfile" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg max-w-4xl mx-auto">
                  <div>
                    <h3 className="font-bold text-lg text-white flex items-center gap-2">
                      <Building size={20} className="text-amber-400" />
                      <span>Company Profile &amp; Branding</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      The name configured here automatically applies across all modules, salary sheets, cash books, journals, ledgers, stock reports, and memos.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold block">Display Name (Header / Reports):</label>
                      <input 
                        type="text"
                        value={editingProfile.bengaliName}
                        onChange={(e) => setEditingProfile({ ...editingProfile, bengaliName: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-sm focus:border-amber-400 focus:outline-none"
                        placeholder="e.g. HR Technology"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold block">Company Name (English):</label>
                      <input 
                        type="text"
                        value={editingProfile.name}
                        onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-sm focus:border-amber-400 focus:outline-none"
                        placeholder="e.g. HR Technology"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold block">Address / Location:</label>
                      <input 
                        type="text"
                        value={editingProfile.address}
                        onChange={(e) => setEditingProfile({ ...editingProfile, address: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold block">Phone / Mobile Number:</label>
                      <input 
                        type="text"
                        value={editingProfile.phone}
                        onChange={(e) => setEditingProfile({ ...editingProfile, phone: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-amber-300 font-mono text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold block">Owner / Proprietor:</label>
                      <input 
                        type="text"
                        value={editingProfile.proprietor || ""}
                        onChange={(e) => setEditingProfile({ ...editingProfile, proprietor: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold block">Tagline / Description:</label>
                      <input 
                        type="text"
                        value={editingProfile.tagline || ""}
                        onChange={(e) => setEditingProfile({ ...editingProfile, tagline: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-amber-300 font-bold block">
                        Optional Fallback Unit (Per-Material Unit is selected during entry):
                      </label>
                      <select
                        value={defaultUnit}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDefaultUnitState(val);
                          setDefaultUnit(val);
                        }}
                        className="w-full md:w-1/2 bg-slate-800 border border-amber-500/40 rounded-xl px-3 py-2 text-white font-bold text-xs focus:border-amber-400 focus:outline-none"
                      >
                        <option value="">— No fallback (choose per material) —</option>
                        {UNIT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Units (Yard/Goj, Sft, Pcs, Ft, Kg, etc.) can be chosen individually for each material during product, purchase, booking, and sales entry.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => handleUpdateCompanyProfile(editingProfile)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                    >
                      <Check size={16} />
                      <span>Save Company Profile</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Sub-Tab 2: Chart of Accounts View */}
              {setupViewMode === "subtab" && setupSubTab === "chartOfAccounts" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
                  <ChartOfAccountsView
                    accountHeads={accountHeads}
                    vouchers={vouchers}
                    activeDatabaseName={companyProfile.name || "MainDatabase"}
                    onAddHead={(newHead) => {
                      const updated = [newHead, ...accountHeads];
                      setAccountHeads(updated);
                      localStorage.setItem("astgd_account_heads", JSON.stringify(updated));
                      setCustomAlert({
                        title: "Account Head Added",
                        message: `New account head "${newHead.name}" has been added successfully.`,
                        type: "success",
                      });
                    }}
                  />
                </div>
              )}

              {/* Sub-Tab 3: Database Backup & Reset */}
              {setupViewMode === "subtab" && setupSubTab === "databaseBackup" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg max-w-4xl mx-auto">
                  <div>
                    <h3 className="font-bold text-lg text-white flex items-center gap-2">
                      <Database size={20} className="text-violet-400" />
                      <span>Database Backup &amp; Reset Center</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Export all system data as a JSON backup file to your computer or reset records if starting fresh.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* JSON Export Card */}
                    <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                      <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
                        <Download size={18} />
                        <span>Download Full Database Backup</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Export company profile, salary sheets, advance ledgers, sales &amp; purchase invoices, customers, and suppliers together.
                      </p>
                      <button
                        onClick={() => {
                          const exportData = {
                            exportedAt: new Date().toISOString(),
                            companyProfile,
                            salaryEmployees,
                            salaryAdvances,
                            salaryEntries,
                            accountHeads,
                            vouchers,
                            customers,
                            suppliers,
                            defaultUnit,
                          };
                          const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `CompleteBackup_${new Date().toISOString().slice(0, 10)}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-2 shadow-md shadow-emerald-600/20"
                      >
                        <Download size={14} />
                        <span>Download JSON Backup</span>
                      </button>
                    </div>

                    {/* Employee Reset Card */}
                    <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                      <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                        <RotateCcw size={18} />
                        <span>Reset Employees &amp; Salary</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Clear the employee directory, advances, and salary sheets if you want to start over cleanly.
                      </p>
                      <button
                        onClick={() => {
                          localStorage.setItem("it_salary_employees", JSON.stringify([]));
                          localStorage.setItem("it_salary_advances", JSON.stringify([]));
                          localStorage.setItem("it_salary_entries", JSON.stringify([]));
                          setSalaryEmployees([]);
                          setSalaryAdvances([]);
                          setSalaryEntries([]);
                          setCustomAlert({
                            title: "Reset Complete",
                            message: "Employee list, advances, and salary sheets have been cleared.",
                            type: "success",
                          });
                        }}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-white font-bold rounded-xl text-xs border border-amber-500/30 transition-colors cursor-pointer flex items-center gap-2"
                      >
                        <RotateCcw size={14} />
                        <span>Clear Employees &amp; Salary Sheet</span>
                      </button>
                    </div>
                  </div>

                  {/* Master Server & Core Invoice Control */}
                  <ServerInvoiceControlPanel
                    adminPin={currentAccount?.pin || "12345"}
                    onMasterDataChanged={() => setInvoiceListTrigger((p) => p + 1)}
                  />
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* GLOBAL TERIZ ACCOUNTING & KHOTIYAN VIEW (from Top Menu) */}
          {/* ======================================================== */}
          {activePage === "terizApp" && !isAutoSellInvoiceOpen && (
            <div className="p-4 min-h-[calc(100vh-56px)] flex flex-col">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg flex-1 flex flex-col">
                <TerizApp
                  key={`global-teriz-${terizTrigger}-${terizSubView}`}
                  initialView={terizSubView}
                  hideMenuBar={true}
                  onBackToMain={() => setActivePage("dashboard")}
                  companyName={companyProfile.name}
                  bengaliCompanyName={companyProfile.bengaliName}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Salary Sheet Print Preview Window Modal (#printable-voucher only) */}
      <SalaryPrintPreviewModal />

      {/* Individual Payslip Modal */}
      {activePayslipEntry && (
        <IndividualPayslipModal
          entry={activePayslipEntry}
          companyProfile={companyProfile}
          advances={salaryAdvances}
          onClose={() => setActivePayslipEntry(null)}
        />
      )}

      {/* Weather Satellite Modal */}
      {showWeatherModal && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-lg">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="bg-[#18181b]/95 border border-white/10 shadow-2xl rounded-3xl w-full max-w-7xl h-[95vh] max-h-[95vh] overflow-hidden flex flex-col relative z-[140]"
          >
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between shrink-0 bg-black/30 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
                  <CloudSun size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-1.5 leading-none">
                    Weather Diagnostics Center
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold tracking-wide uppercase mt-1 leading-none font-mono">
                    Real-time Satellite Feed &amp; Climate Mapping
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWeatherModal(false)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all cursor-pointer active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden bg-zinc-950">
              <WeatherApp />
            </div>
          </motion.div>
        </div>
      )}

      {/* Record Customer Payment Modal */}
      {selectedCustomerForPayment && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <CreditCard size={18} className="text-amber-400" />
                  <span>Record Customer Due Payment</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedCustomerForPayment.name}</p>
              </div>
              <button
                onClick={() => setSelectedCustomerForPayment(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 block">পূর্বের বাকি</span>
                  <strong className="text-amber-300 font-mono">৳{selectedCustomerForPayment.dueAmount.toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 block">আজকের জমা</span>
                  <strong className="text-emerald-400 font-mono">৳{(paymentAmountReceived || 0).toLocaleString()}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-rose-400 block">অবশিষ্ট বাকি</span>
                  <strong className="text-rose-400 font-mono">
                    ৳{Math.max(0, selectedCustomerForPayment.dueAmount - (paymentAmountReceived || 0)).toLocaleString()}
                  </strong>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Amount Collected (৳):</label>
                <input
                  type="number"
                  value={paymentAmountReceived}
                  onChange={(e) => setPaymentAmountReceived(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-emerald-400 font-mono font-bold text-base focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Note / Receipt Details:</label>
                <input
                  type="text"
                  placeholder="e.g. Cash received / Bank check..."
                  value={customerPaymentNote}
                  onChange={(e) => setCustomerPaymentNote(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedCustomerForPayment(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (paymentAmountReceived <= 0) return;
                  const todayIso = new Date().toISOString().slice(0, 10);
                  const voucherNo = `MR-${todayIso.slice(2).replace(/-/g, "")}-${Math.floor(10 + Math.random() * 90)}`;
                  const prevDue = selectedCustomerForPayment.dueAmount;
                  const remainingDue = Math.max(0, prevDue - paymentAmountReceived);
                  const noteText = customerPaymentNote.trim() || "Due payment receipt";
                  const paymentEntry = {
                    id: `cpay-${Date.now()}`,
                    voucherNo,
                    customerId: selectedCustomerForPayment.id,
                    customerName: selectedCustomerForPayment.name,
                    customerPhone: selectedCustomerForPayment.phone,
                    date: todayIso,
                    amount: paymentAmountReceived,
                    method: "Cash / Bank",
                    note: noteText,
                  };
                  setCustomerPayments((prev) => {
                    const nextPayments = [paymentEntry, ...prev];
                    localStorage.setItem("customer_payments", JSON.stringify(nextPayments));
                    return nextPayments;
                  });
                  const updated = customers.map((c) => {
                    if (c.id === selectedCustomerForPayment.id) {
                      const newDue = Math.max(0, c.dueAmount - paymentAmountReceived);
                      const newPaid = c.totalPaid + paymentAmountReceived;
                      const updatedCust = {
                        ...c,
                        dueAmount: newDue,
                        totalPaid: newPaid,
                        lastPaymentDate: todayIso,
                      };
                      if (selectedCustomerForLedger?.id === c.id) {
                        setSelectedCustomerForLedger(updatedCust);
                      }
                      return updatedCust;
                    }
                    return c;
                  });
                  setCustomers(updated);
                  localStorage.setItem("astgd_customers", JSON.stringify(updated));
                  const receipt: MoneyReceiptItem = {
                    id: paymentEntry.id,
                    receiptNo: voucherNo,
                    customer: selectedCustomerForPayment.name,
                    customerPhone: selectedCustomerForPayment.phone,
                    date: todayIso,
                    previousDue: prevDue,
                    amount: paymentAmountReceived,
                    remainingDue,
                    mode: "Cash / Bank",
                    purpose: noteText,
                    receiptType: prevDue > 0 ? "Due Payment" : "New Payment",
                  };
                  saveMoneyReceipt(receipt);
                  setReceiptPreview(receipt);
                  window.dispatchEvent(new Event("storage"));
                  setSelectedCustomerForPayment(null);
                  setPaymentAmountReceived(0);
                  setCustomerPaymentNote("");
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-md shadow-emerald-600/30 inline-flex items-center gap-1.5"
              >
                <Printer size={14} />
                <span>Confirm & Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {receiptPreview && (
        <MoneyReceiptPrintModal
          receipt={receiptPreview}
          companyProfile={companyProfile}
          onClose={() => setReceiptPreview(null)}
        />
      )}

      {/* Add New Customer Modal */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Users size={18} className="text-amber-400" />
                <span>Register New Customer</span>
              </h3>
              <button
                onClick={() => setShowAddCustomerModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Customer / Company Name:</label>
                <input
                  type="text"
                  placeholder="Enter customer or company name"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Mobile Number:</label>
                <input
                  type="text"
                  placeholder="01712-XXXXXX"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-amber-300 font-mono focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Address / Site Location:</label>
                <input
                  type="text"
                  placeholder="e.g. Mirpur-10, Dhaka"
                  value={newCustAddress}
                  onChange={(e) => setNewCustAddress(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">Opening Bill (৳):</label>
                  <input
                    type="number"
                    value={newCustBilled}
                    onChange={(e) => setNewCustBilled(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">Opening Due (৳):</label>
                  <input
                    type="number"
                    value={newCustDue}
                    onChange={(e) => setNewCustDue(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-rose-400 font-mono focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={() => setShowAddCustomerModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newCustName.trim()) return;
                  const newCust: CustomerItem = {
                    id: `cust-${Date.now()}`,
                    name: newCustName.trim(),
                    phone: newCustPhone.trim() || "01700-000000",
                    address: newCustAddress.trim() || "—",
                    totalBilled: newCustBilled,
                    totalPaid: Math.max(0, newCustBilled - newCustDue),
                    dueAmount: newCustDue,
                    lastPaymentDate: new Date().toISOString().slice(0, 10),
                  };
                  const updated = [newCust, ...customers];
                  setCustomers(updated);
                  localStorage.setItem("astgd_customers", JSON.stringify(updated));
                  setShowAddCustomerModal(false);
                  setNewCustName("");
                  setNewCustPhone("");
                  setNewCustAddress("");
                  setNewCustBilled(0);
                  setNewCustDue(0);
                  setCustomAlert({
                    title: "Customer Added",
                    message: `New customer "${newCust.name}" has been added to the list.`,
                    type: "success",
                  });
                }}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-md"
              >
                Save Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pay Supplier Due Modal */}
      {selectedSupplierForPay && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <Factory size={18} className="text-emerald-400" />
                  <span>Record Supplier Payment</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedSupplierForPay.name}</p>
              </div>
              <button
                onClick={() => setSelectedSupplierForPay(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">Current Payable Due:</span>
                <strong className="text-rose-400 font-mono text-sm">৳{selectedSupplierForPay.dueAmount.toLocaleString()}</strong>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Amount Paid (৳):</label>
                <input
                  type="number"
                  value={supplierAmountPaid}
                  onChange={(e) => setSupplierAmountPaid(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-emerald-400 font-mono font-bold text-base focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Payment Method &amp; Note:</label>
                <input
                  type="text"
                  placeholder="e.g. Bank Transfer / Check #7821..."
                  value={supplierPaymentNote}
                  onChange={(e) => setSupplierPaymentNote(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedSupplierForPay(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (supplierAmountPaid <= 0) return;
                  const updated = suppliers.map((s) => {
                    if (s.id === selectedSupplierForPay.id) {
                      const newDue = Math.max(0, s.dueAmount - supplierAmountPaid);
                      const newPaid = s.totalPaid + supplierAmountPaid;
                      return {
                        ...s,
                        dueAmount: newDue,
                        totalPaid: newPaid,
                        lastPaymentDate: new Date().toISOString().slice(0, 10),
                      };
                    }
                    return s;
                  });
                  setSuppliers(updated);
                  localStorage.setItem("astgd_suppliers", JSON.stringify(updated));
                  setSelectedSupplierForPay(null);
                  setSupplierAmountPaid(0);
                  setSupplierPaymentNote("");
                  setCustomAlert({
                    title: "Payment Recorded",
                    message: `Recorded payment of ৳${supplierAmountPaid.toLocaleString()} to ${selectedSupplierForPay.name}.`,
                    type: "success",
                  });
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-md shadow-emerald-600/30"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Supplier Modal */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <Factory size={18} className="text-emerald-400" />
                <span>Register New Supplier</span>
              </h3>
              <button
                onClick={() => setShowAddSupplierModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Supplier / Company Name:</label>
                <input
                  type="text"
                  placeholder="Enter supplier or company name"
                  value={newSuppName}
                  onChange={(e) => setNewSuppName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Materials Supplied:</label>
                <input
                  type="text"
                  placeholder="e.g. Raw materials, accessories"
                  value={newSuppMaterial}
                  onChange={(e) => setNewSuppMaterial(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Mobile Number:</label>
                <input
                  type="text"
                  placeholder="01711-XXXXXX"
                  value={newSuppPhone}
                  onChange={(e) => setNewSuppPhone(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-amber-300 font-mono focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold block">Address / Depot Location:</label>
                <input
                  type="text"
                  placeholder="e.g. Industrial Area, Gazipur"
                  value={newSuppAddress}
                  onChange={(e) => setNewSuppAddress(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">Opening Purchase (৳):</label>
                  <input
                    type="number"
                    value={newSuppPurchased}
                    onChange={(e) => setNewSuppPurchased(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold block">Opening Due (৳):</label>
                  <input
                    type="number"
                    value={newSuppDue}
                    onChange={(e) => setNewSuppDue(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-rose-400 font-mono focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={() => setShowAddSupplierModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newSuppName.trim()) return;
                  const newSupp: SupplierItem = {
                    id: `supp-${Date.now()}`,
                    name: newSuppName.trim(),
                    phone: newSuppPhone.trim() || "01700-000000",
                    address: newSuppAddress.trim() || "—",
                    materialType: newSuppMaterial.trim() || "General Supplies",
                    totalPurchased: newSuppPurchased,
                    totalPaid: Math.max(0, newSuppPurchased - newSuppDue),
                    dueAmount: newSuppDue,
                    lastPaymentDate: new Date().toISOString().slice(0, 10),
                  };
                  const updated = [newSupp, ...suppliers];
                  setSuppliers(updated);
                  localStorage.setItem("astgd_suppliers", JSON.stringify(updated));
                  setShowAddSupplierModal(false);
                  setNewSuppName("");
                  setNewSuppPhone("");
                  setNewSuppAddress("");
                  setNewSuppMaterial("");
                  setNewSuppPurchased(0);
                  setNewSuppDue(0);
                  setCustomAlert({
                    title: "Supplier Added",
                    message: `New supplier "${newSupp.name}" has been added to the list.`,
                    type: "success",
                  });
                }}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-md shadow-emerald-600/30"
              >
                Save Supplier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Staff Modal */}
      {showSalaryEmpModal && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <UserPlus size={18} className="text-amber-400" />
                  <span>{editingSalaryEmpId ? "Edit Staff Member" : "Add New Staff Member"}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Staff added here automatically appear in the Salary Sheet, Advances, and Print Sheet.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSalaryEmpModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveSalaryEmployee} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Staff ID</label>
                  <input
                    type="text"
                    value={salaryEmpForm.empId}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, empId: e.target.value })}
                    placeholder="EMP-001"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-300 font-semibold block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={salaryEmpForm.name}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, name: e.target.value })}
                    placeholder="Enter employee full name"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Designation / Role *</label>
                  <input
                    type="text"
                    required
                    value={salaryEmpForm.designation}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, designation: e.target.value })}
                    placeholder="e.g. Manager, Operator, Technician"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Department</label>
                  <input
                    type="text"
                    list="staff-departments-list"
                    value={salaryEmpForm.department}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, department: e.target.value })}
                    placeholder="Select or type department"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                  <datalist id="staff-departments-list">
                    {savedDepartments.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={salaryEmpForm.phone}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, phone: e.target.value })}
                    placeholder="017xxxxxxxx"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={salaryEmpForm.joiningDate}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, joiningDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Status</label>
                  <select
                    value={salaryEmpForm.status}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, status: e.target.value as Employee["status"] })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-slate-300 font-semibold block mb-1">Basic Salary (৳) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={salaryEmpForm.basicSalary}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, basicSalary: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-emerald-300 font-mono font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">House Rent</label>
                  <input
                    type="number"
                    min="0"
                    value={salaryEmpForm.houseRent}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, houseRent: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Food</label>
                  <input
                    type="number"
                    min="0"
                    value={salaryEmpForm.foodAllowance}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, foodAllowance: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Conveyance</label>
                  <input
                    type="number"
                    min="0"
                    value={salaryEmpForm.conveyance}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, conveyance: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">OT / hr (৳)</label>
                  <input
                    type="number"
                    min="0"
                    value={salaryEmpForm.overtimeHourlyRate}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, overtimeHourlyRate: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-blue-300 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Payment Method</label>
                  <select
                    value={salaryEmpForm.paymentMethod}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, paymentMethod: e.target.value as Employee["paymentMethod"] })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="Cash">Cash</option>
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Account / Mobile Wallet Details</label>
                  <input
                    type="text"
                    value={salaryEmpForm.accountDetails}
                    onChange={(e) => setSalaryEmpForm({ ...salaryEmpForm, accountDetails: e.target.value })}
                    placeholder="Optional bank or bKash/Nagad number"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSalaryEmpModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold cursor-pointer transition-colors flex items-center gap-1.5 shadow-md"
                >
                  <Check size={15} />
                  <span>{editingSalaryEmpId ? "Update Staff" : "Save Staff"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Alert Modal */}
      {customAlert && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-6 text-center space-y-4">
            <h3 className="font-bold text-white text-base">{customAlert.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{customAlert.message}</p>
            <button
              onClick={() => setCustomAlert(null)}
              className="px-6 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-400 transition-all cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
