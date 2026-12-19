import React, { useState } from 'react';
import { 
  Home,
  RotateCcw,
  ShoppingCart,
  DollarSign,
  Shield,
  Layers,
  Settings,
  Warehouse,
  BookOpen,
  Boxes,
  Lock,
  ChevronRight, 
  ChevronDown,
  ChevronLeft,
  Database,
  FolderClosed,
  FolderOpen
} from 'lucide-react';
import { ActiveTab, DatabaseConfig } from '../types';

interface SidebarNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  voucherCount: number;
  activeDb: DatabaseConfig;
  databases: DatabaseConfig[];
  onSelectDb: (db: DatabaseConfig) => void;
  onOpenDbManager: () => void;
  totalExpenses: number;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  onOpenAction?: (action: string) => void;
}

interface NavTreeNode {
  id: string;
  label: string;
  tab?: ActiveTab;
  action?: string;
  icon: React.ReactNode;
  badge?: string | number;
  children?: { id: string; label: string; tab?: ActiveTab; action?: string }[];
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  setActiveTab,
  voucherCount,
  activeDb,
  databases,
  onSelectDb,
  onOpenDbManager,
  totalExpenses,
  isCollapsed,
  setIsCollapsed,
  onOpenAction,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(['home', 'sales', 'purchase', 'miscellaneous', 'setup'])
  );

  const toggleNode = (id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Exactly matching navigation tree from 0:00 - 0:08 in the video:
  // Home, Customer Return, Default, Purchase, Sales, System Admin, Miscellaneous, Setup, Warehouses, Ledgers, Production, Products & Services, Security & Roles
  const NAV_TREE: NavTreeNode[] = [
    {
      id: 'home',
      label: 'Home',
      tab: 'dashboard',
      icon: <Home className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
    },
    {
      id: 'customer_return',
      label: 'Customer Return',
      action: 'product_return',
      icon: <RotateCcw className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
      children: [
        { id: 'cr_new', label: 'New Product Return', action: 'product_return' },
        { id: 'cr_list', label: 'Product Return List', action: 'product_return' },
      ],
    },
    {
      id: 'default',
      label: 'Default (Vouchers)',
      tab: 'vouchers',
      badge: voucherCount,
      icon: <Layers className="w-3.5 h-3.5 text-blue-400 shrink-0" />,
    },
    {
      id: 'purchase',
      label: 'Purchase',
      tab: 'purchases',
      icon: <ShoppingCart className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
      children: [
        { id: 'pur_memo', label: 'New Purchase Memo', tab: 'purchases' },
        { id: 'pur_list', label: 'Memo List', tab: 'purchases' },
        { id: 'pur_dealer', label: 'Dealer Details', action: 'dealer_details' },
      ],
    },
    {
      id: 'sales',
      label: 'Sales',
      tab: 'sales',
      icon: <DollarSign className="w-3.5 h-3.5 text-teal-400 shrink-0" />,
      children: [
        { id: 'sl_credit', label: 'Create Credit Invoice', tab: 'sales', action: 'open_sell_invoice_detail' },
        { id: 'sl_cust', label: 'Customer', action: 'customer_details' },
        { id: 'sl_invoicelist', label: 'Invoice List', tab: 'sales', action: 'open_sell_invoice' },
        { id: 'sl_all_invoice', label: 'All Sell Invoice', tab: 'sales', action: 'open_sell_invoice' },
        { id: 'sl_today_invoice', label: 'Sell Invoice Today', tab: 'sales', action: 'open_sell_invoice' },
        { id: 'sl_customer_list', label: 'Customer List', action: 'customer_details' },
        { id: 'sl_new_payment', label: 'New Customer Payment', action: 'customer_payments' },
        { id: 'sl_payments', label: 'Customer Payments', action: 'customer_payments' },
        { id: 'sl_adv_booking', label: 'Advance Booking', action: 'advance_booking' },
        { id: 'sl_adv_lines', label: 'Advance Booking Lines', action: 'advance_booking' },
        { id: 'sl_sell_records', label: 'View Sell Records', tab: 'sales', action: 'open_sell_records' },
      ],
    },
    {
      id: 'system_admin',
      label: 'System Admin',
      action: 'program_settings',
      icon: <Shield className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
      children: [
        { id: 'sa_prog', label: 'Program Settings', action: 'program_settings' },
        { id: 'sa_model', label: 'Model Editor (XAF)', action: 'model_editor' },
        { id: 'sa_backup', label: 'PowerShell Backup', tab: 'sqlBackup' },
      ],
    },
    {
      id: 'miscellaneous',
      label: 'Miscellaneous',
      tab: 'chartOfAccounts',
      icon: <Layers className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
      children: [
        { id: 'misc_head', label: 'Manage Expense Head (COA)', tab: 'chartOfAccounts' },
        { id: 'misc_transfer', label: 'Ledger Transfer', action: 'ledger_transfer' },
        { id: 'misc_sms', label: 'Check SMS Balance', action: 'sms_balance' },
      ],
    },
    {
      id: 'setup',
      label: 'Setup',
      action: 'setup_products',
      icon: <Settings className="w-3.5 h-3.5 text-orange-400 shrink-0" />,
      children: [
        { id: 'set_prod', label: 'New Products', action: 'setup_products' },
        { id: 'set_cat', label: 'Categories', action: 'setup_categories' },
        { id: 'set_units', label: 'Units', action: 'setup_units' },
        { id: 'set_dept', label: 'Departments', action: 'setup_departments' },
      ],
    },
    {
      id: 'warehouses',
      label: 'Warehouses',
      action: 'setup_warehouses',
      icon: <Warehouse className="w-3.5 h-3.5 text-amber-300 shrink-0" />,
    },
    {
      id: 'ledgers',
      label: 'Ledgers',
      tab: 'reports',
      icon: <BookOpen className="w-3.5 h-3.5 text-blue-300 shrink-0" />,
    },
    {
      id: 'production',
      label: 'Production',
      action: 'view_inventory',
      icon: <Boxes className="w-3.5 h-3.5 text-emerald-300 shrink-0" />,
    },
    {
      id: 'products_services',
      label: 'Products & Services',
      action: 'view_services',
      icon: <Boxes className="w-3.5 h-3.5 text-cyan-300 shrink-0" />,
    },
    {
      id: 'security_roles',
      label: 'Security & Roles',
      action: 'program_settings',
      icon: <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
    },
  ];

  if (isCollapsed) {
    return (
      <aside className="w-10 bg-slate-800 text-slate-300 border-r border-slate-700 flex flex-col items-center py-2 gap-3 transition-all select-none">
        <button
          onClick={() => setIsCollapsed(false)}
          title="Expand Navigation Pane"
          className="p-1.5 hover:bg-slate-700 rounded text-slate-300 hover:text-white cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="w-6 h-[1px] bg-slate-700 my-1" />

        <button
          onClick={() => setActiveTab('dashboard')}
          title="Home Dashboard"
          className={`p-2 rounded cursor-pointer ${
            activeTab === 'dashboard' ? 'bg-amber-600 text-white' : 'hover:bg-slate-700'
          }`}
        >
          <Home className="w-4 h-4" />
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          title="Sales"
          className={`p-2 rounded cursor-pointer ${
            activeTab === 'sales' ? 'bg-teal-600 text-white' : 'hover:bg-slate-700'
          }`}
        >
          <DollarSign className="w-4 h-4" />
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          title="Purchase"
          className={`p-2 rounded cursor-pointer ${
            activeTab === 'purchases' ? 'bg-green-600 text-white' : 'hover:bg-slate-700'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
        </button>

        <button
          onClick={() => setActiveTab('vouchers')}
          title="Expense Vouchers"
          className={`p-2 rounded cursor-pointer ${
            activeTab === 'vouchers' ? 'bg-blue-600 text-white' : 'hover:bg-slate-700'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>

        <button
          onClick={() => setActiveTab('chartOfAccounts')}
          title="33 Account Heads"
          className={`p-2 rounded cursor-pointer ${
            activeTab === 'chartOfAccounts' ? 'bg-blue-600 text-white' : 'hover:bg-slate-700'
          }`}
        >
          <BookOpen className="w-4 h-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-60 bg-slate-800 text-slate-200 border-r border-slate-700 flex flex-col justify-between select-none text-xs transition-all shadow-md">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navigation Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700 bg-slate-850 shrink-0">
          <div className="flex items-center gap-1.5 font-semibold text-slate-100 uppercase tracking-wider text-[11px]">
            <FolderClosed className="w-3.5 h-3.5 text-amber-400" />
            <span>Navigation</span>
          </div>
          <button
            onClick={() => setIsCollapsed(true)}
            title="Collapse Navigation"
            className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tree Menu */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {NAV_TREE.map((node) => {
            const hasChildren = Boolean(node.children && node.children.length > 0);
            const isExpanded = expandedNodes.has(node.id);
            const isActive = node.tab && activeTab === node.tab;

            return (
              <div key={node.id} className="text-xs">
                <div
                  onClick={() => {
                    if (node.tab) {
                      setActiveTab(node.tab);
                    } else if (node.action && onOpenAction) {
                      onOpenAction(node.action);
                    }
                    if (hasChildren) {
                      toggleNode(node.id);
                    }
                  }}
                  className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {hasChildren ? (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleNode(node.id);
                        }}
                        className="text-slate-400 hover:text-white p-0.5"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-3 h-3 shrink-0" />
                        ) : (
                          <ChevronRight className="w-3 h-3 shrink-0" />
                        )}
                      </span>
                    ) : (
                      <span className="w-4" />
                    )}
                    {node.icon}
                    <span className="truncate">{node.label}</span>
                  </div>

                  {node.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isActive ? 'bg-blue-800 text-white' : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {node.badge}
                    </span>
                  )}
                </div>

                {/* Sub items */}
                {hasChildren && isExpanded && (
                  <div className="pl-6 pr-1 space-y-0.5 border-l border-slate-700/80 ml-3.5 my-0.5">
                    {node.children!.map((child) => {
                      const isChildActive = child.tab && activeTab === child.tab;
                      return (
                        <div
                          key={child.id}
                          onClick={() => {
                            if (child.tab) setActiveTab(child.tab);
                            if (child.action && onOpenAction) onOpenAction(child.action);
                          }}
                          className={`px-2 py-1 rounded cursor-pointer text-[11px] truncate transition-colors ${
                            isChildActive
                              ? 'bg-blue-600/80 text-white font-medium'
                              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-700/50'
                          }`}
                        >
                          {child.label}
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

      {/* Sidebar Footer: Active SQL Database Selector */}
      <div className="p-2.5 bg-slate-850 border-t border-slate-700 shrink-0">
        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
          <span className="flex items-center gap-1 font-medium">
            <Database className="w-3 h-3 text-emerald-400" />
            SQL Catalog:
          </span>
          <button
            onClick={onOpenDbManager}
            className="text-blue-400 hover:text-blue-300 underline text-[10px] cursor-pointer"
          >
            Switch
          </button>
        </div>

        <select
          value={activeDb.id}
          onChange={(e) => {
            const selected = databases.find((d) => d.id === e.target.value);
            if (selected) onSelectDb(selected);
          }}
          className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-medium focus:outline-none focus:border-blue-500 cursor-pointer"
        >
          {databases.map((db) => (
            <option key={db.id} value={db.id}>
              {db.catalog} ({db.name})
            </option>
          ))}
        </select>
        <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
          <span>Server: {activeDb.server}</span>
          <span className="text-emerald-400 font-mono font-medium">● Connected</span>
        </div>
      </div>
    </aside>
  );
};
