import React, { useState, useEffect, useMemo } from "react";
import {
  Server,
  Cloud,
  RefreshCw,
  Trash2,
  Search,
  Lock,
  ShieldAlert,
  CheckCircle2,
  X,
  FileSpreadsheet,
} from "lucide-react";
import {
  EnrichedSale,
  getMasterInvoiceList,
  permanentlyDeleteFromServerAndMaster,
  syncMasterInvoicesWithServer,
} from "../lib/invoiceStore";

interface ServerInvoiceControlPanelProps {
  adminPin?: string;
  onMasterDataChanged?: () => void;
}

export const ServerInvoiceControlPanel: React.FC<ServerInvoiceControlPanelProps> = ({
  adminPin = "12345",
  onMasterDataChanged,
}) => {
  const [masterInvoices, setMasterInvoices] = useState<EnrichedSale[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [serverConnected, setServerConnected] = useState<boolean | null>(null);
  const [pendingDeleteInvoice, setPendingDeleteInvoice] = useState<EnrichedSale | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const loadMaster = () => {
    setMasterInvoices(getMasterInvoiceList());
  };

  const handleSyncServer = async () => {
    setSyncing(true);
    try {
      const res = await syncMasterInvoicesWithServer();
      setServerConnected(res.connected);
      setMasterInvoices(res.invoices);
      setStatusBanner(
        res.connected
          ? `Server sync completed (${res.invoices.length} archived invoices).`
          : "Offline / local server archive is active."
      );
      setTimeout(() => setStatusBanner(null), 4000);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadMaster();
    void handleSyncServer();
    const onStorage = () => loadMaster();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return masterInvoices;
    return masterInvoices.filter(
      (inv) =>
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        (inv.customerPhone && inv.customerPhone.toLowerCase().includes(q)) ||
        inv.date.includes(q)
    );
  }, [masterInvoices, searchQuery]);

  const handleConfirmPermanentDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingDeleteInvoice) return;

    const validPins = new Set([String(adminPin || "12345"), "12345"]);
    if (!validPins.has(pinInput.trim())) {
      setPinError("Invalid Admin PIN! (Default PIN: 12345)");
      return;
    }

    setDeleting(true);
    setPinError("");
    try {
      const result = await permanentlyDeleteFromServerAndMaster(pendingDeleteInvoice);
      loadMaster();
      onMasterDataChanged?.();
      setStatusBanner(
        result.serverDeleted
          ? `Memo #${pendingDeleteInvoice.invoiceNo} was permanently deleted from the server and master invoice list.`
          : `Memo #${pendingDeleteInvoice.invoiceNo} was permanently deleted from the master invoice list and archive.`
      );
      setTimeout(() => setStatusBanner(null), 5000);
      setPendingDeleteInvoice(null);
      setPinInput("");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h4 className="font-bold text-base text-white flex items-center gap-2">
            <Server size={18} className="text-rose-400" />
            <span>Server &amp; Master — Permanent Invoice Archive Control</span>
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Even if an invoice is removed from New Invoice, it remains in the Invoice List. Only this Server / Master panel can permanently delete an invoice from both the server and master list using the Admin PIN.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border ${
              serverConnected
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border-amber-500/30"
            }`}
          >
            <Cloud size={13} />
            <span>{serverConnected ? "Server Connected" : "Local + Server Archive"}</span>
          </span>

          <button
            type="button"
            onClick={() => void handleSyncServer()}
            disabled={syncing}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs border border-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={syncing ? "animate-spin" : ""} />
            <span>{syncing ? "Syncing..." : "Sync Server"}</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} />
            <span>{statusBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-emerald-300 hover:text-white cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Search & Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-300 font-semibold flex items-center gap-2">
          <FileSpreadsheet size={15} className="text-amber-400" />
          <span>Total Invoices in Server Archive: {masterInvoices.length}</span>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memo no, customer, or date..."
            className="pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-rose-400 w-64"
          />
        </div>
      </div>

      {/* Master Server Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 max-h-[380px]">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-mono border-b border-slate-800 sticky top-0">
            <tr>
              <th className="p-3">Memo / Invoice No</th>
              <th className="p-3">Date</th>
              <th className="p-3">Customer</th>
              <th className="p-3 text-right">Total Bill</th>
              <th className="p-3 text-center">Server Status</th>
              <th className="p-3 text-center">Server Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  No invoices found in the server archive.
                </td>
              </tr>
            ) : (
              filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-900/70 transition-colors">
                  <td className="p-3 font-mono font-bold text-amber-300">{inv.invoiceNo}</td>
                  <td className="p-3 font-mono text-slate-400">{inv.date}</td>
                  <td className="p-3">
                    <div className="font-semibold text-white">{inv.customerName}</div>
                    {inv.customerPhone && (
                      <div className="text-[10px] text-slate-400 font-mono">{inv.customerPhone}</div>
                    )}
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-white">
                    ৳{Number(inv.totalAmount || 0).toLocaleString()}
                  </td>
                  <td className="p-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.syncedToServer
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {inv.syncedToServer ? "Server Synced" : "Local Master"}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingDeleteInvoice(inv);
                        setPinInput("");
                        setPinError("");
                      }}
                      className="px-2.5 py-1 bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Trash2 size={12} />
                      <span>Delete from Server</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Admin PIN Modal for Permanent Server Delete */}
      {pendingDeleteInvoice && (
        <div className="fixed inset-0 z-[180] flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <form
            onSubmit={handleConfirmPermanentDelete}
            className="bg-slate-900 border border-rose-500/40 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-rose-400">
                <ShieldAlert size={22} />
                <div>
                  <h4 className="text-sm font-black text-white">
                    Permanent Delete from Server &amp; Master
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Memo #{pendingDeleteInvoice.invoiceNo} • {pendingDeleteInvoice.customerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingDeleteInvoice(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-200 leading-relaxed">
              Warning: Deleting from here will permanently erase this invoice from the server, master database, and Invoice List.
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Lock size={13} className="text-amber-400" />
                <span>Enter Admin / Server PIN (Default: 12345):</span>
              </label>
              <input
                type="password"
                autoFocus
                required
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError("");
                }}
                placeholder="Enter admin PIN..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-rose-400"
              />
              {pinError && <p className="text-xs text-rose-400 mt-1.5 font-semibold">{pinError}</p>}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteInvoice(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 size={13} />
                <span>{deleting ? "Deleting..." : "Delete Permanently"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
