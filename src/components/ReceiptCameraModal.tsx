import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  X, 
  RotateCw, 
  Check, 
  Upload, 
  AlertCircle, 
  RefreshCcw, 
  Sparkles,
  Maximize2
} from 'lucide-react';

interface ReceiptCameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageDataUrl: string) => void;
}

export const ReceiptCameraModal: React.FC<ReceiptCameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [flash, setFlash] = useState<boolean>(false);

  // Stop current active stream tracks
  const stopTracks = (activeStream: MediaStream | null) => {
    if (activeStream) {
      activeStream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
    }
  };

  // Launch camera stream
  const startCamera = async (mode: 'environment' | 'user') => {
    setIsLoading(true);
    setError(null);

    // Stop existing stream if any
    if (stream) {
      stopTracks(stream);
      setStream(null);
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsLoading(false);
      setError('Camera access is not supported by your current browser. You can upload an image file instead.');
      return;
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        await videoRef.current.play().catch(() => {});
      }
      setIsLoading(false);
    } catch (err: any) {
      console.warn('getUserMedia error:', err);
      setIsLoading(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission was denied. Please allow camera permissions in your browser address bar, or upload a photo instead.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera device detected on this computer. You can upload a photo of your receipt below.');
      } else {
        setError(`Unable to open camera (${err.message || 'unknown error'}). You can upload a receipt photo file instead.`);
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCapturedImage(null);
      setError(null);
      startCamera(facingMode);
    } else {
      stopTracks(stream);
      setStream(null);
    }

    return () => {
      stopTracks(stream);
    };
  }, [isOpen]);

  const handleToggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (!capturedImage) {
      startCamera(nextMode);
    }
  };

  const handleCapture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    
    // Create an offscreen canvas to capture frame
    const canvas = document.createElement('canvas');
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Trigger visual camera shutter flash
    setFlash(true);
    setTimeout(() => setFlash(false), 180);

    ctx.drawImage(video, 0, 0, width, height);

    // Save as JPEG data URL with standard high quality
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedImage(dataUrl);

    // Stop video tracks while previewing
    stopTracks(stream);
    setStream(null);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera(facingMode);
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      stopTracks(stream);
      onClose();
    }
  };

  const handleClose = () => {
    stopTracks(stream);
    setStream(null);
    onClose();
  };

  // Fallback direct file input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setCapturedImage(dataUrl);
        stopTracks(stream);
        setStream(null);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div
      id="receipt-camera-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in duration-200"
    >
      <div
        id="receipt-camera-modal-content"
        className="bg-slate-900 border border-slate-700 text-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="bg-slate-800/90 border-b border-slate-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-400" />
            <span className="font-bold text-sm text-slate-100">
              Receipt Camera (রসিদের ছবি তুলুন)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!capturedImage && !error && (
              <button
                type="button"
                onClick={handleToggleFacingMode}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 text-xs flex items-center gap-1 transition-colors cursor-pointer"
                title={`Switch camera (Current: ${facingMode === 'environment' ? 'Rear / Document' : 'Front'})`}
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Flip</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700 transition-colors cursor-pointer"
              title="Close camera"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewfinder / Capture Canvas Area */}
        <div className="relative bg-black w-full aspect-4/3 sm:aspect-16/10 flex items-center justify-center overflow-hidden">
          {/* Shutter flash effect */}
          {flash && (
            <div className="absolute inset-0 bg-white z-30 pointer-events-none transition-opacity duration-200 opacity-90" />
          )}

          {capturedImage ? (
            /* Preview of Captured Receipt Image */
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              <img
                src={capturedImage}
                alt="Captured Physical Receipt"
                className="max-h-full max-w-full object-contain"
              />
              <div className="absolute top-2 left-2 bg-slate-900/80 border border-slate-700 text-emerald-400 px-2 py-0.5 rounded text-[11px] font-mono flex items-center gap-1 shadow-sm">
                <Check className="w-3 h-3 text-emerald-400" />
                <span>Photo Captured</span>
              </div>
            </div>
          ) : error ? (
            /* Error / Permission Blocked Message */
            <div className="p-6 text-center flex flex-col items-center justify-center gap-3 text-slate-300 max-w-sm">
              <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
                <AlertCircle className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-rose-300">{error}</p>
              <p className="text-[11px] text-slate-400">
                You can select or take a photo using your device file picker:
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload / Choose Receipt Photo</span>
              </button>
            </div>
          ) : (
            /* Live Camera Video Feed */
            <div className="relative w-full h-full flex items-center justify-center">
              {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 z-20">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-slate-300 font-mono">Initializing camera...</span>
                </div>
              )}

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Viewfinder Receipt Alignment Guide Grid */}
              <div className="absolute inset-6 border border-white/40 border-dashed rounded-md pointer-events-none flex flex-col justify-between p-2">
                <div className="flex justify-between">
                  <span className="w-3 h-3 border-t-2 border-l-2 border-blue-400 -mt-1 -ml-1" />
                  <span className="w-3 h-3 border-t-2 border-r-2 border-blue-400 -mt-1 -mr-1" />
                </div>
                <div className="text-center">
                  <span className="bg-black/60 text-slate-200 text-[10px] px-2 py-0.5 rounded font-mono select-none">
                    Align physical receipt / cash memo here
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="w-3 h-3 border-b-2 border-l-2 border-blue-400 -mb-1 -ml-1" />
                  <span className="w-3 h-3 border-b-2 border-r-2 border-blue-400 -mb-1 -mr-1" />
                </div>
              </div>
            </div>
          )}

          {/* Hidden fallback file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-800/90 border-t border-slate-700 px-4 py-3 flex items-center justify-between gap-3">
          {capturedImage ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Attach to Voucher</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-700/60 transition-colors cursor-pointer"
                title="Select receipt photo from your files"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="text-[11px]">Upload File</span>
              </button>

              {!error && (
                <button
                  type="button"
                  onClick={handleCapture}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 text-white px-5 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-900/40 cursor-pointer transition-all mx-auto"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Receipt Photo</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="text-slate-400 hover:text-slate-200 text-xs px-2.5 py-1 rounded hover:bg-slate-700/60 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
