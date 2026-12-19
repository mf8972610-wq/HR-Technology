import React, { useState } from 'react';
import { 
  X, 
  Save, 
  Search, 
  ChevronRight, 
  ChevronDown, 
  Folder, 
  FileCode2, 
  Sliders, 
  Eye, 
  Layers, 
  Check, 
  Globe
} from 'lucide-react';

interface ModelEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

interface ViewConfig {
  id: string;
  caption: string;
  modelClass: string;
  allowEdit: boolean;
  allowDelete: boolean;
  allowNew: boolean;
  showAutoFilterRow: boolean;
  showFindPanel: boolean;
  masterDetailView: string;
  filter: string;
  dataAccessMode: string;
  newItemRowPosition: 'None' | 'Top' | 'Bottom';
}

const DEFAULT_VIEWS: Record<string, ViewConfig> = {
  SellInvoice_DetailView_Custom: {
    id: 'SellInvoice_DetailView_Custom',
    caption: 'Sell Invoice Detail Custom',
    modelClass: 'ASTGDBusinessManagement.Module.SellInvoice',
    allowEdit: true,
    allowDelete: false,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: false,
    masterDetailView: 'SellInvoice_DetailView',
    filter: '',
    dataAccessMode: 'Server',
    newItemRowPosition: 'None',
  },
  SellRecord_ListView: {
    id: 'SellRecord_ListView',
    caption: 'Sell Records List View',
    modelClass: 'ASTGDBusinessManagement.Module.SellRecord',
    allowEdit: false,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'SellRecord_DetailView',
    filter: '',
    dataAccessMode: 'Server',
    newItemRowPosition: 'None',
  },
  SellInvoice_ListView: {
    id: 'SellInvoice_ListView',
    caption: 'Sell Invoice List View',
    modelClass: 'ASTGDBusinessManagement.Module.SellInvoice',
    allowEdit: false,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'SellInvoice_DetailView',
    filter: '',
    dataAccessMode: 'Server',
    newItemRowPosition: 'None',
  },
  Products_ListView_SellRecords: {
    id: 'Products_ListView_SellRecords',
    caption: 'Products List View (Sell Records)',
    modelClass: 'ASTGDBusinessManagement.Module.Products',
    allowEdit: true,
    allowDelete: false,
    allowNew: false,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'Products_DetailView',
    filter: '[ItemType] = #ReturnsOrServices',
    dataAccessMode: 'Server',
    newItemRowPosition: 'None',
  },
  PurchaseMemo_ListView: {
    id: 'PurchaseMemo_ListView',
    caption: 'Purchase Memo Records',
    modelClass: 'ASTGDBusinessManagement.Module.BuyRecords',
    allowEdit: false,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'PurchaseMemo_DetailView',
    filter: '',
    dataAccessMode: 'Server',
    newItemRowPosition: 'None',
  },
  Products_ListView: {
    id: 'Products_ListView',
    caption: 'Products & Services',
    modelClass: 'ASTGD.BusinessManagement.Module.Products',
    allowEdit: false,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'Products_DetailView',
    filter: '[ItemType] = #ReturnsOrServices',
    dataAccessMode: 'Server',
    newItemRowPosition: 'Bottom',
  },
  Voucher_ListView: {
    id: 'Voucher_ListView',
    caption: 'Expense Vouchers Ledger',
    modelClass: 'ASTGD.BusinessManagement.Module.ExpenseVouchers',
    allowEdit: true,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'Voucher_DetailView',
    filter: '[Status] = Approved',
    dataAccessMode: 'InstantFeedback',
    newItemRowPosition: 'Top',
  },
  CustomerPayment_ListView: {
    id: 'CustomerPayment_ListView',
    caption: 'Customer Payments',
    modelClass: 'ASTGD.BusinessManagement.Module.CustomerPayments',
    allowEdit: false,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'CustomerPayment_DataView',
    filter: '',
    dataAccessMode: 'Server',
    newItemRowPosition: 'Bottom',
  },
  Dealer_Transactions_ListView: {
    id: 'Dealer_Transactions_ListView',
    caption: 'Dealer Transactions',
    modelClass: 'ASTGD.BusinessManagement.Module.DealerTransactions',
    allowEdit: false,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'Dealer_Transactions_DetailView',
    filter: '',
    dataAccessMode: 'Server',
    newItemRowPosition: 'Bottom',
  },
  Warehouses_ListView: {
    id: 'Warehouses_ListView',
    caption: 'Store Warehouses',
    modelClass: 'ASTGD.BusinessManagement.Module.Warehouses',
    allowEdit: true,
    allowDelete: true,
    allowNew: true,
    showAutoFilterRow: true,
    showFindPanel: true,
    masterDetailView: 'Warehouses_DetailView',
    filter: '',
    dataAccessMode: 'Client',
    newItemRowPosition: 'Bottom',
  },
};

export const ModelEditorModal: React.FC<ModelEditorModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const [selectedViewId, setSelectedViewId] = useState<string>('Products_ListView');
  const [viewsConfig, setViewsConfig] = useState<Record<string, ViewConfig>>(DEFAULT_VIEWS);
  const [searchFilter, setSearchFilter] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    new Set(['Views', 'Products_ListView'])
  );

  if (!isOpen) return null;

  const toggleNode = (node: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(node)) {
        next.delete(node);
      } else {
        next.add(node);
      }
      return next;
    });
  };

  const currentConfig = viewsConfig[selectedViewId] || viewsConfig['Products_ListView'];

  const updateField = (field: keyof ViewConfig, value: any) => {
    setViewsConfig((prev) => ({
      ...prev,
      [selectedViewId]: {
        ...prev[selectedViewId],
        [field]: value,
      },
    }));
  };

  const handleSave = () => {
    if (onNotify) {
      onNotify(`DevExpress XAF Model saved for ${selectedViewId}.`);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 select-none animate-in fade-in duration-150">
      <div className="bg-white rounded-md shadow-2xl border border-slate-400 w-full max-w-5xl overflow-hidden flex flex-col h-[85vh]">
        {/* Title Bar */}
        <div className="bg-slate-850 text-white px-4 py-2 flex items-center justify-between border-b border-slate-700 shrink-0">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-xs tracking-wide">
              ModelEditor.xafml - DevExpress eXpressApp Framework (XAF)
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* DevExpress Ribbon / Toolstrip Bar */}
        <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 flex flex-wrap items-center justify-between text-xs shrink-0 gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-1 bg-white hover:bg-blue-50 border border-slate-300 hover:border-blue-400 text-blue-800 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer shadow-2xs"
            >
              <Save className="w-3.5 h-3.5 text-blue-600" />
              <span>Save Model</span>
            </button>

            <div className="h-4 w-px bg-slate-300 mx-1" />

            <div className="flex items-center gap-1.5 text-slate-700">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-medium">Language:</span>
              <span className="bg-white border border-slate-300 px-2 py-0.5 rounded text-[11px] font-mono">
                (Default language)
              </span>
            </div>

            <button className="text-slate-600 hover:text-slate-900 px-2 py-0.5 rounded hover:bg-slate-200">
              Localization
            </button>
            <button className="text-slate-600 hover:text-slate-900 px-2 py-0.5 rounded hover:bg-slate-200">
              Show Links
            </button>
            <button className="text-slate-600 hover:text-slate-900 px-2 py-0.5 rounded hover:bg-slate-200">
              Loaded Modules
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1.5" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search nodes..."
                className="bg-white border border-slate-300 rounded pl-7 pr-2 py-1 text-xs text-slate-800 focus:outline-none focus:border-blue-500 w-44"
              />
            </div>
            <button className="text-slate-600 hover:text-slate-900 px-2 py-0.5 rounded text-[11px] hover:bg-slate-200">
              Show Unusable Data
            </button>
          </div>
        </div>

        {/* Main Split Area (Tree on Left, Property Grid on Right) */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left TreeView */}
          <div className="w-80 bg-white border-r border-slate-300 flex flex-col shrink-0 overflow-y-auto font-mono text-[11px] text-slate-800 p-2 select-none">
            <div className="font-sans font-bold text-slate-500 text-[10px] uppercase px-1 py-1 mb-1 tracking-wider">
              Application Model Hierarchy
            </div>

            {/* Root items */}
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer text-slate-700">
                <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Application</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer text-slate-700">
                <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Localization</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer text-slate-700">
                <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>NavigationItems</span>
              </div>

              {/* Views Group */}
              <div>
                <div
                  onClick={() => toggleNode('Views')}
                  className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer font-bold text-blue-900"
                >
                  {expandedNodes.has('Views') ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                  <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Views</span>
                </div>

                {expandedNodes.has('Views') && (
                  <div className="pl-4 space-y-0.5 border-l border-slate-200 ml-3 mt-0.5">
                    {Object.keys(viewsConfig).map((viewId) => {
                      const isSelected = selectedViewId === viewId;
                      return (
                        <div key={viewId}>
                          <div
                            onClick={() => {
                              setSelectedViewId(viewId);
                              toggleNode(viewId);
                            }}
                            className={`flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-600 text-white font-bold'
                                : 'hover:bg-slate-100 text-slate-800'
                            }`}
                          >
                            <FileCode2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-white' : 'text-blue-500'
                              }`}
                            />
                            <span className="truncate">{viewId}</span>
                          </div>

                          {/* Child nodes for selected view */}
                          {expandedNodes.has(viewId) && (
                            <div className="pl-5 space-y-0.5 border-l border-blue-200 ml-3 text-[10px] text-slate-600">
                              <div className="hover:text-blue-700 cursor-pointer py-0.5">Columns</div>
                              <div className="hover:text-blue-700 cursor-pointer py-0.5">Layout</div>
                              <div className="hover:text-blue-700 cursor-pointer py-0.5">Splitters</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer text-slate-700">
                <Folder className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Options</span>
              </div>
            </div>
          </div>

          {/* Right DevExpress Property Grid */}
          <div className="flex-1 bg-slate-50/50 flex flex-col overflow-y-auto p-4 text-xs text-slate-800">
            <div className="bg-white rounded border border-slate-300 shadow-2xs overflow-hidden">
              <div className="bg-slate-100 px-3 py-2 border-b border-slate-300 flex items-center justify-between font-semibold text-slate-700 text-[11px] uppercase tracking-wider">
                <span>View Node Properties: {currentConfig.id}</span>
                <span className="text-[10px] text-blue-700 font-mono normal-case">
                  Member of Interface: DevExpress.ExpressApp.Model.IModelListView
                </span>
              </div>

              <table className="w-full text-left text-xs border-collapse">
                <tbody>
                  {/* Category: Identification */}
                  <tr className="bg-slate-100/70 border-b border-slate-200">
                    <td colSpan={2} className="px-3 py-1 font-bold text-[10px] text-slate-600 uppercase tracking-wider">
                      Identification & Caption
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 w-1/3 bg-slate-50/60 border-r border-slate-200">
                      Caption
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={currentConfig.caption}
                        onChange={(e) => updateField('caption', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      ModelClass
                    </td>
                    <td className="px-3 py-1.5 font-mono text-[11px] text-slate-700">
                      {currentConfig.modelClass}
                    </td>
                  </tr>

                  {/* Category: Behavior / Grid Operations */}
                  <tr className="bg-slate-100/70 border-b border-slate-200">
                    <td colSpan={2} className="px-3 py-1 font-bold text-[10px] text-slate-600 uppercase tracking-wider">
                      Behavior & Grid Features
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      AllowEdit
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        value={String(currentConfig.allowEdit)}
                        onChange={(e) => updateField('allowEdit', e.target.value === 'true')}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      AllowDelete
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        value={String(currentConfig.allowDelete)}
                        onChange={(e) => updateField('allowDelete', e.target.value === 'true')}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      ShowAutoFilterRow
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        value={String(currentConfig.showAutoFilterRow)}
                        onChange={(e) =>
                          updateField('showAutoFilterRow', e.target.value === 'true')
                        }
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-semibold text-blue-700"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      ShowFindPanel
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        value={String(currentConfig.showFindPanel)}
                        onChange={(e) => updateField('showFindPanel', e.target.value === 'true')}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono font-semibold text-blue-700"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      NewItemRowPosition
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        value={currentConfig.newItemRowPosition}
                        onChange={(e) =>
                          updateField('newItemRowPosition', e.target.value as any)
                        }
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                      >
                        <option value="Top">Top</option>
                        <option value="Bottom">Bottom</option>
                        <option value="None">None</option>
                      </select>
                    </td>
                  </tr>

                  {/* Category: Data Query & Filtering */}
                  <tr className="bg-slate-100/70 border-b border-slate-200">
                    <td colSpan={2} className="px-3 py-1 font-bold text-[10px] text-slate-600 uppercase tracking-wider">
                      Data Access & Master-Detail
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      MasterDetailView
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={currentConfig.masterDetailView}
                        onChange={(e) => updateField('masterDetailView', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      DataAccessMode
                    </td>
                    <td className="px-3 py-1.5">
                      <select
                        value={currentConfig.dataAccessMode}
                        onChange={(e) => updateField('dataAccessMode', e.target.value)}
                        className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                      >
                        <option value="Server">Server</option>
                        <option value="InstantFeedback">InstantFeedback (High Performance)</option>
                        <option value="Client">Client</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-600 bg-slate-50/60 border-r border-slate-200">
                      Criteria / Filter
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="text"
                        value={currentConfig.filter}
                        onChange={(e) => updateField('filter', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-blue-800"
                        placeholder="e.g. [Status] = Approved"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-[11px] text-blue-900 flex items-start gap-2">
              <Eye className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <strong>DevExpress Model View Customization:</strong> Changes applied here reflect into DevExpress ListView layout settings, filter rows, find panels, and master-detail split views.
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 border-t border-slate-300 px-4 py-2 flex items-center justify-end gap-2 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-200 text-xs font-medium cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
