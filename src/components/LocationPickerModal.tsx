import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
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

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
const MAPS_LIBRARIES: ("marker")[] = ["marker"];
const MAPS_ATTRIBUTION_IDS = ["gmp_mcp_codeassist_v1_aistudio"];

function MapCameraSync({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  const isInitialRef = useRef(true);

  useEffect(() => {
    if (!map) return;
    if (isInitialRef.current) {
      isInitialRef.current = false;
      map.setCenter({ lat, lng: lon });
      return;
    }
    map.panTo({ lat, lng: lon });
  }, [map, lat, lon]);

  return null;
}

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
  const [isResolvingPin, setIsResolvingPin] = useState(false);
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
        isLiveGps: !pos.isApproximateIp,
      };
      persistAndBroadcastLocation(exactLoc, pos.isApproximateIp ? "manual" : "live-gps");
      onLocationSelected(exactLoc, pos.isApproximateIp ? "manual" : "live-gps");
      if (pos.isApproximateIp) {
        setGpsError(
          "Approximate location detected via internet network (desktop GPS unavailable). Search or click the map to refine."
        );
      } else {
        onClose();
      }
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

  const handleMapClick = async (ev: MapMouseEvent) => {
    const clickedLatLng = ev.detail?.latLng;
    if (!clickedLatLng) return;
    const { lat, lng: lon } = clickedLatLng;
    setIsResolvingPin(true);
    setGpsError(null);
    setManualLat(lat.toFixed(5));
    setManualLon(lon.toFixed(5));
    try {
      const rev = await reverseGeocodeExact(lat, lon);
      const pickedLoc: SavedWeatherLocation = {
        name: rev.name,
        fullAddress: rev.fullAddress,
        lat,
        lon,
        isLiveGps: false,
      };
      persistAndBroadcastLocation(pickedLoc, "manual");
      onLocationSelected(pickedLoc, "manual");
    } catch {
      const fallbackLoc: SavedWeatherLocation = {
        name: `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`,
        fullAddress: `${lat.toFixed(5)}, ${lon.toFixed(5)}`,
        lat,
        lon,
        isLiveGps: false,
      };
      persistAndBroadcastLocation(fallbackLoc, "manual");
      onLocationSelected(fallbackLoc, "manual");
    } finally {
      setIsResolvingPin(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center p-1 sm:p-2 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-[#0b1120] border border-slate-700/80 rounded-2xl sm:rounded-3xl w-[98vw] max-w-[98vw] overflow-hidden shadow-2xl text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <MapPin size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Location Setup &amp; Live GPS
              </h3>
              <p className="text-[11px] text-slate-400">
                Set any town, area, city, or country, or turn on live GPS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-2 sm:p-3 space-y-4 max-h-[92vh] overflow-y-auto custom-scrollbar">
          {/* Current Active Location & Live Exact GPS Trigger */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-2 sm:p-3 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3 px-1">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] font-mono">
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
                  {isResolvingPin && (
                    <span className="text-amber-300 inline-flex items-center gap-1">
                      <Loader2 size={11} className="animate-spin" />
                      <span>Updating pin...</span>
                    </span>
                  )}
                </div>
                <div className="text-sm font-extrabold text-white mt-1 truncate">
                  {currentLocation.name}
                </div>
                {currentLocation.fullAddress && (
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                    {currentLocation.fullAddress}
                  </div>
                )}
                <div className="text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                  Lat: {currentLocation.lat.toFixed(5)}° · Lon: {currentLocation.lon.toFixed(5)}°
                  <span className="text-slate-500 ml-2">
                    · Click anywhere on the map to pin a location
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={isLocatingGps}
                onClick={handleUseRealTimeExactGps}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-colors cursor-pointer shrink-0"
              >
                {isLocatingGps ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <LocateFixed size={15} />
                )}
                <span>Use Live GPS Location</span>
              </button>
            </div>

            {gpsError && (
              <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3 py-2">
                {gpsError}
              </div>
            )}

            {/* Full-Width Interactive Google Maps Preview */}
            <div className="h-[460px] sm:h-[520px] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative">
              {GOOGLE_MAPS_API_KEY ? (
                <APIProvider
                  apiKey={GOOGLE_MAPS_API_KEY}
                  language="en"
                  region="BD"
                  libraries={MAPS_LIBRARIES}
                >
                  <Map
                    defaultCenter={{ lat: currentLocation.lat, lng: currentLocation.lon }}
                    defaultZoom={16}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={MAPS_ATTRIBUTION_IDS}
                    gestureHandling="greedy"
                    mapTypeControl={true}
                    streetViewControl={true}
                    fullscreenControl={true}
                    zoomControl={true}
                    clickableIcons={true}
                    onClick={handleMapClick}
                    style={{ width: "100%", height: "100%" }}
                  >
                    <MapCameraSync lat={currentLocation.lat} lon={currentLocation.lon} />
                    <AdvancedMarker
                      position={{ lat: currentLocation.lat, lng: currentLocation.lon }}
                      title={currentLocation.name}
                    />
                  </Map>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col bg-slate-950">
                  <div className="px-3 py-1.5 bg-amber-500/10 border-b border-amber-500/25 text-[11px] text-amber-300 flex items-center justify-between gap-2 shrink-0">
                    <span>
                      Showing OpenStreetMap preview (Google Maps key not bundled in this build).
                    </span>
                    <span className="font-mono text-amber-200/80 hidden sm:inline">
                      Add VITE_GOOGLE_MAPS_API_KEY secret for Google Maps
                    </span>
                  </div>
                  <iframe
                    title="Exact Location Map"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${(
                      currentLocation.lon - 0.012
                    ).toFixed(5)}%2C${(currentLocation.lat - 0.012).toFixed(5)}%2C${(
                      currentLocation.lon + 0.012
                    ).toFixed(5)}%2C${(currentLocation.lat + 0.012).toFixed(
                      5
                    )}&layer=mapnik&marker=${currentLocation.lat.toFixed(
                      6
                    )}%2C${currentLocation.lon.toFixed(6)}`}
                    className="w-full flex-1 border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Search ANY Place in the World (Bengali or English) */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-200 block">
              Search any place name:
            </label>
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., Mirpur 10, Uttara, Sylhet, Tongi, Makkah, London..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
              {isSearching && (
                <Loader2 size={15} className="animate-spin text-sky-400 absolute right-3.5 top-3" />
              )}
            </div>

            {results.length > 0 && (
              <div className="rounded-2xl bg-slate-900 border border-slate-700/80 divide-y divide-slate-800 max-h-52 overflow-y-auto custom-scrollbar">
                {results.map((item, idx) => (
                  <button
                    type="button"
                    key={`${item.lat}-${item.lon}-${idx}`}
                    onClick={() => handleSelectPlace(item)}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-800/80 transition-colors flex items-start justify-between gap-3 cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-sky-300 truncate">
                        {item.name}
                      </div>
                      {item.fullAddress && (
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {item.fullAddress}
                        </div>
                      )}
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5 tabular-nums">
                        {item.lat.toFixed(4)}°, {item.lon.toFixed(4)}°
                      </div>
                    </div>
                    <CheckCircle2
                      size={16}
                      className="text-sky-400 opacity-0 group-hover:opacity-100 shrink-0 mt-1 transition-opacity"
                    />
                  </button>
                ))}
              </div>
            )}

            {query.trim().length >= 2 && !isSearching && results.length === 0 && (
              <div className="text-center py-3 text-xs text-slate-400 bg-slate-900/60 rounded-xl border border-slate-800">
                No locations found. Try checking the spelling or using a broader name.
              </div>
            )}
          </div>

          {/* Quick Presets */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 block">
              Quick Location Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              {POPULAR_LOCATIONS.map((preset) => (
                <button
                  type="button"
                  key={preset.name}
                  onClick={() => handleSelectPlace(preset)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Navigation size={11} className="text-sky-400" />
                  <span>{preset.name.split(",")[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Exact GPS Coordinate Input */}
          <form
            onSubmit={handleApplyExactCoordinates}
            className="pt-3 border-t border-slate-800/80 space-y-2"
          >
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
              <Compass size={12} className="text-amber-400" />
              <span>Set by Exact Latitude / Longitude:</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="number"
                step="any"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                placeholder="Latitude (e.g. 23.8103)"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-amber-400 tabular-nums"
              />
              <input
                type="number"
                step="any"
                value={manualLon}
                onChange={(e) => setManualLon(e.target.value)}
                placeholder="Longitude (e.g. 90.4125)"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-amber-400 tabular-nums"
              />
              <button
                type="submit"
                disabled={isLocatingGps}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Set Coordinates
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
