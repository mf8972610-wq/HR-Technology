import React, { useState } from 'react';
import { 
  X, 
  Folder, 
  FileSpreadsheet, 
  HardDrive, 
  Monitor, 
  Download, 
  Image, 
  Music, 
  Video, 
  FileText, 
  ChevronRight, 
  Search,
  Check
} from 'lucide-react';

interface FileBrowserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFile: (fileName: string) => void;
  title?: string;
}

interface MockFile {
  name: string;
  type: 'folder' | 'file';
  size?: string;
  dateModified: string;
  extension?: string;
}

const SAMPLE_FILES: MockFile[] = [
  { name: 'Custom Office Templates', type: 'folder', dateModified: '2026-08-14 10:22 AM' },
  { name: 'SQL Server Management Studio', type: 'folder', dateModified: '2026-09-01 02:45 PM' },
  { name: 'Visual Studio 2017', type: 'folder', dateModified: '2026-07-20 11:30 AM' },
  { name: 'BankAdjustment_Sep2026.xlsx', type: 'file', size: '245 KB', dateModified: '2026-09-21 04:15 PM', extension: 'xlsx' },
  { name: 'BRAC_Bank_Statement_Current.csv', type: 'file', size: '112 KB', dateModified: '2026-09-22 09:10 AM', extension: 'csv' },
  { name: 'DutchBangla_Adjustment_Feed.xlsx', type: 'file', size: '380 KB', dateModified: '2026-09-20 03:50 PM', extension: 'xlsx' },
  { name: 'StandardChartered_Reconciliation.csv', type: 'file', size: '89 KB', dateModified: '2026-09-18 01:25 PM', extension: 'csv' },
];

export const FileBrowserModal: React.FC<FileBrowserModalProps> = ({
  isOpen,
  onClose,
  onSelectFile,
  title = 'ASTGD.BusinessManagement - Open Bank Adjustment',
}) => {
  const [selectedFile, setSelectedFile] = useState<string>('BankAdjustment_Sep2026.xlsx');
  const [fileFilter, setFileFilter] = useState('Excel / CSV Files (*.xlsx; *.csv)');

  if (!isOpen) return null;

  const handleOpen = () => {
    if (selectedFile) {
      onSelectFile(selectedFile);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 select-none animate-in fade-in duration-150">
      <div className="bg-[#f0f0f0] rounded-md shadow-2xl border border-slate-400 w-full max-w-3xl overflow-hidden flex flex-col text-xs text-slate-800">
        {/* Windows Explorer Title */}
        <div className="bg-[#1f2937] text-white px-3 py-1.5 flex items-center justify-between border-b border-slate-700">
          <span className="font-semibold text-xs tracking-wide">{title}</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Address & Search Bar */}
        <div className="bg-white border-b border-slate-300 p-2 flex items-center gap-2">
          <div className="flex-1 flex items-center bg-white border border-slate-300 rounded px-2 py-1 text-slate-700">
            <span className="text-slate-400 mr-1">This PC &gt; Documents</span>
          </div>
          <div className="w-52 flex items-center bg-white border border-slate-300 rounded px-2 py-1">
            <Search className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
            <input
              type="text"
              placeholder="Search Documents..."
              className="w-full text-xs outline-none bg-transparent"
            />
          </div>
        </div>

        {/* Split Window */}
        <div className="flex flex-1 min-h-[320px] bg-white border-b border-slate-300">
          {/* Quick Access Sidebar */}
          <div className="w-44 bg-[#fbfbfb] border-r border-slate-200 p-2 space-y-1 text-[11px] text-slate-700 select-none">
            <div className="font-semibold text-slate-500 uppercase text-[10px] px-2 py-1">
              Quick access
            </div>
            <div className="flex items-center gap-2 px-2 py-1 hover:bg-blue-50 rounded cursor-pointer text-blue-700 font-medium">
              <Folder className="w-4 h-4 text-amber-500" />
              <span>Documents</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer">
              <Monitor className="w-4 h-4 text-blue-500" />
              <span>Desktop</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer">
              <Download className="w-4 h-4 text-emerald-500" />
              <span>Downloads</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer">
              <Image className="w-4 h-4 text-purple-500" />
              <span>Pictures</span>
            </div>
            <div className="font-semibold text-slate-500 uppercase text-[10px] px-2 py-1 pt-2">
              This PC
            </div>
            <div className="flex items-center gap-2 px-2 py-1 hover:bg-slate-100 rounded cursor-pointer">
              <HardDrive className="w-4 h-4 text-slate-500" />
              <span>Local Disk (C:)</span>
            </div>
          </div>

          {/* Files List */}
          <div className="flex-1 p-2 overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px]">
                  <th className="pb-1 font-medium pl-2">Name</th>
                  <th className="pb-1 font-medium">Date modified</th>
                  <th className="pb-1 font-medium">Type</th>
                  <th className="pb-1 font-medium pr-2 text-right">Size</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_FILES.map((file) => {
                  const isSelected = selectedFile === file.name;
                  return (
                    <tr
                      key={file.name}
                      onClick={() => {
                        if (file.type === 'file') setSelectedFile(file.name);
                      }}
                      onDoubleClick={() => {
                        if (file.type === 'file') {
                          setSelectedFile(file.name);
                          handleOpen();
                        }
                      }}
                      className={`cursor-pointer transition-colors border-b border-slate-100 ${
                        isSelected
                          ? 'bg-blue-100 text-blue-900 font-semibold'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <td className="py-1.5 pl-2 flex items-center gap-2">
                        {file.type === 'folder' ? (
                          <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                        ) : (
                          <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        <span className="truncate max-w-xs">{file.name}</span>
                      </td>
                      <td className="py-1.5 text-slate-500 font-mono text-[11px]">
                        {file.dateModified}
                      </td>
                      <td className="py-1.5 text-slate-500 text-[11px]">
                        {file.type === 'folder' ? 'File folder' : `${file.extension?.toUpperCase()} Worksheet`}
                      </td>
                      <td className="py-1.5 pr-2 text-right font-mono text-[11px] text-slate-500">
                        {file.size || ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* File Name & Action Footer */}
        <div className="bg-[#f0f0f0] p-3 space-y-2">
          <div className="flex items-center gap-2">
            <label className="w-20 text-right text-slate-600 font-medium">File name:</label>
            <input
              type="text"
              value={selectedFile}
              onChange={(e) => setSelectedFile(e.target.value)}
              className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 text-xs"
            />
            <button
              onClick={handleOpen}
              className="w-20 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-xs cursor-pointer shadow-2xs"
            >
              Open
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="w-20 text-right text-slate-600 font-medium">Files of type:</label>
            <select
              value={fileFilter}
              onChange={(e) => setFileFilter(e.target.value)}
              className="flex-1 bg-white border border-slate-300 rounded px-2 py-1 text-xs"
            >
              <option value="Excel / CSV Files (*.xlsx; *.csv)">Excel / CSV Files (*.xlsx; *.csv)</option>
              <option value="Excel Workbooks (*.xlsx)">Excel Workbooks (*.xlsx)</option>
              <option value="CSV Data (*.csv)">CSV Data (*.csv)</option>
              <option value="All Files (*.*)">All Files (*.*)</option>
            </select>
            <button
              onClick={onClose}
              className="w-20 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
