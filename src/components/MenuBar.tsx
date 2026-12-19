import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  HardDriveDownload, 
  Sliders, 
  FileCode2, 
  FileSpreadsheet, 
  Layers, 
  RefreshCw, 
  LogOut, 
  HelpCircle, 
  CheckSquare, 
  FolderArchive,
  Database,
  Trash2,
  Calendar,
  Eye,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface MenuBarProps {
  onOpenProgramSettings: () => void;
  onOpenModelEditor: () => void;
  onOpenBankAdjustment: () => void;
  onOpenBackup: () => void;
  onOpenDbManager: () => void;
  onPrint: () => void;
  onExportPdf: () => void;
  onExportCsv: () => void;
  onToggleNavigation: () => void;
  onNotify: (msg: string) => void;
  onOpenEntityModal?: (type: any) => void;
  onLogOff?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
}

export const MenuBar: React.FC<MenuBarProps> = ({
  onOpenProgramSettings,
  onOpenModelEditor,
  onOpenBankAdjustment,
  onOpenBackup,
  onOpenDbManager,
  onPrint,
  onExportPdf,
  onExportCsv,
  onToggleNavigation,
  onNotify,
  onOpenEntityModal,
  onLogOff,
  onUndo,
  onRedo,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuBarRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (menu: string) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const handleAction = (action: () => void) => {
    setOpenMenu(null);
    action();
  };

  return (
    <div
      ref={menuBarRef}
      className="bg-[#edf2f7] text-slate-800 border-b border-slate-300 text-xs px-2 py-0.5 flex items-center select-none z-40 relative font-sans"
    >
      {/* FILE MENU */}
      <div className="relative">
        <button
          onClick={() => handleMenuClick('file')}
          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
            openMenu === 'file' ? 'bg-blue-600 text-white font-medium' : 'hover:bg-slate-200'
          }`}
        >
          File
        </button>
        {openMenu === 'file' && (
          <div className="absolute left-0 top-full mt-0.5 bg-white border border-slate-300 shadow-xl rounded-sm py-1 w-56 text-slate-700 z-50 text-xs">
            <button
              onClick={() => handleAction(onPrint)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Printer className="w-3.5 h-3.5 text-blue-600" />
                <span>Print...</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Ctrl+P</span>
            </button>

            <button
              onClick={() => handleAction(onExportPdf)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-rose-600" />
              <span>Export to PDF (DevExpress)...</span>
            </button>

            <button
              onClick={() => handleAction(onExportCsv)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export to CSV / Excel...</span>
            </button>

            <div className="border-t border-slate-200 my-1" />

            <button
              onClick={() => handleAction(onOpenDbManager)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-amber-600" />
              <span>Switch Database...</span>
            </button>

            <div className="border-t border-slate-200 my-1" />

            <button
              onClick={() =>
                handleAction(() => onNotify('User session locked / Logged off.'))
              }
              className="w-full text-left px-3 py-1.5 hover:bg-rose-50 hover:text-rose-700 flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Off</span>
            </button>
          </div>
        )}
      </div>

      {/* EDIT MENU */}
      <div className="relative">
        <button
          onClick={() => handleMenuClick('edit')}
          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
            openMenu === 'edit' ? 'bg-blue-600 text-white font-medium' : 'hover:bg-slate-200'
          }`}
        >
          Edit
        </button>
        {openMenu === 'edit' && (
          <div className="absolute left-0 top-full mt-0.5 bg-white border border-slate-300 shadow-xl rounded-sm py-1 w-48 text-slate-700 z-50 text-xs">
            <button
              onClick={() => handleAction(() => onNotify('Undo performed.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <span>Undo</span>
              <span className="text-[10px] text-slate-400 font-mono">Ctrl+Z</span>
            </button>
            <button
              onClick={() => handleAction(() => onNotify('Redo performed.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <span>Redo</span>
              <span className="text-[10px] text-slate-400 font-mono">Ctrl+Y</span>
            </button>
            <div className="border-t border-slate-200 my-1" />
            <button
              onClick={() => handleAction(() => onNotify('Copied row data to clipboard.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <span>Copy</span>
              <span className="text-[10px] text-slate-400 font-mono">Ctrl+C</span>
            </button>
            <button
              onClick={() => handleAction(() => onNotify('Pasted data.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <span>Paste</span>
              <span className="text-[10px] text-slate-400 font-mono">Ctrl+V</span>
            </button>
          </div>
        )}
      </div>

      {/* VIEW MENU */}
      <div className="relative">
        <button
          onClick={() => handleMenuClick('view')}
          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
            openMenu === 'view' ? 'bg-blue-600 text-white font-medium' : 'hover:bg-slate-200'
          }`}
        >
          View
        </button>
        {openMenu === 'view' && (
          <div className="absolute left-0 top-full mt-0.5 bg-white border border-slate-300 shadow-xl rounded-sm py-1 w-56 text-slate-700 z-50 text-xs">
            <button
              onClick={() => handleAction(onToggleNavigation)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
              <span>Navigation Pane</span>
            </button>
            <button
              onClick={() => handleAction(() => onNotify('Grid view layouts reset to defaults.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset View Settings</span>
            </button>
          </div>
        )}
      </div>

      {/* TOOLS MENU (matches 0:08 and 0:34 in the video!) */}
      <div className="relative">
        <button
          onClick={() => handleMenuClick('tools')}
          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
            openMenu === 'tools' ? 'bg-blue-600 text-white font-medium' : 'hover:bg-slate-200'
          }`}
        >
          Tools
        </button>
        {openMenu === 'tools' && (
          <div className="absolute left-0 top-full mt-0.5 bg-white border border-slate-300 shadow-xl rounded-sm py-1 w-64 text-slate-700 z-50 text-xs">
            <button
              onClick={() =>
                handleAction(() => {
                  if (onOpenEntityModal) onOpenEntityModal('admin_task');
                  else onNotify('AdminTask triggered.');
                })
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>AdminTask</span>
            </button>

            <button
              onClick={() => handleAction(onOpenBackup)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <HardDriveDownload className="w-3.5 h-3.5 text-blue-600" />
                <span>Perform Backup Now</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">F12</span>
            </button>

            <button
              onClick={() =>
                handleAction(() => {
                  const cmd = `powershell -ExecutionPolicy Bypass -File .\\backup.ps1 -Database 'EnterpriseDB' -BackupDir 'D:\\SQLBackups'`;
                  try {
                    navigator.clipboard.writeText(cmd);
                    onNotify('Copied PowerShell backup command to clipboard!');
                  } catch (e) {
                    onNotify('PowerShell backup arguments ready.');
                  }
                })
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>Copy Backup Arguments</span>
            </button>

            <div className="border-t border-slate-200 my-1" />

            {/* EDIT MODEL (0:09, 0:35 in video) */}
            <button
              onClick={() => handleAction(onOpenModelEditor)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer bg-blue-50/50"
            >
              <div className="flex items-center gap-2">
                <FileCode2 className="w-3.5 h-3.5 text-blue-600 font-bold" />
                <span className="font-semibold text-blue-900">Edit Model</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Ctrl+Shift+F1</span>
            </button>

            <button
              onClick={() => handleAction(onOpenModelEditor)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>View in Model</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Ctrl+Shift+F2</span>
            </button>

            <div className="border-t border-slate-200 my-1" />

            <button
              onClick={() =>
                handleAction(() => {
                  if (onOpenEntityModal) onOpenEntityModal('close_day');
                  else onNotify('Close Day completed: All daily ledgers balanced.');
                })
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              <span>Close Day</span>
            </button>

            <button
              onClick={() =>
                handleAction(() => onNotify('Scan finished: No duplicate vouchers found.'))
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              <span>Delete Duplicates</span>
            </button>

            {/* IMPORT BANK ADJUSTMENT (0:37 in video) */}
            <button
              onClick={() => handleAction(onOpenBankAdjustment)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <FolderArchive className="w-3.5 h-3.5 text-amber-500" />
              <span>Import Bank Adjustment</span>
            </button>

            {/* PROGRAM SETTINGS (0:41 - 0:48 in video) */}
            <button
              onClick={() => handleAction(onOpenProgramSettings)}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer bg-amber-50/50"
            >
              <Sliders className="w-3.5 h-3.5 text-amber-600 font-bold" />
              <span className="font-semibold text-slate-900">Program Settings</span>
            </button>

            <button
              onClick={() =>
                handleAction(() => {
                  if (onOpenEntityModal) onOpenEntityModal('admin_task');
                  else onNotify('Device and ledger synchronization started.');
                })
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-blue-500" />
              <span>Start Sync</span>
            </button>
          </div>
        )}
      </div>

      {/* WINDOW MENU */}
      <div className="relative">
        <button
          onClick={() => handleMenuClick('window')}
          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
            openMenu === 'window' ? 'bg-blue-600 text-white font-medium' : 'hover:bg-slate-200'
          }`}
        >
          Window
        </button>
        {openMenu === 'window' && (
          <div className="absolute left-0 top-full mt-0.5 bg-white border border-slate-300 shadow-xl rounded-sm py-1 w-48 text-slate-700 z-50 text-xs">
            <button
              onClick={() => handleAction(() => onNotify('All secondary windows closed.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <span>Close All Windows</span>
            </button>
            <button
              onClick={() => handleAction(() => onNotify('Tabbed MDI enabled.'))}
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <span>Tabbed MDI View</span>
            </button>
          </div>
        )}
      </div>

      {/* HELP MENU */}
      <div className="relative">
        <button
          onClick={() => handleMenuClick('help')}
          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
            openMenu === 'help' ? 'bg-blue-600 text-white font-medium' : 'hover:bg-slate-200'
          }`}
        >
          Help
        </button>
        {openMenu === 'help' && (
          <div className="absolute left-0 top-full mt-0.5 bg-white border border-slate-300 shadow-xl rounded-sm py-1 w-60 text-slate-700 z-50 text-xs">
            <button
              onClick={() =>
                handleAction(() => {
                  if (onOpenEntityModal) onOpenEntityModal('about_xaf');
                  else {
                    onNotify(
                      'DevExpress eXpressApp Framework (XAF) v21.1 Enterprise Edition with WinForms TileView.'
                    );
                  }
                })
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
              <span>About DevExpress XAF ERP</span>
            </button>
            <button
              onClick={() =>
                handleAction(() => {
                  if (onOpenEntityModal) onOpenEntityModal('keyboard_shortcuts');
                  else {
                    onNotify(
                      'Shortcuts: Ctrl+N: New Voucher | Ctrl+P: Print | Ctrl+Shift+F1: Model Editor | F12: Backup | Esc: Clear/Close'
                    );
                  }
                })
              }
              className="w-full text-left px-3 py-1.5 hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
            >
              <span>Keyboard Shortcuts</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
