import React, { useState, useEffect } from 'react';
import { X, Settings, Check, Server, MessageSquare, FileText, Award, Sliders } from 'lucide-react';

interface ProgramSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export interface ProgramSettingsData {
  // Program Settings
  autoProductId: boolean;
  autoBarcodeInProducts: boolean;
  sellRecordAutomation: boolean;
  myBusiness: boolean;
  autoAddUniversalLedger: boolean;
  purchaseMemoStatus: string;
  invoiceStatus: string;
  profileUpon: string;
  processCanNotHaveDue: boolean;
  fromAddress: string;

  // SMS Settings
  smsApiConnectionString: string;
  smsInvoiceTemplate: string;
  smsPaymentTemplateBangla: string;
  enableSmsOnInvoice: boolean;
  enableSmsOnCustomerPayment: boolean;

  // Database Settings
  serverString: string;
  localServerString: string;

  // Report Settings
  printInvoiceOption: string;
  invoiceDisplayName: string;
  saleReturnReportDisplayName: string;
  receiptDisplayName: string;
  dealerLedgerDisplayName: string;
  cashHandOverReportName: string;
  iouTokenDisplayName: string;
  barcodeCountInTemplate: string;
  barcodePrintOption: string;

  // Reward Point
  enableGroupwiseReward: boolean;
  applyRewardCustomerGroupOnly: boolean;
  rewardPointPercentage: string;
  rewardInvoiceTotalOver: string;
  noRewardForDiscountedInvoice: boolean;
}

const DEFAULT_SETTINGS: ProgramSettingsData = {
  autoProductId: true,
  autoBarcodeInProducts: true,
  sellRecordAutomation: true,
  myBusiness: true,
  autoAddUniversalLedger: false,
  purchaseMemoStatus: 'Completed',
  invoiceStatus: 'Completed',
  profileUpon: 'Live',
  processCanNotHaveDue: true,
  fromAddress: 'Motijheel C/A, Dhaka-1000, Bangladesh',

  smsApiConnectionString: 'https://api.sms-bangladesh.com/v3/send?api_key=SECRET_KEY_BD_XAF',
  smsInvoiceTemplate: 'Invoice: [InvoiceNo], Date: [InvoiceDate], Customer: [CustomerName], Total: [TotalAmount], Paid: [PaidAmount], Due: [DueAmount]',
  smsPaymentTemplateBangla: 'Dear [CustomerName], we have received your payment of [PaidAmount]. Current due balance: [DueAmount]. Thank you.',
  enableSmsOnInvoice: true,
  enableSmsOnCustomerPayment: true,

  serverString: '192.168.1.150,1433; Initial Catalog=ERP_Enterprise; User Id=sa; Password=*****;',
  localServerString: '(localdb)\\MSSQLLocalDB; Initial Catalog=ERP_Local_Cache; Integrated Security=True;',

  printInvoiceOption: 'Do not print',
  invoiceDisplayName: 'Tax Invoice Report',
  saleReturnReportDisplayName: 'Product Return Small',
  receiptDisplayName: 'Payment/Receipt Part',
  dealerLedgerDisplayName: 'Dealer Ledger History',
  cashHandOverReportName: 'Cash Hand Over Report',
  iouTokenDisplayName: 'IOU Coupon',
  barcodeCountInTemplate: '1',
  barcodePrintOption: 'Print Barcode',

  enableGroupwiseReward: false,
  applyRewardCustomerGroupOnly: true,
  rewardPointPercentage: '1.00',
  rewardInvoiceTotalOver: '2000',
  noRewardForDiscountedInvoice: true,
};

export const ProgramSettingsModal: React.FC<ProgramSettingsModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<
    'program' | 'sms' | 'database' | 'report' | 'reward'
  >('program');

  const [settings, setSettings] = useState<ProgramSettingsData>(() => {
    const saved = localStorage.getItem('devexpress_program_settings');
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [testDbStatus, setTestDbStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setTestDbStatus(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    localStorage.setItem('devexpress_program_settings', JSON.stringify(settings));
    if (onNotify) {
      onNotify('Program settings saved successfully.');
    }
    onClose();
  };

  const handleTestConnection = () => {
    setTestDbStatus('Testing connection to SQL Server...');
    setTimeout(() => {
      setTestDbStatus('Connected successfully to database engine (Latency: 14ms).');
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 select-none animate-in fade-in duration-150">
      <div className="bg-white rounded-md shadow-2xl border border-slate-400 w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Windows / DevExpress Title Bar */}
        <div className="bg-slate-850 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700 shrink-0">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-xs tracking-wide">
              Eax Invoice Report : Program Settings
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex items-center bg-slate-100 border-b border-slate-300 px-3 pt-2 gap-1 text-xs shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('program')}
            className={`px-3 py-1.5 font-medium rounded-t-sm border-t-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'program'
                ? 'bg-white border-t-blue-600 text-blue-800 border-x border-slate-300 -mb-px font-semibold'
                : 'border-t-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Program Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('sms')}
            className={`px-3 py-1.5 font-medium rounded-t-sm border-t-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'sms'
                ? 'bg-white border-t-blue-600 text-blue-800 border-x border-slate-300 -mb-px font-semibold'
                : 'border-t-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>SMS Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`px-3 py-1.5 font-medium rounded-t-sm border-t-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'database'
                ? 'bg-white border-t-blue-600 text-blue-800 border-x border-slate-300 -mb-px font-semibold'
                : 'border-t-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>Database Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`px-3 py-1.5 font-medium rounded-t-sm border-t-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'report'
                ? 'bg-white border-t-blue-600 text-blue-800 border-x border-slate-300 -mb-px font-semibold'
                : 'border-t-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Report Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('reward')}
            className={`px-3 py-1.5 font-medium rounded-t-sm border-t-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'reward'
                ? 'bg-white border-t-blue-600 text-blue-800 border-x border-slate-300 -mb-px font-semibold'
                : 'border-t-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Reward Point</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto flex-1 text-xs text-slate-800 bg-slate-50/50">
          {/* TAB 1: PROGRAM SETTINGS */}
          {activeTab === 'program' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Left Checkboxes */}
                <div className="bg-white p-3 rounded border border-slate-200 space-y-2.5 shadow-2xs">
                  <h4 className="font-semibold text-slate-700 pb-1 border-b border-slate-100 text-[11px] uppercase tracking-wider">
                    Product & Ledger Rules
                  </h4>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoProductId}
                      onChange={(e) =>
                        setSettings({ ...settings, autoProductId: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Auto Product ID</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoBarcodeInProducts}
                      onChange={(e) =>
                        setSettings({ ...settings, autoBarcodeInProducts: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Auto Barcode Of In Products</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.sellRecordAutomation}
                      onChange={(e) =>
                        setSettings({ ...settings, sellRecordAutomation: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Sell Record Automation In Invoice</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.myBusiness}
                      onChange={(e) => setSettings({ ...settings, myBusiness: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>My Business Multi-Branch</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.autoAddUniversalLedger}
                      onChange={(e) =>
                        setSettings({ ...settings, autoAddUniversalLedger: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>Auto Add Universal Ledger</span>
                  </label>
                </div>

                {/* Middle Status Dropdowns */}
                <div className="bg-white p-3 rounded border border-slate-200 space-y-3 shadow-2xs">
                  <h4 className="font-semibold text-slate-700 pb-1 border-b border-slate-100 text-[11px] uppercase tracking-wider">
                    Default Status Workflow
                  </h4>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Purchase Memo Status
                    </label>
                    <select
                      value={settings.purchaseMemoStatus}
                      onChange={(e) =>
                        setSettings({ ...settings, purchaseMemoStatus: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Pending">Pending</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Invoice Status
                    </label>
                    <select
                      value={settings.invoiceStatus}
                      onChange={(e) =>
                        setSettings({ ...settings, invoiceStatus: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Approved">Approved</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Profile Upon
                    </label>
                    <select
                      value={settings.profileUpon}
                      onChange={(e) => setSettings({ ...settings, profileUpon: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                    >
                      <option value="Live">Live (Production)</option>
                      <option value="Staging">Staging (Testing)</option>
                    </select>
                  </div>
                </div>

                {/* Right Validation Checkboxes */}
                <div className="bg-white p-3 rounded border border-slate-200 space-y-2.5 shadow-2xs">
                  <h4 className="font-semibold text-slate-700 pb-1 border-b border-slate-100 text-[11px] uppercase tracking-wider">
                    Due Control & Permissions
                  </h4>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.processCanNotHaveDue}
                      onChange={(e) =>
                        setSettings({ ...settings, processCanNotHaveDue: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-semibold text-rose-700">Process Can Not Have Due</span>
                  </label>
                  <p className="text-[10px] text-slate-500 pl-5">
                    When enabled, sales invoices cannot be completed if payment mode leaves unpaid balance without credit approval.
                  </p>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      From Address (Header Narration)
                    </label>
                    <input
                      type="text"
                      value={settings.fromAddress}
                      onChange={(e) => setSettings({ ...settings, fromAddress: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SMS SETTINGS */}
          {activeTab === 'sms' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded border border-slate-200 space-y-3 shadow-2xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    SMSApi Connection String (HTTP Gateway Endpoint)
                  </label>
                  <input
                    type="text"
                    value={settings.smsApiConnectionString}
                    onChange={(e) =>
                      setSettings({ ...settings, smsApiConnectionString: e.target.value })
                    }
                    className="w-full font-mono bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                    placeholder="https://api.sms-provider.com/v1/send?token=..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-2 rounded border border-slate-200">
                    <input
                      type="checkbox"
                      checked={settings.enableSmsOnInvoice}
                      onChange={(e) =>
                        setSettings({ ...settings, enableSmsOnInvoice: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span className="font-medium">Enable SMS On Invoice Creation</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer bg-slate-50 p-2 rounded border border-slate-200">
                    <input
                      type="checkbox"
                      checked={settings.enableSmsOnCustomerPayment}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          enableSmsOnCustomerPayment: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span className="font-medium">Enable SMS On Customer Payment</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    SMS Text for Invoice: Merge Fields [InvoiceNo], [InvoiceDate], [CustomerName], [TotalAmount], [DueAmount]
                  </label>
                  <textarea
                    rows={2}
                    value={settings.smsInvoiceTemplate}
                    onChange={(e) =>
                      setSettings({ ...settings, smsInvoiceTemplate: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    SMS Text for Customer Payment (Bangla) [Merge Fields: PaidAmount, DueAmount, CustomerName, Date]
                  </label>
                  <textarea
                    rows={2}
                    value={settings.smsPaymentTemplateBangla}
                    onChange={(e) =>
                      setSettings({ ...settings, smsPaymentTemplateBangla: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DATABASE SETTINGS */}
          {activeTab === 'database' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded border border-slate-200 space-y-4 shadow-2xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-blue-600" />
                    <span>Server String (Production SQL Server Connection)</span>
                  </label>
                  <input
                    type="text"
                    value={settings.serverString}
                    onChange={(e) => setSettings({ ...settings, serverString: e.target.value })}
                    className="w-full font-mono bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-slate-500" />
                    <span>Local Server String (LocalDB / Replication Cache)</span>
                  </label>
                  <input
                    type="text"
                    value={settings.localServerString}
                    onChange={(e) =>
                      setSettings({ ...settings, localServerString: e.target.value })
                    }
                    className="w-full font-mono bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-xs cursor-pointer shadow-xs transition-colors"
                  >
                    Test Connection
                  </button>
                  {testDbStatus && (
                    <span className="text-[11px] text-emerald-700 font-medium">
                      {testDbStatus}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: REPORT SETTINGS */}
          {activeTab === 'report' && (
            <div className="bg-white p-4 rounded border border-slate-200 space-y-3 shadow-2xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Print Invoice Option
                  </label>
                  <select
                    value={settings.printInvoiceOption}
                    onChange={(e) =>
                      setSettings({ ...settings, printInvoiceOption: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  >
                    <option value="Do not print">Do not print</option>
                    <option value="Direct to printer">Direct to printer</option>
                    <option value="Preview first">Preview first</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Invoice Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.invoiceDisplayName}
                    onChange={(e) =>
                      setSettings({ ...settings, invoiceDisplayName: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Sale Return Report Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.saleReturnReportDisplayName}
                    onChange={(e) =>
                      setSettings({ ...settings, saleReturnReportDisplayName: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Receipt Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.receiptDisplayName}
                    onChange={(e) =>
                      setSettings({ ...settings, receiptDisplayName: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Dealer Ledger Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.dealerLedgerDisplayName}
                    onChange={(e) =>
                      setSettings({ ...settings, dealerLedgerDisplayName: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Cash Hand Over Report Name
                  </label>
                  <input
                    type="text"
                    value={settings.cashHandOverReportName}
                    onChange={(e) =>
                      setSettings({ ...settings, cashHandOverReportName: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    IOU / Token Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.iouTokenDisplayName}
                    onChange={(e) =>
                      setSettings({ ...settings, iouTokenDisplayName: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Barcode Count In Template
                  </label>
                  <input
                    type="text"
                    value={settings.barcodeCountInTemplate}
                    onChange={(e) =>
                      setSettings({ ...settings, barcodeCountInTemplate: e.target.value })
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REWARD POINT */}
          {activeTab === 'reward' && (
            <div className="bg-white p-4 rounded border border-slate-200 space-y-4 shadow-2xs">
              <div className="space-y-2 pb-3 border-b border-slate-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableGroupwiseReward}
                    onChange={(e) =>
                      setSettings({ ...settings, enableGroupwiseReward: e.target.checked })
                    }
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="font-semibold text-slate-700">
                    Enable Groupwise Reward Settings
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer pl-6">
                  <input
                    type="checkbox"
                    checked={settings.applyRewardCustomerGroupOnly}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        applyRewardCustomerGroupOnly: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>Apply Reward For Customer Group Only</span>
                </label>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-slate-700 text-xs">
                  Non-Groupwise Reward Settings
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Reward Point Percentage (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={settings.rewardPointPercentage}
                      onChange={(e) =>
                        setSettings({ ...settings, rewardPointPercentage: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Reward For Invoice Total Over (৳)
                    </label>
                    <input
                      type="number"
                      value={settings.rewardInvoiceTotalOver}
                      onChange={(e) =>
                        setSettings({ ...settings, rewardInvoiceTotalOver: e.target.value })
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={settings.noRewardForDiscountedInvoice}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        noRewardForDiscountedInvoice: e.target.checked,
                      })
                    }
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="font-medium text-slate-700">
                    No Reward For Discounted Invoice
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-300 px-4 py-2.5 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-200 text-xs font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>OK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
