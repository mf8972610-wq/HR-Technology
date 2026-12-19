import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  MapPin,
  LocateFixed,
  Search,
  Loader2,
  X,
  CheckCircle2,
  Navigation,
  Compass,
} from "lucide-react";
import {
  SavedWeatherLocation,
  LocationMode,
  searchAnyLocation,
  reverseGeocodeExact,
  getExactCurrentPosition,
  persistAndBroadcastLocation,
} from "../utils/locationService";
import { cn } from "../lib/utils";

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: SavedWeatherLocation;
  currentMode: LocationMode;
  onLocationSelected: (loc: SavedWeatherLocation, mode: LocationMode) => void;
}

const POPULAR_LOCATIONS: SavedWeatherLocation[] = [
  { name: "Dhaka, Bangladesh", fullAddress: "Dhaka, Bangladesh", lat: 23.8103, lon: 90.4125 },
  { name: "Chattogram, Bangladesh", fullAddress: "Chattogram, Bangladesh", lat: 22.3569, lon: 91.7832 },
  { name: "Sylhet, Bangladesh", fullAddress: "Sylhet, Bangladesh", lat: 24.8949, lon: 91.8687 },
  { name: "Rajshahi, Bangladesh", fullAddress: "Rajshahi, Bangladesh", lat: 24.3745, lon: 88.6042 },
  { name: "Khulna, Bangladesh", fullAddress: "Khulna, Bangladesh", lat: 22.8456, lon: 89.5403 },
  { name: "Makkah, Saudi Arabia", fullAddress: "Makkah, Saudi Arabia", lat: 21.4225, lon: 39.8262 },
];

export function LocationPickerModal({
  isOpen,
  onClose,
  currentLocation,
  currentMode,
  onLocationSelected,
}: LocationPickerModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SavedWeatherLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setGpsError(null);
    setManualLat(currentLocation.lat.toFixed(5));
    setManualLon(currentLocation.lon.toFixed(5));
  }, [isOpen, currentLocation.lat, currentLocation.lon]);

  useEffect(() => {
    if (!isOpen) return;
    if (query.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    const timer = setTimeout(async () => {
      const found = await searchAnyLocation(query);
      if (!cancelled) {
        setResults(found);
        setIsSearching(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleUseRealTimeExactGps = async () => {
    setIsLocatingGps(true);
    setGpsError(null);
    try {
      const pos = await getExactCurrentPosition();
      const { latitude, longitude, accuracy } = pos.coords;
      const rev = await reverseGeocodeExact(latitude, longitude);
      const exactLoc: SavedWeatherLocation = {
        name: rev.name,
        fullAddress: rev.fullAddress,
        lat: latitude,
        lon: longitude,
        accuracyMeters: Math.round(accuracy),
        isLiveGps: true,
      };
      persistAndBroadcastLocation(exactLoc, "live-gps");
      onLocationSelected(exactLoc, "live-gps");
      onClose();
    } catch (err: any) {
      const code = err?.code;
      if (code === 1) {
        setGpsError(
          "Location permission is blocked in your browser. Please allow location access from the address bar or search for a place below."
        );
      } else {
        setGpsError(
          "Could not get a live GPS signal. Please try again or search for a place below."
        );
      }
    } finally {
      setIsLocatingGps(false);
    }
  };

  const handleSelectPlace = (loc: SavedWeatherLocation) => {
    const chosen: SavedWeatherLocation = {
      ...loc,
      isLiveGps: false,
    };
    persistAndBroadcastLocation(chosen, "manual");
    onLocationSelected(chosen, "manual");
    setQuery("");
    onClose();
  };

  const handleApplyExactCoordinates = async (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setGpsError("Please enter valid Latitude (-90 to 90) and Longitude (-180 to 180).");
      return;
    }
    setIsLocatingGps(true);
    setGpsError(null);
    try {
      const rev = await reverseGeocodeExact(lat, lon);
      const customCoordLoc: SavedWeatherLocation = {
        name: rev.name,
        fullAddress: rev.fullAddress,
        lat,
        lon,
        isLiveGps: false,
      };
      persistAndBroadcastLocation(customCoordLoc, "manual");
      onLocationSelected(customCoordLoc, "manual");
      onClose();
    } finally {
      setIsLocatingGps(false);
    }
  };

  const bboxDelta = 0.012;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${(
    currentLocation.lon - bboxDelta
  ).toFixed(5)}%2C${(currentLocation.lat - bboxDelta).toFixed(5)}%2C${(
    currentLocation.lon + bboxDelta
  ).toFixed(5)}%2C${(currentLocation.lat + bboxDelta).toFixed(
    5
  )}&layer=mapnik&marker=${currentLocation.lat.toFixed(6)}%2C${currentLocation.lon.toFixed(6)}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-[#0b1120] border border-slate-700/80 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <MapPin size={22} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                Location Setup &amp; Live GPS
              </h3>
              <p className="text-xs text-slate-400">
                Set any town, area, city, or country, or turn on live GPS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Current Active Location, Map & Coordinates */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-4 flex-1 flex flex-col">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span
                      className={cn(
                        "font-bold",
                        currentMode === "live-gps" ? "text-emerald-400" : "text-sky-400"
                      )}
                    >
                      {currentMode === "live-gps"
                        ? "● Live Exact GPS Active"
                        : "● Custom Selected Location"}
                    </span>
                    {currentLocation.accuracyMeters ? (
                      <span className="text-slate-400">
                        · Accuracy ±{currentLocation.accuracyMeters}m
                      </span>
                    ) : null}
                  </div>
                  <div className="text-base font-extrabold text-white mt-1">
                    {currentLocation.name}
                  </div>
                  {currentLocation.fullAddress && (
                    <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                      {currentLocation.fullAddress}
                    </div>
                  )}
                  <div className="text-xs font-mono text-slate-400 mt-1 tabular-nums">
                    Lat: {currentLocation.lat.toFixed(5)}° · Lon: {currentLocation.lon.toFixed(5)}°
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isLocatingGps}
                  onClick={handleUseRealTimeExactGps}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-colors cursor-pointer shrink-0"
                >
                  {isLocatingGps ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <LocateFixed size={16} />
                  )}
                  <span>Use Live GPS Location</span>
                </button>
              </div>

              {gpsError && (
                <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2.5">
                  {gpsError}
                </div>
              )}

              {/* Large Live Street-Level Map Pin Preview */}
              <div className="h-72 sm:h-80 lg:flex-1 lg:min-h-[340px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative">
                <iframe
                  title="Exact Location Map"
                  src={osmEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Exact GPS Coordinate Input */}
            <form
              onSubmit={handleApplyExactCoordinates}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-2.5"
            >
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Compass size={14} className="text-amber-400" />
                <span>Set by Exact Latitude / Longitude:</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="number"
                  step="any"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  placeholder="Latitude (e.g. 23.8103)"
                  className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-amber-400 tabular-nums"
                />
                <input
                  type="number"
                  step="any"
                  value={manualLon}
                  onChange={(e) => setManualLon(e.target.value)}
                  placeholder="Longitude (e.g. 90.4125)"
                  className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-amber-400 tabular-nums"
                />
                <button
                  type="submit"
                  disabled={isLocatingGps}
                  className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Set Coordinates
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Search & Quick Presets */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-3 flex-1 flex flex-col">
              <label className="text-sm font-bold text-slate-200 block">
                Search any place name:
              </label>
              <div className="relative">
                <Search size={17} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., Mirpur 10, Motijheel, Uttara, Sylhet, Makkah..."
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                />
                {isSearching && (
                  <Loader2 size={16} className="animate-spin text-sky-400 absolute right-3.5 top-3.5" />
                )}
              </div>

              {results.length > 0 && (
                <div className="rounded-2xl bg-slate-950 border border-slate-700/80 divide-y divide-slate-800 max-h-72 overflow-y-auto custom-scrollbar">
                  {results.map((item, idx) => (
                    <button
                      type="button"
                      key={`${item.lat}-${item.lon}-${idx}`}
                      onClick={() => handleSelectPlace(item)}
                      className="w-full text-left px-4 py-3 hover:bg-slate-800/80 transition-colors flex items-start justify-between gap-3 cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white group-hover:text-sky-300 truncate">
                          {item.name}
                        </div>
                        {item.fullAddress && (
                          <div className="text-xs text-slate-400 truncate mt-0.5">
                            {item.fullAddress}
                          </div>
                        )}
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                          {item.lat.toFixed(4)}°, {item.lon.toFixed(4)}°
                        </div>
                      </div>
                      <CheckCircle2
                        size={17}
                        className="text-sky-400 opacity-0 group-hover:opacity-100 shrink-0 mt-1 transition-opacity"
                      />
                    </button>
                  ))}
                </div>
              )}

              {query.trim().length >= 2 && !isSearching && results.length === 0 && (
                <div className="text-center py-5 px-3 text-xs text-slate-400 bg-slate-950/70 rounded-xl border border-slate-800">
                  No locations found. Try checking the spelling or using a broader name.
                </div>
              )}

              {/* Quick Presets */}
              <div className="space-y-2.5 pt-3 border-t border-slate-800 mt-auto">
                <span className="text-xs font-bold text-slate-300 block">
                  Quick Location Presets:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {POPULAR_LOCATIONS.map((preset) => (
                    <button
                      type="button"
                      key={preset.name}
                      onClick={() => handleSelectPlace(preset)}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-xs font-semibold text-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Navigation size={13} className="text-sky-400 shrink-0" />
                      <span className="truncate">{preset.name.split(",")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
