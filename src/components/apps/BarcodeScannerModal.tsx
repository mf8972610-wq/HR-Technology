import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  RefreshCw,
  Scan,
  Sparkles,
} from "lucide-react";

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: any[];
  onProductScanned: (product: any, scannedCode: string) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  products,
  onProductScanned,
}) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [continuousMode, setContinuousMode] = useState(true);
  const [lastScannedResult, setLastScannedResult] = useState<{
    code: string;
    product?: any;
    status: "success" | "not_found" | "out_of_stock";
    time: string;
  } | null>(null);

  // Audio Beep Synthesizer
  const playScanBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = 1850;
      gain.gain.value = 0.2;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {}
  };

  // Get Camera Devices
  useEffect(() => {
    if (!isOpen) return;

    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          const backCam = devices.find(
            (d) =>
              d.label.toLowerCase().includes("back") ||
              d.label.toLowerCase().includes("rear") ||
              d.label.toLowerCase().includes("environment")
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        } else {
          setScanError("No camera hardware detected on this device.");
        }
      })
      .catch((err) => {
        console.warn("Camera enumeration warning:", err);
        setScanError(
          "Camera access permission required. Please allow camera access in browser settings."
        );
      });
  }, [isOpen]);

  // Handle Code Detection
  const handleCodeScanned = (code: string) => {
    const cleanCode = code.trim();
    if (!cleanCode) return;

    if (
      lastScannedResult?.code === cleanCode &&
      Date.now() - new Date(lastScannedResult.time).getTime() < 1200
    ) {
      return;
    }

    if (soundEnabled) {
      playScanBeep();
    }

    const match = products.find(
      (p) =>
        (p.barcode && p.barcode.toString().trim() === cleanCode) ||
        p.id.toString() === cleanCode ||
        (p.multipleSNItems &&
          p.multipleSNItems.some(
            (m: any) => m.barcode && m.barcode.toString().trim() === cleanCode
          ))
    );

    const nowTime = new Date().toLocaleTimeString();

    if (!match) {
      setLastScannedResult({
        code: cleanCode,
        status: "not_found",
        time: nowTime,
      });
      return;
    }

    if (match.stock <= 0) {
      setLastScannedResult({
        code: cleanCode,
        product: match,
        status: "out_of_stock",
        time: nowTime,
      });
      return;
    }

    setLastScannedResult({
      code: cleanCode,
      product: match,
      status: "success",
      time: nowTime,
    });

    onProductScanned(match, cleanCode);

    if (!continuousMode) {
      setTimeout(() => {
        stopScanner();
        onClose();
      }, 600);
    }
  };

  // Start Scanner
  const startScanner = async (cameraId: string) => {
    setScanError(null);
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (e) {}
    }

    try {
      const html5QrCode = new Html5Qrcode("pos-barcode-scanner-view");
      scannerRef.current = html5QrCode;

      const config = {
        fps: 15,
        qrbox: { width: 260, height: 160 },
        aspectRatio: 1.3333,
      };

      await html5QrCode.start(
        cameraId ? { deviceId: { exact: cameraId } } : { facingMode: "environment" },
        config,
        (decodedText) => {
          handleCodeScanned(decodedText);
        },
        () => {}
      );
      setIsScanning(true);
    } catch (err: any) {
      console.error("Camera start error:", err);
      setScanError(
        err?.message ||
          "Unable to start video feed. Please ensure camera permissions are allowed."
      );
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {}
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        startScanner(selectedCameraId);
      }, 150);
      return () => {
        clearTimeout(timer);
        stopScanner();
      };
    } else {
      stopScanner();
    }
  }, [isOpen, selectedCameraId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl max-w-2xl w-full text-white overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
              <Scan size={22} className="animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <span>Barcode Scan Mode</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold rounded-md border border-emerald-500/30">
                  POS TERMINAL
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Point camera at product barcode or 1D/2D QR code
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                soundEnabled
                  ? "bg-slate-800 text-emerald-400 hover:bg-slate-700"
                  : "bg-slate-800 text-slate-500 hover:bg-slate-700"
              }`}
              title={soundEnabled ? "Mute scan sound" : "Enable scan beep"}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <button
              onClick={() => {
                stopScanner();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
            <div className="flex items-center gap-2">
              <Camera size={16} className="text-slate-400" />
              <select
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none text-slate-200 focus:border-emerald-500"
              >
                {cameras.length > 0 ? (
                  cameras.map((c, i) => (
                    <option key={`cam-${c.id || i}-${i}`} value={c.id}>
                      {c.label || `Camera ${c.id.substring(0, 5)}...`}
                    </option>
                  ))
                ) : (
                  <option value="">Default Device Camera</option>
                )}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setContinuousMode(!continuousMode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  continuousMode
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : "bg-slate-700/50 text-slate-400 border-slate-700"
                }`}
              >
                {continuousMode ? "Continuous Multi-Scan" : "Single Scan"}
              </button>

              <button
                onClick={() => startScanner(selectedCameraId)}
                className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl transition-all cursor-pointer"
                title="Restart Camera"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-black border-2 border-slate-800 shadow-inner flex items-center justify-center min-h-[260px]">
            <div id="pos-barcode-scanner-view" className="w-full h-full" />

            {isScanning && !scanError && (
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                <div className="w-[70%] h-[55%] border-2 border-emerald-500/60 rounded-2xl relative shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-400 -mt-1 -ml-1 rounded-tl"></div>
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-400 -mt-1 -mr-1 rounded-tr"></div>
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-400 -mb-1 -ml-1 rounded-bl"></div>
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-400 -mb-1 -mr-1 rounded-br"></div>

                  <div className="w-full h-0.5 bg-red-500/90 shadow-[0_0_12px_#ef4444] absolute top-1/2 -translate-y-1/2 animate-pulse"></div>
                </div>
                <div className="mt-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[11px] text-emerald-400 font-mono tracking-wider">
                  ALIGN BARCODE INSIDE FRAME
                </div>
              </div>
            )}

            {scanError && (
              <div className="absolute inset-0 bg-slate-900/95 p-6 flex flex-col items-center justify-center text-center space-y-3 z-20">
                <AlertCircle size={40} className="text-amber-400" />
                <p className="text-sm text-slate-300 max-w-sm font-medium">
                  {scanError}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => startScanner(selectedCameraId)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <RefreshCw size={14} />
                    <span>Retry Camera Permission</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {lastScannedResult && (
            <div
              className={`p-4 rounded-2xl border transition-all animate-fadeIn ${
                lastScannedResult.status === "success"
                  ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-200"
                  : lastScannedResult.status === "out_of_stock"
                  ? "bg-amber-950/40 border-amber-500/50 text-amber-200"
                  : "bg-rose-950/40 border-rose-500/50 text-rose-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {lastScannedResult.status === "success" && (
                    <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                      <CheckCircle2 size={20} />
                    </div>
                  )}
                  {lastScannedResult.status === "out_of_stock" && (
                    <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
                      <AlertCircle size={20} />
                    </div>
                  )}
                  {lastScannedResult.status === "not_found" && (
                    <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl">
                      <AlertCircle size={20} />
                    </div>
                  )}

                  <div>
                    {lastScannedResult.status === "success" && (
                      <>
                        <h4 className="font-bold text-sm text-white flex items-center gap-2">
                          <span>{lastScannedResult.product?.name}</span>
                          <span className="text-xs font-semibold text-emerald-400">
                            ৳ {lastScannedResult.product?.price}
                          </span>
                        </h4>
                        <p className="text-xs text-emerald-300/80">
                          Added to cart! Barcode:{" "}
                          <span className="font-mono font-bold">
                            {lastScannedResult.code}
                          </span>
                        </p>
                      </>
                    )}

                    {lastScannedResult.status === "out_of_stock" && (
                      <>
                        <h4 className="font-bold text-sm text-amber-200">
                          Out of Stock: {lastScannedResult.product?.name}
                        </h4>
                        <p className="text-xs text-amber-300/80">
                          Stock count is 0. Cannot add to cart.
                        </p>
                      </>
                    )}

                    {lastScannedResult.status === "not_found" && (
                      <>
                        <h4 className="font-bold text-sm text-rose-200">
                          Barcode Not Found: {lastScannedResult.code}
                        </h4>
                        <p className="text-xs text-rose-300/80">
                          No product registered with this barcode/SN code.
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] font-mono text-slate-400">
                    {lastScannedResult.time}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/60 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={14} className="text-emerald-400" />
                <span>Simulate Barcode Scans (Quick Test)</span>
              </h4>
              <span className="text-[10px] text-slate-400">
                Click any barcode to test scan action
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
              {products
                .filter((p) => p.barcode && p.barcode !== "-")
                .map((p, i) => (
                  <button
                    key={`sim-${p.id}-${i}`}
                    onClick={() => handleCodeScanned(p.barcode)}
                    className="p-2.5 bg-slate-900/80 hover:bg-slate-900 border border-slate-700/80 hover:border-emerald-500/50 rounded-xl text-left transition-all cursor-pointer group flex items-center justify-between"
                  >
                    <div className="truncate pr-2">
                      <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 truncate">
                        {p.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {p.barcode}
                      </div>
                    </div>
                    <div className="text-xs font-black text-emerald-400 shrink-0">
                      ৳ {p.price}
                    </div>
                  </button>
                ))}

              {products.filter((p) => p.barcode && p.barcode !== "-").length ===
                0 && (
                <div className="col-span-2 text-center text-xs text-slate-500 py-3 italic">
                  No registered product barcodes available for test simulation.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Powered by Web Camera &amp; 1D/2D Barcode Decoder
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            Done Scanning
          </button>
        </div>
      </div>
    </div>
  );
};
