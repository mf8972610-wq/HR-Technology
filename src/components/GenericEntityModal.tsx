import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  Check, 
  Layers, 
  Building2, 
  Users, 
  Boxes, 
  DollarSign, 
  Phone, 
  Calendar, 
  Tag, 
  FileText, 
  Truck,
  RotateCcw,
  Scale,
  Plus,
  Trash2,
  Search,
  Download,
  ShieldCheck,
  Send,
  Zap,
  HelpCircle,
  Keyboard,
  FileSpreadsheet,
  CheckCircle2,
  RefreshCw,
  Clock,
  Briefcase,
  Ruler,
  FolderTree,
  Package,
  Megaphone,
  UserPlus
} from 'lucide-react';

export type EntityModalType = 
  | 'customer_details'
  | 'setup_customer'
  | 'new_booking'
  | 'advance_booking'
  | 'booking_list'
  | 'customer_payments'
  | 'product_return'
  | 'product_return_list'
  | 'dealer_details'
  | 'setup_dealer'
  | 'dealer_payments'
  | 'return_to_dealer'
  | 'ledger_transfer'
  | 'sms_balance'
  | 'current_promotion'
  | 'setup_products'
  | 'setup_categories'
  | 'setup_units'
  | 'setup_departments'
  | 'setup_warehouses'
  | 'store_transfers'
  | 'view_inventory'
  | 'view_services'
  | 'admin_task'
  | 'close_day'
  | 'about_xaf'
  | 'keyboard_shortcuts';

interface GenericEntityModalProps {
  type: EntityModalType | null;
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
  activeDatabaseName: string;
}

interface TableRow {
  id: string;
  code: string;
  name: string;
  detail: string;
  value: string;
  date?: string;
  status?: string;
}

interface InputField {
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  defaultValue?: string;
}

export const GenericEntityModal: React.FC<GenericEntityModalProps> = ({
  type,
  isOpen,
  onClose,
  onNotify,
  activeDatabaseName,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'create'>('list');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [testSmsNumber, setTestSmsNumber] = useState('01711234567');
  const [testSmsText, setTestSmsText] = useState('Payment of ৳ 12,500 received with thanks.');
  const [adminTaskLogs, setAdminTaskLogs] = useState<string[]>([]);
  const [isAdminTaskRunning, setIsAdminTaskRunning] = useState(false);

  // Define Initial Seed Records for each type
  const getInitialRows = (mType: EntityModalType): TableRow[] => {
    switch (mType) {
      case 'customer_details':
      case 'setup_customer':
        return [
          { id: 'CUST-001', code: 'CUST-001', name: 'Haji & Sons Enterprise', detail: '01711-234567 • Jessore Rd', value: 'Balance: ৳ 45,000', status: 'Credit' },
          { id: 'CUST-002', code: 'CUST-002', name: 'Green Valley Logistics', detail: '01819-876543 • Khulna', value: 'Balance: ৳ 12,500', status: 'Active' },
          { id: 'CUST-003', code: 'CUST-003', name: 'Al-Madina Stationery & Supplies', detail: '01912-345678 • Dhaka', value: 'Balance: ৳ 0.00', status: 'Paid' },
          { id: 'CUST-004', code: 'CUST-004', name: 'Mamun Thai Glass & Hardware', detail: '01715-998877 • Elephant Rd', value: 'Balance: ৳ 78,400', status: 'Credit' },
          { id: 'CUST-005', code: 'CUST-005', name: 'Bismillah Aluminum Fabricators', detail: '01611-332211 • Mirpur-10', value: 'Balance: ৳ 23,100', status: 'Active' },
        ];
      case 'new_booking':
      case 'advance_booking':
      case 'booking_list':
        return [
          { id: 'BK-2026-01', code: 'BK-2026-01', name: 'Mamun Thai (5mm Clear Float Glass)', detail: 'Delivery: 28/09/2026 • 50 Sheets', value: 'Deposit: ৳ 15,000', status: 'Confirmed' },
          { id: 'BK-2026-02', code: 'BK-2026-02', name: 'Universal Architects (Curtain Wall Section)', detail: 'Delivery: 05/10/2026 • 24 Bundles', value: 'Deposit: ৳ 45,000', status: 'In Production' },
          { id: 'BK-2026-03', code: 'BK-2026-03', name: 'Rahim Metal & Interior (Bronze Mirror)', detail: 'Delivery: 30/09/2026 • 15 Sheets', value: 'Deposit: ৳ 8,000', status: 'Pending' },
        ];
      case 'customer_payments':
        return [
          { id: 'RCT-1001', code: 'RCT-1001', name: 'Haji & Sons Enterprise', detail: 'Cash Receipt • Coll. by Jahid', value: '৳ 25,000', date: '2026-09-22', status: 'Posted' },
          { id: 'RCT-1002', code: 'RCT-1002', name: 'Mamun Thai Glass', detail: 'Dutch-Bangla Bank Transfer • Ref #DBBL881', value: '৳ 35,000', date: '2026-09-21', status: 'Posted' },
          { id: 'RCT-1003', code: 'RCT-1003', name: 'Green Valley Logistics', detail: 'bKash Merchant • TrxID: 9J47A1', value: '৳ 12,500', date: '2026-09-20', status: 'Posted' },
        ];
      case 'product_return':
      case 'product_return_list':
        return [
          { id: 'RET-01', code: 'RET-01', name: 'Mamun Thai Glass (INV-32145)', detail: '3 Sheets 5mm Tinted • Surface Scratch', value: 'Refund: ৳ 4,800', date: '2026-09-20', status: 'Approved' },
          { id: 'RET-02', code: 'RET-02', name: 'Bismillah Aluminum (INV-32098)', detail: '2 Lengths Sliding Track • Dimension Mismatch', value: 'Credit: ৳ 2,400', date: '2026-09-18', status: 'Processed' },
        ];
      case 'dealer_details':
      case 'setup_dealer':
        return [
          { id: 'DLR-01', code: 'DLR-01', name: 'Smart Technologies (BD) Ltd', detail: 'IDB Bhaban, Dhaka • 01711-445566', value: 'Payable: ৳ 120,000', status: 'Active Dealer' },
          { id: 'DLR-02', code: 'DLR-02', name: 'PHP Float Glass Industries', detail: 'Sitakunda, Chittagong • 01819-223344', value: 'Payable: ৳ 450,000', status: 'Principal Vendor' },
          { id: 'DLR-03', code: 'DLR-03', name: 'BD Thai Aluminium Ltd', detail: 'Tejgaon I/A, Dhaka • 01914-556677', value: 'Payable: ৳ 85,000', status: 'Active Dealer' },
          { id: 'DLR-04', code: 'DLR-04', name: 'Kai Aluminium Industries', detail: 'Tongi, Gazipur • 01712-889900', value: 'Payable: ৳ 195,000', status: 'Principal Vendor' },
        ];
      case 'dealer_payments':
        return [
          { id: 'PV-2026-01', code: 'PV-2026-01', name: 'PHP Float Glass Industries', detail: 'IBBL Cheque #982314 • Dhaka Branch', value: 'Disbursed: ৳ 150,000', date: '2026-09-21', status: 'Cleared' },
          { id: 'PV-2026-02', code: 'PV-2026-02', name: 'BD Thai Aluminium Ltd', detail: 'BEFTN Online Transfer', value: 'Disbursed: ৳ 60,000', date: '2026-09-19', status: 'Cleared' },
        ];
      case 'return_to_dealer':
        return [
          { id: 'VRET-01', code: 'VRET-01', name: 'PHP Float Glass (PO-2026-088)', detail: 'Broken in factory transit • 8 Sheets', value: 'Credit Note: ৳ 24,000', date: '2026-09-18', status: 'Claim Accepted' },
          { id: 'VRET-02', code: 'VRET-02', name: 'Kai Aluminium (PO-2026-092)', detail: 'Anodizing defect • 5 Bars', value: 'Credit Note: ৳ 11,500', date: '2026-09-15', status: 'Replaced' },
        ];
      case 'ledger_transfer':
        return [
          { id: 'TRF-01', code: 'TRF-01', name: 'Main Cash Drawer → DBBL Bank A/C', detail: 'Daily sales cash deposited to branch', value: '৳ 85,000', date: '2026-09-22', status: 'Transferred' },
          { id: 'TRF-02', code: 'TRF-02', name: 'IBBL Bank A/C → Petty Cash Fund', detail: 'Office weekly operational imprest cash', value: '৳ 20,000', date: '2026-09-20', status: 'Transferred' },
          { id: 'TRF-03', code: 'TRF-03', name: 'DBBL Bank A/C → Factory Imprest Cash', detail: 'Factory worker overtime & loading fund', value: '৳ 35,000', date: '2026-09-19', status: 'Transferred' },
        ];
      case 'sms_balance':
        return [
          { id: 'SMS-01', code: 'MASK-01', name: 'Onnorokom SMS Gateway (Masking)', detail: 'Sender ID: ENTERPRISE • Rate: ৳ 0.38 / SMS', value: 'Balance: 4,820 SMS', status: 'Connected' },
          { id: 'SMS-02', code: 'NONMASK-02', name: 'Elitbuzz Non-Masking Alert Route', detail: 'Rate: ৳ 0.22 / SMS • Transaction Alerts', value: 'Balance: 9,150 SMS', status: 'Connected' },
        ];
      case 'current_promotion':
        return [
          { id: 'PROMO-01', code: 'EID2026', name: 'Eid Festival Aluminum Extrusion Discount', detail: 'Valid: 01/09/2026 - 30/09/2026 • Sliding series', value: '8.5% Discount', status: 'Active' },
          { id: 'PROMO-02', code: 'TEMPER5', name: 'Bulk Order Rebate', detail: 'Selected bulk orders • Configurable in Setup', value: 'Bulk Rebate', status: 'Active' },
          { id: 'PROMO-03', code: 'NEWCUST', name: 'First Order Welcome Voucher', detail: 'New retail accounts first credit billing', value: '৳ 1,500 Flat Off', status: 'Active' },
        ];
      case 'setup_products':
      case 'view_inventory':
        return [
          { id: 'PRD-01', code: 'GLS-001', name: '5mm Clear Float Glass (PHP)', detail: 'Category: Glass • Warehouse: Central', value: 'Stock: 1,840', status: 'In Stock' },
          { id: 'PRD-02', code: 'GLS-002', name: '8mm Tinted Dark Blue Glass', detail: 'Category: Glass • Warehouse: Central', value: 'Stock: 620', status: 'In Stock' },
          { id: 'PRD-03', code: 'ALM-101', name: '1.2mm 2-Track Sliding Aluminum Section', detail: 'Category: Aluminium • Unit: Length (20ft) • White', value: 'Stock: 340 Lengths', status: 'In Stock' },
          { id: 'PRD-04', code: 'ALM-102', name: '1.5mm Curtain Wall Transom Section', detail: 'Category: Aluminium • Unit: Length (20ft) • Champagne', value: 'Stock: 120 Lengths', status: 'Low Stock' },
          { id: 'PRD-05', code: 'HRD-201', name: 'Stainless Steel Heavy Sliding Roller Bearings', detail: 'Category: Hardware • Unit: Pcs • Heavy Duty', value: 'Stock: 850 Pcs', status: 'In Stock' },
          { id: 'PRD-06', code: 'HRD-202', name: 'Weather Silicone Sealant (Dowsil 791 Black)', detail: 'Category: Hardware • Unit: Tube • Weatherproof', value: 'Stock: 420 Tubes', status: 'In Stock' },
        ];
      case 'setup_categories':
        return [
          { id: 'CAT-01', code: 'CAT-GLS', name: 'Architectural & Float Glass', detail: 'Float, Tinted, Reflective, Mirror, Tempered, Laminated', value: 'Items: 48', status: 'Active' },
          { id: 'CAT-02', code: 'CAT-ALM', name: 'Aluminum Extrusion Profiles', detail: 'Sliding, Casement, Curtain Wall, Louver, Partition', value: 'Items: 84', status: 'Active' },
          { id: 'CAT-03', code: 'CAT-HRD', name: 'Hardware & Accessories', detail: 'Rollers, Locks, Friction Stays, Wool Pile, Rubber Gasket', value: 'Items: 120', status: 'Active' },
          { id: 'CAT-04', code: 'CAT-CHM', name: 'Adhesives & Silicone Sealants', detail: 'Structural Silicon, Weather Silicon, Acetic, Masking Tape', value: 'Items: 25', status: 'Active' },
        ];
      case 'setup_units':
        return [
          { id: 'UNT-01', code: 'UNIT', name: 'Custom Unit (Set in Setup)', detail: 'Select preferred unit in Setup → Company Profile', value: 'Base Unit', status: 'Active' },
          { id: 'UNT-02', code: 'LEN', name: 'Length (20 Feet Bar)', detail: 'Standard commercial extruded profile length', value: 'Conversion: 20 ft', status: 'Active' },
          { id: 'UNT-03', code: 'PCS', name: 'Pieces (Pcs)', detail: 'Countable hardware units, locks, rollers, handles', value: 'Standard Unit', status: 'Active' },
          { id: 'UNT-04', code: 'KG', name: 'Kilograms (Kg)', detail: 'Aluminium ingot and bulk raw material weight', value: 'Weight Metric', status: 'Active' },
          { id: 'UNT-05', code: 'BOX', name: 'Box / Carton', detail: 'Packaging bulk units for screws and accessories', value: 'Bulk Pack', status: 'Active' },
        ];
      case 'setup_departments':
        return [
          { id: 'DEP-01', code: 'DEP-GLS', name: 'Glass Cutting & Tempering Plant', detail: 'Head: Engr. Masud Rana • 24 Technicians', value: 'Floor 1', status: 'Active' },
          { id: 'DEP-02', code: 'DEP-ALM', name: 'Aluminium Fabrication & Fitting', detail: 'Head: Md. Nurul Islam • 18 Fabricators', value: 'Floor 2', status: 'Active' },
          { id: 'DEP-03', code: 'DEP-ACC', name: 'Accounts, Ledger & Finance', detail: 'Head: Chief Accountant • 4 Officers', value: 'Office Block A', status: 'Active' },
          { id: 'DEP-04', code: 'DEP-LOG', name: 'Dispatch, Logistics & Delivery', detail: 'Head: Transport Supervisor • 6 Vehicles', value: 'Warehouse Yard', status: 'Active' },
        ];
      case 'setup_warehouses':
      case 'store_transfers':
        return [
          { id: 'WH-01', code: 'WH-CENTRAL', name: 'Central Industrial Warehouse (Tejgaon)', detail: 'Tejgaon I/A • Manager: Faruk Hossain', value: 'Primary Hub', status: 'Active' },
          { id: 'WH-02', code: 'WH-SHOWROOM', name: 'Showroom Outlet Godown (Elephant Rd)', detail: 'Elephant Rd • Supervisor: Kamal Uddin', value: 'Retail Stock', status: 'Active' },
          { id: 'WH-03', code: 'WH-SERVICE', name: 'Service Center Parts Depot (Motijheel)', detail: 'Motijheel C/A • Capacity: 2,000 Pcs Hardware', value: 'RMA Depot', status: 'Active' },
        ];
      case 'view_services':
        return [
          { id: 'SRV-101', code: 'SRV-101', name: 'Door Automatic Closer Hydraulic Replacement', detail: 'Client: Prime Bank Motijheel • Tech: Belal Hossain', value: 'Charge: ৳ 4,500', status: 'In Progress' },
          { id: 'SRV-102', code: 'SRV-102', name: 'Curtain Wall Silicone Resealing & Waterproofing', detail: 'Client: Concord Tower • Tech: Team Delta (4 Men)', value: 'Charge: ৳ 28,000', status: 'Scheduled' },
          { id: 'SRV-103', code: 'SRV-103', name: 'Shower Enclosure Toughened Glass Replacement', detail: 'Client: Gulshan Residence • Tech: Rahim Tech', value: 'Charge: ৳ 8,200', status: 'Completed' },
        ];
      case 'admin_task':
        return [
          { id: 'TSK-01', code: 'INDEX-REBUILD', name: 'Rebuild SQL Server Columnstore & Clustered Indexes', detail: 'Optimizes query performance across vouchers and sales tables', value: 'Last: 2026-09-20', status: 'Recommended' },
          { id: 'TSK-02', code: 'INTEGRITY-CHK', name: 'Database DBCC CHECKDB Consistency Audit', detail: 'Scans all database pages, allocations, and references', value: 'Clean (0 Errors)', status: 'Healthy' },
          { id: 'TSK-03', code: 'SHRINK-LOG', name: 'Shrink Transaction Log & Compact Storage', detail: 'Reclaims unused disk space from LDF transaction logs', value: 'Size: 18.4 MB', status: 'Ready' },
          { id: 'TSK-04', code: 'PURGE-ORPHANS', name: 'Audit Orphaned Drafts & Temporary Cache', detail: 'Cleans up browser draft cache and orphan rows', value: '0 Found', status: 'Ready' },
        ];
      case 'close_day':
        return [
          { id: 'CD-01', code: 'DAY-SALES', name: 'Total Sales Invoices Issued Today', detail: 'Cash & Credit Invoices billed today', value: '৳ 1,42,800', status: 'Audited' },
          { id: 'CD-02', code: 'DAY-EXP', name: 'Total Approved Expense Vouchers', detail: 'Petty cash, labour wages, fuel & bills', value: '৳ 38,400', status: 'Approved' },
          { id: 'CD-03', code: 'DAY-COL', name: 'Customer Cash & Bank Collections', detail: 'Direct payments against customer ledger', value: '৳ 95,000', status: 'Deposited' },
          { id: 'CD-04', code: 'DAY-NET', name: 'Estimated Net Cash Flow Today', detail: 'Collections minus cash expenses', value: '৳ 56,600', status: 'Balanced' },
        ];
      case 'about_xaf':
        return [
          { id: 'VER-01', code: 'VERSION', name: 'DevExpress eXpressApp Framework (XAF)', detail: 'Enterprise WinForms & Web Application v21.1.8', value: 'Licensed', status: 'Active' },
          { id: 'VER-02', code: 'DB-ENGINE', name: 'Microsoft SQL Server Express & LocalStorage', detail: 'SQLEXPRESS (Port: 1433, Enterprise Database)', value: 'Connected', status: 'Online' },
          { id: 'VER-03', code: 'SKIN-ENGINE', name: 'DevExpress Bezier & Vector Palette Engine', detail: 'Hardware-accelerated DirectX rendering with customized accents', value: 'DirectX 11', status: 'Enabled' },
          { id: 'VER-04', code: 'APP-MODULES', name: 'Business Modules Active', detail: 'Sales MDI, Purchases, 33 Account Heads, SQL PowerShell Backup', value: '6 Modules', status: 'Loaded' },
        ];
      case 'keyboard_shortcuts':
        return [
          { id: 'KEY-01', code: 'Ctrl + N', name: 'Create New Expense Voucher', detail: 'Opens the Voucher Entry modal from anywhere', value: 'Global', status: 'Active' },
          { id: 'KEY-02', code: 'Ctrl + P', name: 'Print Selected / Most Recent Voucher', detail: 'Opens Print Preview dialog or prints directly', value: 'Global', status: 'Active' },
          { id: 'KEY-03', code: 'F12', name: 'Perform Backup Now', detail: 'Navigates to SQL Backup view and runs automated script', value: 'Global', status: 'Active' },
          { id: 'KEY-04', code: 'Ctrl+Shift+F1', name: 'DevExpress Model Editor', detail: 'Opens XAF Application Model tree editor', value: 'Global', status: 'Active' },
          { id: 'KEY-05', code: 'Ctrl + Z / Ctrl + Y', name: 'Undo / Redo Voucher Operation', detail: 'Reverts or re-applies recent ledger modification', value: 'Global', status: 'Active' },
          { id: 'KEY-06', code: 'F5', name: 'Synchronize & Refresh Grid', detail: 'Refreshes data grids from database storage', value: 'Global', status: 'Active' },
          { id: 'KEY-07', code: 'Esc', name: 'Close Active Window / Clear Search', detail: 'Dismisses active popup window or clears find filter', value: 'Global', status: 'Active' },
        ];
      default:
        return [
          { id: 'ROW-01', code: 'REC-001', name: 'System Configuration Record 1', detail: 'Active record detail', value: 'Active', status: 'Normal' },
          { id: 'ROW-02', code: 'REC-002', name: 'System Configuration Record 2', detail: 'Secondary record detail', value: 'Verified', status: 'Normal' },
        ];
    }
  };

  // State for rows per entity with localStorage persistence
  const [rows, setRows] = useState<TableRow[]>([]);

  useEffect(() => {
    if (!type) return;
    const storageKey = `astgd_entity_${type}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setRows(JSON.parse(saved));
        return;
      } catch (e) {
        console.error('Failed to parse saved entity rows', e);
      }
    }
    const initial = getInitialRows(type);
    setRows(initial);
    localStorage.setItem(storageKey, JSON.stringify(initial));
    setFormData({});
    setSearchQuery('');
    setActiveSubTab('list');
  }, [type]);

  const saveRows = (newRows: TableRow[]) => {
    if (!type) return;
    setRows(newRows);
    localStorage.setItem(`astgd_entity_${type}`, JSON.stringify(newRows));
  };

  if (!isOpen || !type) return null;

  // Metadata per Type
  const getConfig = () => {
    switch (type) {
      case 'customer_details':
      case 'setup_customer':
        return {
          title: 'Customer Directory & Accounts (গ্রাহক তালিকা ও হিসাব)',
          icon: <Users className="w-4 h-4 text-emerald-500" />,
          description: 'Registered client accounts, contact phone numbers, credit limits, and outstanding ledger balances.',
          inputs: [
            { name: 'code', label: 'Customer Code', placeholder: 'e.g. CUST-006' },
            { name: 'name', label: 'Customer / Company Name', placeholder: 'e.g. Modern Glass & Aluminium' },
            { name: 'phone', label: 'Phone / Mobile No', placeholder: 'e.g. 01712-345678' },
            { name: 'address', label: 'Address / Area', placeholder: 'e.g. Uttara Sector 7, Dhaka' },
            { name: 'creditLimit', label: 'Credit Limit (৳)', placeholder: 'e.g. ৳ 50,000' },
          ]
        };
      case 'new_booking':
      case 'advance_booking':
      case 'booking_list':
        return {
          title: 'Advance Booking & Pre-Orders (অগ্রিম বুকিং অর্ডার)',
          icon: <Calendar className="w-4 h-4 text-teal-500" />,
          description: 'Track customer advance booking pre-orders, scheduled delivery dates, and advance deposit payments.',
          inputs: [
            { name: 'code', label: 'Booking Code', placeholder: 'e.g. BK-2026-04' },
            { name: 'name', label: 'Customer Name & Order Item', placeholder: 'e.g. Apex Interior (12mm Tempered Glass)' },
            { name: 'date', label: 'Delivery Target Date', type: 'date' },
            { name: 'advance', label: 'Advance Deposit Amount (৳)', placeholder: 'e.g. ৳ 20,000' },
            { name: 'notes', label: 'Specifications / Notes', placeholder: 'e.g. Edge polished with hole cutouts' },
          ]
        };
      case 'customer_payments':
        return {
          title: 'Customer Payment Collections (গ্রাহক জমা রসিদ)',
          icon: <DollarSign className="w-4 h-4 text-emerald-500" />,
          description: 'Post cash, cheque, bank transfer, and mobile payments received against customer accounts.',
          inputs: [
            { name: 'code', label: 'Money Receipt No', placeholder: 'e.g. RCT-1004' },
            { name: 'name', label: 'Customer Name', placeholder: 'e.g. Haji & Sons Enterprise' },
            { name: 'amount', label: 'Collection Amount (৳)', placeholder: 'e.g. ৳ 15,000' },
            { name: 'method', label: 'Payment Mode (Cash / Bank / bKash)', placeholder: 'e.g. Dutch-Bangla Bank' },
            { name: 'ref', label: 'Cheque / TrxID Reference', placeholder: 'e.g. Cheque #771239' },
          ]
        };
      case 'product_return':
      case 'product_return_list':
        return {
          title: 'Customer Product Returns (বিক্রয় ফেরত / ক্রেডিট নোট)',
          icon: <RotateCcw className="w-4 h-4 text-cyan-500" />,
          description: 'Process customer returns for defective or excess materials with ledger balance adjustment.',
          inputs: [
            { name: 'code', label: 'Return Slip No', placeholder: 'e.g. RET-03' },
            { name: 'name', label: 'Customer Name & Invoice Ref', placeholder: 'e.g. Mamun Thai (INV-32150)' },
            { name: 'reason', label: 'Return Reason & Item Description', placeholder: 'e.g. Wrong color anodizing' },
            { name: 'refund', label: 'Credit / Refund Amount (৳)', placeholder: 'e.g. ৳ 6,500' },
          ]
        };
      case 'dealer_details':
      case 'setup_dealer':
        return {
          title: 'Dealer & Supplier Directory (সরবরাহকারী / ডিলার তালিকা)',
          icon: <Building2 className="w-4 h-4 text-amber-500" />,
          description: 'Primary manufacturers, float glass plants, aluminium extruders, and hardware vendors.',
          inputs: [
            { name: 'code', label: 'Dealer Code', placeholder: 'e.g. DLR-05' },
            { name: 'name', label: 'Supplier / Dealer Company Name', placeholder: 'e.g. Nasir Glass Industries' },
            { name: 'phone', label: 'Contact Person & Mobile', placeholder: 'e.g. Engr. Tanvir • 01711-889911' },
            { name: 'address', label: 'Office / Plant Address', placeholder: 'e.g. Baridhara, Dhaka' },
            { name: 'balance', label: 'Current Payable Balance (৳)', placeholder: 'e.g. ৳ 80,000' },
          ]
        };
      case 'dealer_payments':
        return {
          title: 'Dealer Payments & Disbursements (ডিলার / মহাজন পরিশোধ)',
          icon: <DollarSign className="w-4 h-4 text-green-600" />,
          description: 'Disburse supplier payments with banking cheque numbers and ledger voucher tracking.',
          inputs: [
            { name: 'code', label: 'Payment Voucher No', placeholder: 'e.g. PV-2026-03' },
            { name: 'name', label: 'Supplier / Dealer Name', placeholder: 'e.g. PHP Float Glass Industries' },
            { name: 'amount', label: 'Disbursement Amount (৳)', placeholder: 'e.g. ৳ 100,000' },
            { name: 'ref', label: 'Bank Name & Cheque Number', placeholder: 'e.g. IBBL Cheque #441902' },
          ]
        };
      case 'return_to_dealer':
        return {
          title: 'Return Materials to Dealer (ডিলার ফেরত / ডেবিট নোট)',
          icon: <Truck className="w-4 h-4 text-rose-500" />,
          description: 'Return defective raw materials back to suppliers for credit note or replacement.',
          inputs: [
            { name: 'code', label: 'Debit Memo No', placeholder: 'e.g. VRET-03' },
            { name: 'name', label: 'Supplier Name & PO Number', placeholder: 'e.g. BD Thai Aluminium (PO-2026-095)' },
            { name: 'reason', label: 'Defect Description & Item Qty', placeholder: 'e.g. Scratched extrusion surface (4 Bars)' },
            { name: 'credit', label: 'Claim Value (৳)', placeholder: 'e.g. ৳ 9,200' },
          ]
        };
      case 'ledger_transfer':
        return {
          title: 'Internal Ledger Fund Transfers (জমা-খরচ তহবিল স্থানান্তর)',
          icon: <Scale className="w-4 h-4 text-purple-500" />,
          description: 'Transfer cash between registers, bank accounts, or petty cash imprest funds.',
          inputs: [
            { name: 'code', label: 'Transfer Voucher No', placeholder: 'e.g. TRF-04' },
            { name: 'name', label: 'Source Account → Target Account', placeholder: 'e.g. Cash Drawer → Dutch-Bangla Bank' },
            { name: 'amount', label: 'Transfer Amount (৳)', placeholder: 'e.g. ৳ 25,000' },
            { name: 'notes', label: 'Particulars / Reason', placeholder: 'e.g. Deposited afternoon sales collection' },
          ]
        };
      case 'sms_balance':
        return {
          title: 'SMS Gateway Gateway & Balance (এসএমএস গেটওয়ে ব্যালেন্স)',
          icon: <Phone className="w-4 h-4 text-amber-600" />,
          description: 'Monitor active SMS balance credits, sender masking IDs, and dispatch client notification alerts.',
          inputs: [
            { name: 'code', label: 'Gateway Identifier', placeholder: 'e.g. MASK-02' },
            { name: 'name', label: 'Gateway Provider Name', placeholder: 'e.g. Metronet SMS Cloud' },
            { name: 'balance', label: 'Remaining Credits', placeholder: 'e.g. 5,000 SMS' },
          ]
        };
      case 'current_promotion':
        return {
          title: 'Promotional Discounts & Campaigns (বিশেষ অফার ও কমিশন)',
          icon: <Megaphone className="w-4 h-4 text-orange-500" />,
          description: 'Manage active customer discount campaigns, seasonal promotional codes, and volume rebates.',
          inputs: [
            { name: 'code', label: 'Promo Coupon Code', placeholder: 'e.g. WINTER26' },
            { name: 'name', label: 'Campaign Title', placeholder: 'e.g. Winter Glazing Hardware Bundle' },
            { name: 'discount', label: 'Discount Rate / Amount', placeholder: 'e.g. 10% Off' },
            { name: 'validity', label: 'Validity Period', placeholder: 'e.g. Until 31 Dec 2026' },
          ]
        };
      case 'setup_products':
      case 'view_inventory':
        return {
          title: 'Product Catalog & Real-Time Stock (পণ্য তালিকা ও গুদাম স্টক)',
          icon: <Boxes className="w-4 h-4 text-cyan-600" />,
          description: 'Centralized master catalog of architectural glass, aluminium profiles, hardware, and stock levels.',
          inputs: [
            { name: 'code', label: 'Product SKU / Item Code', placeholder: 'e.g. GLS-005' },
            { name: 'name', label: 'Product Description / Model', placeholder: 'e.g. 10mm Clear Tempered Glass' },
            { name: 'category', label: 'Category & Unit', placeholder: 'e.g. Category • Unit' },
            { name: 'stock', label: 'Opening Stock Quantity', placeholder: 'e.g. Stock: 450' },
          ]
        };
      case 'setup_categories':
        return {
          title: 'Product Categories (পণ্য ক্যাটাগরি কনফিগারেশন)',
          icon: <FolderTree className="w-4 h-4 text-orange-600" />,
          description: 'Define master classification hierarchy for architectural supplies and materials.',
          inputs: [
            { name: 'code', label: 'Category Code', placeholder: 'e.g. CAT-ACC' },
            { name: 'name', label: 'Category Name', placeholder: 'e.g. Fasteners & Fixing Brackets' },
            { name: 'detail', label: 'Sub-categories / Scope', placeholder: 'e.g. Screws, anchors, corner connectors' },
          ]
        };
      case 'setup_units':
        return {
          title: 'Units of Measurement (পরিমাপের একক / UoM)',
          icon: <Ruler className="w-4 h-4 text-amber-600" />,
          description: 'Manage standard inventory conversion units (configurable in Setup).',
          inputs: [
            { name: 'code', label: 'Unit Symbol (Code)', placeholder: 'e.g. ROL' },
            { name: 'name', label: 'Unit Name (English & Bengali)', placeholder: 'e.g. Roll / রুল' },
            { name: 'detail', label: 'Description & Application', placeholder: 'e.g. Used for rubber gasket & wool pile' },
          ]
        };
      case 'setup_departments':
        return {
          title: 'Company Departments & Cost Centers (বিভাগ ও শাখা)',
          icon: <Briefcase className="w-4 h-4 text-rose-600" />,
          description: 'Operational departments, fabrication workshops, management, and cost center routing.',
          inputs: [
            { name: 'code', label: 'Department Code', placeholder: 'e.g. DEP-PRD' },
            { name: 'name', label: 'Department Name', placeholder: 'e.g. Anodizing & Powder Coating Shop' },
            { name: 'detail', label: 'Department Head / Location', placeholder: 'e.g. Supervisor: Arif Hossain • Plant Yard 3' },
          ]
        };
      case 'setup_warehouses':
      case 'store_transfers':
        return {
          title: 'Warehouses & Store Locations (গুদাম ও স্টোর ব্যবস্থাপনা)',
          icon: <Building2 className="w-4 h-4 text-amber-500" />,
          description: 'Primary factory warehouses, showroom godowns, and stock transfer depots.',
          inputs: [
            { name: 'code', label: 'Warehouse Code', placeholder: 'e.g. WH-CHITTAGONG' },
            { name: 'name', label: 'Warehouse Name', placeholder: 'e.g. Agrabad Port Depot Godown' },
            { name: 'detail', label: 'Location & Manager', placeholder: 'e.g. Agrabad C/A • Manager: Saiful Islam' },
          ]
        };
      case 'view_services':
        return {
          title: 'Maintenance & Technical Services (সার্ভিস ও মেরামত কাজ)',
          icon: <Tag className="w-4 h-4 text-blue-500" />,
          description: 'Warranty service requests, installation tickets, on-site repairs, and client service billing.',
          inputs: [
            { name: 'code', label: 'Service Ticket ID', placeholder: 'e.g. SRV-104' },
            { name: 'name', label: 'Service Particulars / Job Title', placeholder: 'e.g. Glass Door Pivot Hinges Overhaul' },
            { name: 'detail', label: 'Client Name & Technician', placeholder: 'e.g. Eastern Housing • Tech: Zahir' },
            { name: 'value', label: 'Service Charge (৳)', placeholder: 'e.g. ৳ 3,500' },
          ]
        };
      case 'admin_task':
        return {
          title: 'DevExpress SQL System & Admin Tasks (অ্যাডমিন মেইনটেন্যান্স)',
          icon: <ShieldCheck className="w-4 h-4 text-amber-500" />,
          description: 'Database health checks, index reorganization, storage vacuum, and ledger audit tools.',
        };
      case 'close_day':
        return {
          title: 'Daily Ledger Reconciliation & Day Close (দৈনিক হিসাব ক্লোজিং)',
          icon: <Clock className="w-4 h-4 text-emerald-500" />,
          description: 'Review total revenue, expenses, and cash-in-hand before finalizing the daily books of accounts.',
        };
      case 'about_xaf':
        return {
          title: 'About DevExpress XAF ERP System (সিস্টেম পরিচিতি)',
          icon: <HelpCircle className="w-4 h-4 text-blue-500" />,
          description: 'Technology @ HR ERP powered by DevExpress eXpressApp Framework (XAF) v21.1.',
        };
      case 'keyboard_shortcuts':
        return {
          title: 'Keyboard Shortcuts Reference (কীবোর্ড শর্টকাট)',
          icon: <Keyboard className="w-4 h-4 text-purple-500" />,
          description: 'Speed up your workflow using standard Windows and DevExpress shortcut key combinations.',
        };
      default:
        return {
          title: 'System Entity Manager',
          icon: <Layers className="w-4 h-4 text-blue-500" />,
          description: 'Manage ERP database records and master configurations.',
        };
    }
  };

  const config = getConfig();

  // Filtered rows by search
  const filteredRows = useMemo(() => {
    if (!searchQuery.trim()) return rows;
    const q = searchQuery.toLowerCase();
    return rows.filter(r => 
      r.name.toLowerCase().includes(q) ||
      r.code.toLowerCase().includes(q) ||
      r.detail.toLowerCase().includes(q) ||
      r.value.toLowerCase().includes(q)
    );
  }, [rows, searchQuery]);

  // Handle Add New Record
  const handleAddNewRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = formData.code || `ID-${Date.now().toString().slice(-4)}`;
    const newRow: TableRow = {
      id: newId,
      code: formData.code || `REF-${Math.floor(100 + Math.random() * 900)}`,
      name: formData.name || 'New Entity Record',
      detail: formData.phone || formData.address || formData.reason || formData.detail || formData.notes || `Added to ${activeDatabaseName}`,
      value: formData.creditLimit || formData.amount || formData.refund || formData.advance || formData.balance || formData.discount || formData.stock || formData.value || 'Active',
      status: 'Active',
      date: new Date().toISOString().split('T')[0]
    };

    const updated = [newRow, ...rows];
    saveRows(updated);
    setFormData({});
    setActiveSubTab('list');
    onNotify(`${newRow.name} (${newRow.code}) saved successfully to ${activeDatabaseName}.`);
  };

  // Handle Delete Record
  const handleDeleteRecord = (id: string) => {
    const updated = rows.filter(r => r.id !== id);
    saveRows(updated);
    onNotify('Record deleted from database.');
  };

  // Handle Export to CSV
  const handleExportCsv = () => {
    if (rows.length === 0) {
      onNotify('No records available to export.');
      return;
    }
    const headers = ['Code', 'Name', 'Detail', 'Value', 'Status'];
    const csvRows = rows.map(r => [
      `"${r.code}"`,
      `"${r.name}"`,
      `"${r.detail.replace(/"/g, '""')}"`,
      `"${r.value}"`,
      `"${r.status || 'Active'}"`
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...csvRows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${type}_${activeDatabaseName}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${rows.length} records to CSV.`);
  };

  // Special Action: Run Admin Task
  const handleRunAdminMaintenance = () => {
    setIsAdminTaskRunning(true);
    setAdminTaskLogs(['Starting SQL Server Maintenance Task Runner...']);
    setTimeout(() => {
      setAdminTaskLogs(prev => [...prev, 'Checking database integrity on [EnterpriseDB]... PASS']);
    }, 400);
    setTimeout(() => {
      setAdminTaskLogs(prev => [...prev, 'Rebuilding column indexes on ExpenseVouchers & SellInvoices... DONE']);
    }, 900);
    setTimeout(() => {
      setAdminTaskLogs(prev => [...prev, 'Optimizing transaction logs and browser storage cache... OK']);
    }, 1400);
    setTimeout(() => {
      setAdminTaskLogs(prev => [...prev, 'All maintenance routines completed successfully. Database 100% healthy.']);
      setIsAdminTaskRunning(false);
      onNotify('Database maintenance and indexing executed successfully.');
    }, 1800);
  };

  // Special Action: Send Test SMS
  const handleSendTestSms = () => {
    onNotify(`Test SMS successfully queued & sent to ${testSmsNumber} via Masking Gateway.`);
  };

  // Special Action: Finalize Day Close
  const handleFinalizeDayClose = () => {
    onNotify('Day Close Finalized: Daily ledger transactions reconciled and locked.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 select-none animate-in fade-in duration-150 font-sans">
      <div className="bg-white rounded-sm shadow-2xl border border-slate-400 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] text-xs">
        {/* Title Bar */}
        <div className="bg-slate-900 text-white px-3.5 py-2 flex items-center justify-between border-b border-slate-700 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {config.icon}
            <span className="font-semibold text-xs tracking-wide truncate">{config.title}</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Header & Subtabs */}
        <div className="bg-[#edf2f7] border-b border-slate-300 px-3 py-1.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveSubTab('list')}
              className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeSubTab === 'list'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>View List ({filteredRows.length})</span>
            </button>

            {config.inputs && config.inputs.length > 0 && (
              <button
                onClick={() => setActiveSubTab('create')}
                className={`px-3 py-1 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeSubTab === 'create'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-300'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New (নতুন এন্ট্রি)</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeSubTab === 'list' && (
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search records..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-44 pl-7 pr-2 py-1 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
              </div>
            )}
            <button
              onClick={handleExportCsv}
              className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-xs font-medium flex items-center gap-1 cursor-pointer shadow-2xs"
              title="Export table data to CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-3.5 overflow-y-auto flex-1 bg-slate-50 space-y-3">
          <p className="text-slate-500 text-[11px] leading-relaxed">
            {config.description}
          </p>

          {/* VIEW TAB: Table Data */}
          {activeSubTab === 'list' && (
            <div className="bg-white rounded border border-slate-300 shadow-2xs overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#e4ecf5] text-slate-700 font-semibold border-b border-slate-300 text-[11px]">
                  <tr>
                    <th className="p-2 border-r border-slate-200 w-28">Code / Ref</th>
                    <th className="p-2 border-r border-slate-200">Name / Particulars</th>
                    <th className="p-2 border-r border-slate-200">Details / Contact</th>
                    <th className="p-2 border-r border-slate-200 text-right w-36">Status / Balance</th>
                    <th className="p-2 text-center w-12">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11.5px]">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400">
                        No records match your query. Click "Add New" to insert a record.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr key={row.id} className="hover:bg-blue-50/50 transition-colors">
                        <td className="p-2 font-mono font-semibold text-blue-700 border-r border-slate-100">
                          {row.code}
                        </td>
                        <td className="p-2 font-semibold text-slate-900 border-r border-slate-100">
                          {row.name}
                        </td>
                        <td className="p-2 text-slate-600 border-r border-slate-100">
                          {row.detail}
                        </td>
                        <td className="p-2 text-right font-mono font-medium text-slate-800 border-r border-slate-100">
                          <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                            {row.value}
                          </span>
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => handleDeleteRecord(row.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete this record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* CREATE TAB: Input Form */}
          {activeSubTab === 'create' && config.inputs && (
            <form onSubmit={handleAddNewRecord} className="bg-white p-4 rounded border border-slate-300 shadow-2xs space-y-3">
              <div className="font-semibold text-xs text-slate-800 border-b border-slate-200 pb-1.5 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                <span>নতুন তথ্য এন্ট্রি (Add New Entry)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {config.inputs.map((field) => (
                  <div key={field.name} className={field.name === 'name' || field.name === 'detail' || field.name === 'notes' ? 'sm:col-span-2' : ''}>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      {field.label}
                    </label>
                    <input
                      type={field.type || 'text'}
                      placeholder={field.placeholder}
                      value={formData[field.name] || ''}
                      onChange={(e) =>
                        setFormData({ ...formData, [field.name]: e.target.value })
                      }
                      required={field.name === 'code' || field.name === 'name'}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('list')}
                  className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Record (সংরক্ষণ করুন)</span>
                </button>
              </div>
            </form>
          )}

          {/* Interactive Feature: Test SMS Sender if sms_balance */}
          {type === 'sms_balance' && (
            <div className="bg-amber-50 border border-amber-300 rounded p-3 text-slate-800 space-y-2 shadow-2xs">
              <div className="font-semibold text-xs text-amber-900 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5 text-amber-600" />
                <span>Send Real-Time Test SMS (পরীক্ষামূলক বার্তা পাঠান)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-slate-600 mb-0.5">Recipient Mobile</label>
                  <input
                    type="text"
                    value={testSmsNumber}
                    onChange={(e) => setTestSmsNumber(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-medium text-slate-600 mb-0.5">SMS Text Narration</label>
                  <input
                    type="text"
                    value={testSmsText}
                    onChange={(e) => setTestSmsText(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSendTestSms}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1 rounded font-semibold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Send Notification</span>
                </button>
              </div>
            </div>
          )}

          {/* Interactive Feature: Admin Task Runner if admin_task */}
          {type === 'admin_task' && (
            <div className="bg-slate-900 text-slate-200 rounded p-3 space-y-2 border border-slate-700 font-mono text-[11px]">
              <div className="flex items-center justify-between text-emerald-400 font-sans font-semibold text-xs border-b border-slate-800 pb-1">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>SQL Maintenance & Index Optimizer</span>
                </span>
                <button
                  onClick={handleRunAdminMaintenance}
                  disabled={isAdminTaskRunning}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs px-3 py-1 rounded font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${isAdminTaskRunning ? 'animate-spin' : ''}`} />
                  <span>{isAdminTaskRunning ? 'Executing Tasks...' : 'Execute Now'}</span>
                </button>
              </div>
              {adminTaskLogs.length > 0 ? (
                <div className="space-y-1 text-slate-300 pt-1">
                  {adminTaskLogs.map((log, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-slate-500">[{idx + 1}]</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-xs font-sans">
                  Click "Execute Now" to rebuild database indexes, check consistency, and reclaim log storage.
                </p>
              )}
            </div>
          )}

          {/* Interactive Feature: Close Day Reconciliation if close_day */}
          {type === 'close_day' && (
            <div className="bg-emerald-50 border border-emerald-300 rounded p-3 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-emerald-900">End of Day Ledger Balancing (দৈনিক হিসাব সমাপ্তি)</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Reconciling day entries for {new Date().toLocaleDateString('en-US')}. All voucher totals and customer payments match ledger registers.
                  </p>
                </div>
                <button
                  onClick={handleFinalizeDayClose}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Finalize & Close Day</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-300 px-3.5 py-2 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Status: <strong className="text-emerald-700">সক্রিয় ও সিঙ্কড (Online)</strong></span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer shadow-2xs"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};
