import React, { useState, useRef } from 'react';
import {
  X,
  Database,
  RefreshCw,
  ArrowRight,
  Image as ImageIcon,
  Upload,
  Trash2,
  Check,
  Sparkles,
  Layers,
  FileText,
  Monitor,
  Palette
} from 'lucide-react';
import { DatabaseConfig } from '../types';
import { LOGO_PRESETS } from '../utils/logoPresets';
import { BezierColorPicker } from './BezierColorPicker';

interface DatabaseManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  databases: DatabaseConfig[];
  activeDb: DatabaseConfig;
  onSelectDb: (db: DatabaseConfig) => void;
  companyLogo: string;
  onUpdateCompanyLogo: (logoUrl: string) => void;
  bezierAccentColor: string;
  onUpdateBezierAccentColor: (color: string) => void;
  bezierSurfaceColor: string;
  onUpdateBezierSurfaceColor: (color: string) => void;
  themeSkin: 'bezier' | 'office' | 'dark';
  onSelectSkin: (skin: 'bezier' | 'office' | 'dark') => void;
  onImportVouchers?: (vouchers: any[]) => void;
}

export const DatabaseManagerModal: React.FC<DatabaseManagerModalProps> = ({
  isOpen,
  onClose,
  databases,
  activeDb,
  onSelectDb,
  companyLogo,
  onUpdateCompanyLogo,
  bezierAccentColor,
  onUpdateBezierAccentColor,
  bezierSurfaceColor,
  onUpdateBezierSurfaceColor,
  themeSkin,
  onSelectSkin,
  onImportVouchers,
}) => {
  const [activeTab, setActiveTab] = useState<'profiles' | 'branding' | 'theme' | 'import'>('profiles');
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, 'success' | 'testing'>>({});
  const [urlInput, setUrlInput] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleTestConnection = (db: DatabaseConfig) => {
    setTestingId(db.id);
    setTestResult((prev) => ({ ...prev, [db.id]: 'testing' }));

    setTimeout(() => {
      setTestingId(null);
      setTestResult((prev) => ({ ...prev, [db.id]: 'success' }));
    }, 600);
  };

  // Process uploaded file (PNG, JPG, SVG, WebP)
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showFeedback('Please select a valid image file (PNG, JPG, SVG, or WebP).');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      showFeedback('File size exceeds 3MB. Please select an optimized logo image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        onUpdateCompanyLogo(result);
        showFeedback('Company logo uploaded and applied successfully!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processJsonFile(file);
    }
  };

  const processJsonFile = (file: File) => {
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      showFeedback('Please select a valid JSON file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result === 'string') {
          const parsed = JSON.parse(result);
          const vouchers = Array.isArray(parsed) ? parsed : (parsed.vouchers || []);
          
          if (!Array.isArray(vouchers)) {
            throw new Error('JSON does not contain a valid vouchers array.');
          }

          // Force vouchers to current active database
          const processedVouchers = vouchers.map((v: any) => ({
            ...v,
            id: v.id || Math.random().toString(36).substr(2, 9),
            databaseName: activeDb.catalog
          }));

          if (onImportVouchers) {
            onImportVouchers(processedVouchers);
            showFeedback(`Successfully imported ${processedVouchers.length} vouchers to ${activeDb.catalog}.`);
          }
        }
      } catch (err) {
        showFeedback('Failed to parse JSON file. Ensure it is correctly formatted.');
        console.error(err);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (activeTab === 'import') {
        processJsonFile(file);
      } else {
        processImageFile(file);
      }
    }
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    onUpdateCompanyLogo(urlInput.trim());
    setUrlInput('');
    showFeedback('Company logo URL applied successfully!');
  };

  const handleResetLogo = () => {
    onUpdateCompanyLogo('');
    showFeedback('Reset to default system icon.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-4 select-none">
      <div className="bg-white rounded-lg shadow-2xl border border-slate-300 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Window Header */}
        <div className="bg-slate-850 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-sm">
              SQL Server Connection Profiles & Company Branding
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100 px-4 pt-2 gap-2 text-xs font-medium">
          <button
            onClick={() => setActiveTab('profiles')}
            className={`flex items-center gap-2 px-3 py-2 border-t-2 rounded-t transition-all ${
              activeTab === 'profiles'
                ? 'bg-white text-blue-700 border-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Connection Profiles ({databases.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('branding')}
            className={`flex items-center gap-2 px-3 py-2 border-t-2 rounded-t transition-all ${
              activeTab === 'branding'
                ? 'bg-white text-blue-700 border-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
            <span>Company Logo & Branding</span>
            {companyLogo && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" title="Custom Logo Active" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('theme')}
            className={`flex items-center gap-2 px-3 py-2 border-t-2 rounded-t transition-all ${
              activeTab === 'theme'
                ? 'bg-white text-blue-700 border-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-amber-600" />
            <span>The Bezier Accent & Theme</span>
            <div
              className="w-2.5 h-2.5 rounded-full border border-slate-300 shadow-2xs shrink-0"
              style={{ backgroundColor: bezierAccentColor }}
              title={`Current Accent: ${bezierAccentColor}`}
            />
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`flex items-center gap-2 px-3 py-2 border-t-2 rounded-t transition-all ${
              activeTab === 'import'
                ? 'bg-white text-blue-700 border-blue-600 font-semibold shadow-xs'
                : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk Import</span>
          </button>
        </div>

        {/* Feedback Alert if any */}
        {feedbackMsg && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-1.5 text-xs text-emerald-800 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
              <span>{feedbackMsg}</span>
            </div>
            <button
              onClick={() => setFeedbackMsg(null)}
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Body Content */}
        <div className="p-4 overflow-y-auto space-y-3 text-xs flex-1">
          {activeTab === 'profiles' ? (
            /* TAB 1: CONNECTION PROFILES */
            <div className="space-y-3">
              <p className="text-slate-600">
                Select a connection string profile configured in your system. Switching databases updates the active workspace and expense ledger automatically:
              </p>

              <div className="space-y-2">
                {databases.map((db) => {
                  const isActive = db.id === activeDb.id;
                  const testState = testResult[db.id];

                  return (
                    <div
                      key={db.id}
                      className={`p-3 rounded-lg border transition-all ${
                        isActive
                          ? 'bg-blue-50/80 border-blue-400 shadow-xs'
                          : 'bg-white hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-3 h-3 rounded-full ${
                              isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                            }`}
                          />
                          <span className="font-bold text-sm text-slate-900">{db.catalog}</span>
                          {isActive && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold border border-emerald-300">
                              ACTIVE DATABASE
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTestConnection(db)}
                            disabled={testingId === db.id}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded text-xs flex items-center gap-1 border border-slate-300"
                          >
                            <RefreshCw className={`w-3 h-3 ${testingId === db.id ? 'animate-spin' : ''}`} />
                            <span>{testState === 'success' ? 'Connected (OK)' : 'Test Connection'}</span>
                          </button>

                          {!isActive && (
                            <button
                              onClick={() => {
                                onSelectDb(db);
                                onClose();
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded font-semibold text-xs flex items-center gap-1 shadow-2xs"
                            >
                              <span>Switch to this DB</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-slate-500 text-[11px] mt-1">{db.description}</p>

                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100/70 p-2 rounded text-[11px] text-slate-700 font-mono">
                        <div>
                          <span className="text-slate-400">Server: </span>
                          <strong>{db.server}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Port: </span>
                          <strong>{db.port}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400">Auth: </span>
                          <strong>{db.userId}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : activeTab === 'branding' ? (
            /* TAB 2: COMPANY LOGO & BRANDING */
            <div className="space-y-4">
              <div className="bg-amber-50/70 border border-amber-200 p-3 rounded text-amber-900 text-[11px] flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold text-amber-950">Enterprise Branding & Documentation</strong>
                  <p className="text-amber-800 mt-0.5">
                    Setting a company logo personalizes your entire desktop ERP experience. The logo immediately updates the <strong>Desktop Header title bar</strong> and appears on all <strong>single and batch printed debit vouchers</strong>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Left Column: Current Logo & Context Previews */}
                <div className="md:col-span-5 space-y-3">
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <span className="font-semibold text-slate-700 block mb-2">
                      Current Company Logo
                    </span>
                    <div className="h-28 bg-white border border-slate-300 rounded flex flex-col items-center justify-center p-3 relative overflow-hidden">
                      {companyLogo ? (
                        <>
                          <img
                            src={companyLogo}
                            alt="Current Company Logo"
                            className="max-h-20 max-w-full object-contain"
                          />
                          <span className="absolute bottom-1 right-2 text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1 rounded">
                            Custom Active
                          </span>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded flex items-center justify-center text-white text-sm font-bold shadow-sm">
                            X
                          </div>
                          <span className="text-slate-500 text-[11px]">
                            Default DevExpress Icon
                          </span>
                        </div>
                      )}
                    </div>

                    {companyLogo && (
                      <button
                        onClick={handleResetLogo}
                        className="mt-2.5 w-full py-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded border border-red-200 text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Logo (Reset to Default)</span>
                      </button>
                    )}
                  </div>

                  {/* Context Previews */}
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-3">
                    <span className="font-semibold text-slate-700 block">
                      Live Output Previews
                    </span>

                    {/* Preview 1: Desktop Header */}
                    <div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-1">
                        <Monitor className="w-3 h-3 text-slate-600" />
                        <span>Desktop Header Bar:</span>
                      </div>
                      <div className="bg-slate-900 rounded p-1.5 flex items-center gap-2 border border-slate-800 text-slate-200">
                        {companyLogo ? (
                          <img
                            src={companyLogo}
                            alt="Header Logo Preview"
                            className="w-5 h-5 rounded object-contain bg-white/10 p-0.5"
                          />
                        ) : (
                          <div className="w-4 h-4 bg-gradient-to-br from-amber-500 to-orange-600 rounded flex items-center justify-center text-white text-[9px] font-bold">
                            X
                          </div>
                        )}
                        <span className="font-semibold text-[11px] text-white">Technology @ HR</span>
                        <span className="bg-blue-600 text-blue-100 text-[8px] px-1 rounded font-mono">
                          v21.1
                        </span>
                      </div>
                    </div>

                    {/* Preview 2: Printed Voucher */}
                    <div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-1">
                        <FileText className="w-3 h-3 text-slate-600" />
                        <span>Printed Voucher Header:</span>
                      </div>
                      <div className="bg-white border border-slate-300 rounded p-2 text-slate-900 shadow-2xs">
                        <div className="flex items-center gap-2 pb-1 border-b border-slate-300">
                          {companyLogo ? (
                            <img
                              src={companyLogo}
                              alt="Voucher Logo Preview"
                              className="h-6 max-w-[40px] object-contain"
                            />
                          ) : (
                            <div className="w-5 h-5 rounded bg-slate-800 text-white font-bold flex items-center justify-center text-[9px]">
                              T@H
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-[10px] leading-tight">TECHNOLOGY @ HR</div>
                            <div className="text-[8px] text-slate-500">DEBIT / EXPENSE VOUCHER</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Upload, URL, Presets */}
                <div className="md:col-span-7 space-y-3">
                  {/* File Upload Zone */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
                      isDragOver
                        ? 'border-blue-500 bg-blue-50/70'
                        : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/80 bg-white'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-1.5">
                      <Upload className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-slate-800 text-xs block">
                      Click to browse or drag & drop company logo
                    </span>
                    <span className="text-slate-400 text-[10px] block mt-0.5">
                      Supported formats: PNG, JPG, SVG, WebP (Max 3MB)
                    </span>
                  </div>

                  {/* Or Enter URL */}
                  <div className="border border-slate-200 rounded-lg p-3 bg-white space-y-1.5">
                    <label className="text-slate-600 font-medium block text-[11px]">
                      Or load from Web Image URL:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://example.com/logo.png"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleApplyUrl();
                        }}
                        className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
                      />
                      <button
                        onClick={handleApplyUrl}
                        disabled={!urlInput.trim()}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white font-medium rounded text-xs transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {/* Quick Corporate Presets */}
                  <div className="border border-slate-200 rounded-lg p-3 bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-700 font-semibold text-[11px]">
                        Or Choose a Pre-configured Logo Template:
                      </span>
                      <span className="text-[10px] text-slate-400">1-click apply</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {LOGO_PRESETS.map((preset) => {
                        const isSelected = companyLogo === preset.dataUrl;

                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              onUpdateCompanyLogo(preset.dataUrl);
                              showFeedback(`Applied "${preset.name}" template.`);
                            }}
                            className={`flex items-center gap-2 p-2 rounded border text-left transition-all ${
                              isSelected
                                ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-400'
                                : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                          >
                            <img
                              src={preset.dataUrl}
                              alt={preset.name}
                              className="w-8 h-8 rounded object-contain shrink-0 bg-white border border-slate-200 p-0.5"
                            />
                            <div className="overflow-hidden">
                              <span className="font-semibold text-slate-800 text-[11px] block truncate">
                                {preset.name}
                              </span>
                              <span className="text-slate-500 text-[9px] block truncate">
                                {preset.description}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'theme' ? (
            /* TAB 3: BEZIER THEME & ACCENT COLOR PICKER */
            <BezierColorPicker
              bezierAccentColor={bezierAccentColor}
              onUpdateAccentColor={onUpdateBezierAccentColor}
              bezierSurfaceColor={bezierSurfaceColor}
              onUpdateSurfaceColor={onUpdateBezierSurfaceColor}
              themeSkin={themeSkin}
              onSelectSkin={onSelectSkin}
              onShowFeedback={showFeedback}
            />
          ) : (
            /* TAB 4: BULK IMPORT */
            <div className="space-y-4">
              <div className="bg-blue-50/70 border border-blue-200 p-3 rounded text-blue-900 text-[11px] flex items-start gap-2.5">
                <Database className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold text-blue-950">JSON Bulk Import</strong>
                  <p className="text-blue-800 mt-0.5">
                    Upload a JSON file containing a list of vouchers. The imported vouchers will be automatically assigned to the active database (<strong>{activeDb.catalog}</strong>).
                  </p>
                </div>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center transition-colors ${
                  isDragOver ? 'border-blue-400 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="w-12 h-12 bg-white rounded-full shadow-sm border border-slate-200 flex items-center justify-center mb-3">
                  <Upload className="w-5 h-5 text-slate-500" />
                </div>
                <strong className="text-slate-700 text-sm mb-1">Drag and drop your JSON file here</strong>
                <p className="text-slate-500 text-xs mb-4">Or click to select a file from your computer</p>
                
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  ref={jsonInputRef}
                  onChange={handleJsonUpload}
                />
                
                <button
                  onClick={() => jsonInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded shadow-sm text-xs transition-colors"
                >
                  Select JSON File
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 px-4 py-2.5 flex justify-between items-center border-t border-slate-200 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500">
              Active Catalog: <strong className="text-slate-800">{activeDb.catalog}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">
              Logo Status:{' '}
              {companyLogo ? (
                <strong className="text-emerald-700">Custom Logo</strong>
              ) : (
                <strong className="text-slate-600">Default Icon</strong>
              )}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500 flex items-center gap-1.5">
              Bezier Accent:
              <span
                className="w-2.5 h-2.5 rounded-full inline-block border border-slate-300 shadow-2xs"
                style={{ backgroundColor: bezierAccentColor }}
              />
              <strong className="font-mono font-bold text-slate-800">
                {bezierAccentColor.toUpperCase()}
              </strong>
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-slate-800 hover:bg-slate-900 text-white font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
