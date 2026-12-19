import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

interface ElectronUpdateInfo {
  status: 'checking' | 'available' | 'downloading' | 'downloaded' | 'error' | 'up-to-date';
  version?: string;
  percent?: number;
  message?: string;
}

interface ElectronAppAPI {
  getVersion?: () => Promise<string>;
  checkForUpdates?: () => Promise<void>;
  restartAndInstall?: () => Promise<void>;
  onUpdateStatus?: (callback: (info: ElectronUpdateInfo) => void) => () => void;
}

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [updateInfo, setUpdateInfo] = useState<ElectronUpdateInfo | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const api = (window as unknown as { electronApp?: ElectronAppAPI }).electronApp;
    const unsubscribe = api?.onUpdateStatus?.((info) => {
      if (info.status === 'up-to-date' || info.status === 'checking') return;
      setUpdateInfo(info);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  if (updateInfo?.status === 'downloaded') {
    return (
      <div className="fixed bottom-4 right-4 z-[200] flex items-center gap-3 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xl">
        <RefreshCw size={14} />
        <span>নতুন আপডেট (v{updateInfo.version}) প্রস্তুত!</span>
        <button
          type="button"
          onClick={() => {
            const api = (window as unknown as { electronApp?: ElectronAppAPI }).electronApp;
            api?.restartAndInstall?.();
          }}
          className="rounded-lg bg-white px-2.5 py-1 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
        >
          রিস্টার্ট ও আপডেট
        </button>
      </div>
    );
  }

  if (updateInfo?.status === 'downloading') {
    return (
      <div className="fixed bottom-4 right-4 z-[200] flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xl">
        <RefreshCw size={14} className="animate-spin" />
        <span>আপডেট ডাউনলোড হচ্ছে... {Math.round(updateInfo.percent ?? 0)}%</span>
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="fixed bottom-4 left-4 z-[200] flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-xl">
        <WifiOff size={14} />
        <span>অফলাইন মোড — সংরক্ষিত ডাটা ব্যবহার হচ্ছে।</span>
      </div>
    );
  }

  return null;
};
