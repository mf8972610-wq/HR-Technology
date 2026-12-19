import React, { useState, useEffect } from 'react';
import { Database, Server, Cpu, Clock, Shield, Globe } from 'lucide-react';
import { DatabaseConfig } from '../types';
import { formatBengaliDate, formatBengaliTime } from '../utils/bengaliDateTime';

interface StatusBarProps {
  activeDb: DatabaseConfig;
  voucherCount: number;
  totalAmount: number;
  autoBackupOnSave?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  activeDb,
  voucherCount,
  totalAmount,
  autoBackupOnSave = false,
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [showBengaliClock, setShowBengaliClock] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = showBengaliClock
    ? formatBengaliTime(currentDate)
    : currentDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });

  return (
    <footer className="bg-slate-800 border-t border-slate-700 text-slate-300 text-[10px] select-none flex flex-wrap items-center justify-between px-3 py-1 font-mono">
      {/* Left: Connection Details */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white">ONLINE</span>
        </div>

        <span className="text-slate-600">|</span>

        <div className="flex items-center gap-1 text-slate-300">
          <Server className="w-3 h-3 text-slate-400" />
          <span>{activeDb.server}:{activeDb.port}</span>
        </div>

        <span className="text-slate-600">|</span>

        <div className="flex items-center gap-1 text-slate-300">
          <Database className="w-3 h-3 text-amber-400" />
          <span>Catalog: <strong className="text-white font-sans">{activeDb.catalog}</strong></span>
        </div>
      </div>

      {/* Center: Record stats */}
      <div className="hidden sm:flex items-center gap-3">
        <span>Vouchers: <strong className="text-white">{voucherCount}</strong></span>
        <span className="text-slate-600">|</span>
        <span>Debit Total: <strong className="text-emerald-400">৳ {totalAmount.toLocaleString('en-US')}</strong></span>
        <span className="text-slate-600">|</span>
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${autoBackupOnSave ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
          <span className={autoBackupOnSave ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
            Auto-Backup: {autoBackupOnSave ? 'ON' : 'OFF'}
          </span>
        </span>
      </div>

      {/* Right: Runtime info & Clock */}
      <div className="flex items-center gap-3">
        <span className="hidden xl:inline text-slate-400">
          <kbd className="bg-slate-700/80 text-slate-200 px-1 py-0.5 rounded font-sans text-[9px] border border-slate-600">Ctrl+N</kbd> New • <kbd className="bg-slate-700/80 text-slate-200 px-1 py-0.5 rounded font-sans text-[9px] border border-slate-600">Ctrl+P</kbd> Print • <kbd className="bg-slate-700/80 text-slate-200 px-1 py-0.5 rounded font-sans text-[9px] border border-slate-600">Ctrl+Shift+F1</kbd> Model • <kbd className="bg-slate-700/80 text-slate-200 px-1 py-0.5 rounded font-sans text-[9px] border border-slate-600">F12</kbd> Backup
        </span>
        <span className="text-slate-600 hidden xl:inline">|</span>
        <span className="hidden md:inline text-slate-400">
          .NET 4.7.2 / DevExpress v21.1
        </span>
        <span className="text-slate-600 hidden md:inline">|</span>
        <button
          onClick={() => setShowBengaliClock(!showBengaliClock)}
          title="Toggle Bengali / English Clock"
          className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-1.5 py-0.5 rounded text-[9px] text-amber-300 cursor-pointer transition-colors"
        >
          <Globe className="w-2.5 h-2.5" />
          <span>{showBengaliClock ? 'বাংলা' : 'EN'}</span>
        </button>
        <span className="text-slate-600">|</span>
        <div className="flex items-center gap-1 text-slate-200">
          <Clock className="w-3 h-3 text-slate-400" />
          <span className="font-semibold text-emerald-400">{timeStr}</span>
        </div>
      </div>
    </footer>
  );
};
