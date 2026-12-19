import React from 'react';
import { X, Check, FileText, ToggleLeft, ToggleRight } from 'lucide-react';
import { PdfTemplateConfig } from '../types';

interface PdfTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PdfTemplateConfig;
  onUpdateConfig: (newConfig: PdfTemplateConfig) => void;
  onPrint: () => void;
}

export const PdfTemplateModal: React.FC<PdfTemplateModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onPrint,
}) => {
  if (!isOpen) return null;

  const toggleSetting = (key: keyof PdfTemplateConfig) => {
    onUpdateConfig({ ...config, [key]: !config[key] });
  };

  const OptionRow = ({ label, description, settingKey }: { label: string, description: string, settingKey: keyof PdfTemplateConfig }) => {
    const isEnabled = config[settingKey];
    return (
      <div 
        className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 cursor-pointer transition-colors"
        onClick={() => toggleSetting(settingKey)}
      >
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-800">{label}</span>
          <span className="text-xs text-slate-500">{description}</span>
        </div>
        <button className="text-blue-600 focus:outline-none">
          {isEnabled ? (
            <ToggleRight className="w-6 h-6 text-emerald-600" />
          ) : (
            <ToggleLeft className="w-6 h-6 text-slate-400" />
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-lg shadow-xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-700" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">Print Template Settings</h2>
              <p className="text-xs text-slate-500">Configure ledger PDF columns</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-3">
          <OptionRow 
            label="Show Remarks Column" 
            description="Include the long remarks/notes text for each voucher."
            settingKey="showRemarks"
          />
          <OptionRow 
            label="Show Reference No Column" 
            description="Include external document reference numbers."
            settingKey="showReferenceNo"
          />
          <OptionRow 
            label="Show Approved By Column" 
            description="Include the authorizing person's name."
            settingKey="showApprovedBy"
          />
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onClose();
              onPrint();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded shadow-sm flex items-center gap-2 transition-colors"
          >
            <FileText className="w-4 h-4" />
            Generate PDF
          </button>
        </div>

      </div>
    </div>
  );
};
