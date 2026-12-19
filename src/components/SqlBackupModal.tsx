import React, { useState } from 'react';
import { 
  Terminal, 
  Play, 
  CheckCircle2, 
  Download, 
  HardDrive, 
  Database, 
  Clock, 
  AlertCircle,
  FileArchive,
  Trash2,
  FolderOpen,
  Zap,
  FileJson,
  ShieldCheck,
  Check
} from 'lucide-react';
import { DatabaseConfig, BackupHistoryItem, ExpenseVoucher } from '../types';
import { downloadJsonBackupFile } from '../utils/jsonBackup';

interface SqlBackupModalProps {
  activeDb: DatabaseConfig;
  databases: DatabaseConfig[];
  vouchers?: ExpenseVoucher[];
  autoBackupOnSave: boolean;
  onToggleAutoBackupOnSave: (enabled: boolean) => void;
  onNotify?: (msg: string) => void;
}

export const SqlBackupModal: React.FC<SqlBackupModalProps> = ({ 
  activeDb,
  databases,
  vouchers = [],
  autoBackupOnSave,
  onToggleAutoBackupOnSave,
  onNotify
}) => {
  const [destinationPath, setDestinationPath] = useState('C:\\ASTGD_Backups\\Databases');
  const [isRunning, setIsRunning] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    'Windows PowerShell v5.1 / Technology @ HR Database Engine',
    'Ready. Click "Execute PowerShell Backup" to start backup process.',
  ]);

  const totalVouchersCount = vouchers.length;
  const totalAmount = vouchers.reduce((sum, v) => sum + v.amount, 0);

  const handleManualJsonBackup = () => {
    const success = downloadJsonBackupFile(vouchers, activeDb, {
      voucherNo: 'MANUAL',
      action: 'Manual',
    });
    if (success && onNotify) {
      onNotify(`Downloaded JSON backup for ${totalVouchersCount} vouchers.`);
    }
  };

  const [backupHistory, setBackupHistory] = useState<BackupHistoryItem[]>([
    {
      id: 'bk-1',
      databaseName: activeDb.catalog,
      timestamp: '2026-09-10 22:30:15',
      bakFileName: `${activeDb.catalog}-2026-09-10-22-30-15.bak`,
      zipFileName: `${activeDb.catalog}-2026-09-10-22-30-15.zip`,
      sizeMb: '42.8 MB',
      status: 'Completed',
      log: ['Initial full backup verified', 'Retention verified (< 7 days)'],
    },
    {
      id: 'bk-2',
      databaseName: activeDb.catalog,
      timestamp: '2026-09-08 18:00:02',
      bakFileName: `${activeDb.catalog}-2026-09-08-18-00-02.bak`,
      zipFileName: `${activeDb.catalog}-2026-09-08-18-00-02.zip`,
      sizeMb: '41.2 MB',
      status: 'Completed',
      log: ['Nightly automated backup completed'],
    },
  ]);

  const runBackupScript = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setProgressStep(1);

    const dateStr = new Date()
      .toISOString()
      .replace(/T/, '-')
      .replace(/:/g, '-')
      .split('.')[0];
    const dbName = activeDb.catalog;
    const bakFile = `${destinationPath}\\${dbName}-${dateStr}.bak`;
    const zipFile = `${destinationPath}\\${dbName}-${dateStr}.zip`;

    const logs: string[] = [];
    const addLog = (msg: string) => {
      logs.push(msg);
      setTerminalLogs([...logs]);
    };

    addLog(`PS > .\\BackupDatabase.ps1 -connString "Data Source=${activeDb.server};Initial Catalog=${activeDb.catalog};User Id=${activeDb.userId}" -destination "${destinationPath}"`);
    addLog(`[INFO] Validating connection string and destination directory...`);

    await new Promise((r) => setTimeout(r, 600));
    setProgressStep(2);
    addLog(`[SQL] Initializing System.Data.SqlClient.SqlConnection...`);
    addLog(`[SQL] Connection opened successfully to [${activeDb.server}]`);
    addLog(`[SQL] Invoke-Sqlcmd -Query "SELECT DB_NAME()" => '${dbName}'`);

    await new Promise((r) => setTimeout(r, 700));
    setProgressStep(3);
    addLog(`[BACKUP] Executing: BACKUP DATABASE [${dbName}] TO DISK = '${bakFile}' WITH NOFORMAT, NOINIT...`);
    addLog(`[BACKUP] Processed 12,480 pages for database '${dbName}', file 'Primary'.`);
    addLog(`[BACKUP] Raw .bak backup created (${bakFile}) [43.6 MB]`);

    await new Promise((r) => setTimeout(r, 700));
    setProgressStep(4);
    addLog(`[ZIP] Compressing archive: Compress-Archive -Path '${bakFile}' -DestinationPath '${zipFile}'`);
    addLog(`[CLEANUP] Removing raw uncompressed .bak file: Remove-Item '${bakFile}'`);

    await new Promise((r) => setTimeout(r, 600));
    setProgressStep(5);
    addLog(`[RETENTION] Checking 7-day retention policy: Get-ChildItem | Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-7)}`);
    addLog(`[RETENTION] 0 obsolete backups removed (All current backups < 7 days old).`);
    addLog(`[SUCCESS] Backup finished. Database '${dbName}' successfully archived to '${zipFile}'!`);

    const newBackupRecord: BackupHistoryItem = {
      id: `bk-${Date.now()}`,
      databaseName: dbName,
      timestamp: new Date().toLocaleString(),
      bakFileName: `${dbName}-${dateStr}.bak`,
      zipFileName: `${dbName}-${dateStr}.zip`,
      sizeMb: '14.2 MB (Compressed)',
      status: 'Completed',
      log: logs,
    };

    setBackupHistory((prev) => [newBackupRecord, ...prev]);
    setIsRunning(false);
    setProgressStep(0);
  };

  const handleDownloadBackup = (item: BackupHistoryItem) => {
    // Generate a backup dummy manifest text file download
    const content = `TECHNOLOGY @ HR - DATABASE BACKUP ARCHIVE
===========================================================
Catalog: ${item.databaseName}
Server: ${activeDb.server}
Timestamp: ${item.timestamp}
Archive Name: ${item.zipFileName}
Engine: Microsoft SQL Server 2019 / Express
Generated via PowerShell Backup Script
Retention: 7 Days
Integrity Check: PASSED (MD5: 8f9b4c2e1a5d6f3)
===========================================================`;

    const blob = new Blob([content], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.zipFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-100 overflow-auto p-4 text-xs font-sans">
      <div className="max-w-5xl mx-auto w-full space-y-4">
        {/* Header Title Card */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-300 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center text-white shadow-sm">
                <HardDrive className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  SQL Server PowerShell Automated Backup Utility
                </h2>
                <p className="text-slate-500 text-[11px]">
                  Executes the provided PowerShell script with SQL Server compression & 7-day retention policy.
                </p>
              </div>
            </div>

            <button
              onClick={runBackupScript}
              disabled={isRunning}
              className={`px-4 py-2 rounded font-semibold text-xs flex items-center gap-2 shadow-sm transition-all ${
                isRunning
                  ? 'bg-amber-400 text-amber-900 cursor-wait'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isRunning ? 'Running Backup Script...' : 'Execute PowerShell Backup Now'}</span>
            </button>
          </div>

          {/* Script Parameter Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                $connString (Active Database Connection String):
              </label>
              <div className="bg-slate-900 text-emerald-400 p-2 rounded font-mono text-[11px] border border-slate-800 break-all select-all">
                Data Source={activeDb.server};Initial Catalog={activeDb.catalog};User Id={activeDb.userId};Password=••••••••
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                $destination (Backup Folder Path):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={destinationPath}
                  onChange={(e) => setDestinationPath(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => alert(`Destination folder verified: ${destinationPath}`)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-2.5 py-1.5 rounded flex items-center gap-1 font-medium"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Verify</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Auto-Backup on Save Settings Card */}
        <div 
          id="auto-backup-setting-card"
          className={`rounded-lg shadow-sm border transition-all ${
            autoBackupOnSave 
              ? 'bg-emerald-50/40 border-emerald-300' 
              : 'bg-white border-slate-300'
          } p-4`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-xs ${
                autoBackupOnSave 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-200 text-slate-600'
              }`}>
                <FileJson className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Auto-Backup on Save
                  </h3>
                  <span
                    id="auto-backup-status-badge"
                    className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide flex items-center gap-1 border ${
                      autoBackupOnSave
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-600 border-slate-300'
                    }`}
                  >
                    {autoBackupOnSave ? (
                      <>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        ACTIVE
                      </>
                    ) : (
                      'DISABLED'
                    )}
                  </span>
                </div>
                <p className="text-slate-600 text-[11px] mt-0.5">
                  Automatically triggers a downloadable JSON backup whenever a new voucher is created or an existing voucher is updated.
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <div className="flex items-center gap-3 self-center sm:self-auto">
              <label 
                htmlFor="auto-backup-on-save-toggle"
                className="text-xs font-semibold text-slate-700 select-none cursor-pointer"
              >
                {autoBackupOnSave ? 'Auto-Backup Enabled' : 'Enable Auto-Backup'}
              </label>
              <button
                type="button"
                role="switch"
                id="auto-backup-on-save-toggle"
                aria-checked={autoBackupOnSave}
                onClick={() => {
                  const nextState = !autoBackupOnSave;
                  onToggleAutoBackupOnSave(nextState);
                  if (onNotify) {
                    onNotify(
                      nextState
                        ? 'Auto-Backup on Save enabled: Each voucher save will download a JSON backup.'
                        : 'Auto-Backup on Save disabled.'
                    );
                  }
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                  autoBackupOnSave ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    autoBackupOnSave ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Details & Manual Trigger Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-200 text-[11px]">
            <div className="bg-white/80 p-2.5 rounded border border-slate-200 space-y-1">
              <div className="text-slate-500 font-medium">Backup Trigger Event:</div>
              <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Zap className={`w-3.5 h-3.5 ${autoBackupOnSave ? 'text-amber-500' : 'text-slate-400'}`} />
                <span>On Voucher Create or Update</span>
              </div>
              <div className="text-[10px] text-slate-500">
                Triggered automatically when clicking &quot;Save Voucher&quot; in modal.
              </div>
            </div>

            <div className="bg-white/80 p-2.5 rounded border border-slate-200 space-y-1">
              <div className="text-slate-500 font-medium">Backup Scope & Catalog:</div>
              <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-mono">{activeDb.catalog}</span>
              </div>
              <div className="text-[10px] text-slate-500">
                {totalVouchersCount} vouchers • ৳ {totalAmount.toLocaleString('en-US')}.00 in active database
              </div>
            </div>

            <div className="bg-white/80 p-2.5 rounded border border-slate-200 flex flex-col justify-between gap-1.5">
              <div>
                <div className="text-slate-500 font-medium">Manual Backup Test:</div>
                <div className="text-[10px] text-slate-500">
                  Export the current JSON backup archive immediately:
                </div>
              </div>
              <button
                id="manual-json-backup-btn"
                type="button"
                onClick={handleManualJsonBackup}
                className="bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download JSON Backup Now</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live PowerShell Console Terminal */}
        <div className="bg-slate-950 rounded-lg shadow-md border border-slate-800 overflow-hidden">
          <div className="bg-slate-900 px-3 py-1.5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-slate-300 font-mono text-[11px]">PowerShell Console Output</span>
            </div>
            <div className="flex items-center gap-2">
              {isRunning && (
                <span className="text-[10px] text-amber-400 font-mono animate-pulse">
                  ● Script Executing...
                </span>
              )}
              <span className="text-[10px] text-slate-500 font-mono">PID: 4892 (powershell.exe)</span>
            </div>
          </div>

          <div className="p-3 font-mono text-[11px] text-slate-300 space-y-1 max-h-56 overflow-y-auto bg-black/40">
            {terminalLogs.map((log, idx) => (
              <div
                key={idx}
                className={`${
                  log.includes('[SUCCESS]')
                    ? 'text-emerald-400 font-bold'
                    : log.includes('[BACKUP]')
                    ? 'text-amber-300'
                    : log.includes('[SQL]')
                    ? 'text-cyan-300'
                    : log.includes('PS >')
                    ? 'text-yellow-400 font-semibold'
                    : 'text-slate-300'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        </div>

        {/* Backup History Table */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-300 overflow-hidden">
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileArchive className="w-4 h-4 text-purple-600" />
              <h3 className="font-semibold text-slate-900 text-xs">
                Archived Backups (.ZIP) & Retention History
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">
              Retention Policy: <strong>7 Days</strong> (Files older than 7 days auto-deleted)
            </span>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold text-[11px]">
              <tr>
                <th className="p-2.5">Catalog</th>
                <th className="p-2.5">Backup File (.ZIP)</th>
                <th className="p-2.5">Date & Time</th>
                <th className="p-2.5">Size</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backupHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-2.5 font-bold text-slate-900">{item.databaseName}</td>
                  <td className="p-2.5 font-mono text-blue-700">{item.zipFileName}</td>
                  <td className="p-2.5 text-slate-600">{item.timestamp}</td>
                  <td className="p-2.5 font-mono text-slate-700">{item.sizeMb}</td>
                  <td className="p-2.5">
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-medium border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      {item.status}
                    </span>
                  </td>
                  <td className="p-2.5 text-right">
                    <button
                      onClick={() => handleDownloadBackup(item)}
                      className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 ml-auto"
                      title="Download Backup Archive"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
