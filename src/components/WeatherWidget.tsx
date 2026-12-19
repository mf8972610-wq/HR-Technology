import React, { useState, useEffect, useRef } from "react";
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Wind,
  Droplets,
  MapPin,
  Loader2,
  CloudFog,
  CloudDrizzle,
  Maximize2,
  LocateFixed,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useDesktopStore } from "../store/desktopStore";
import {
  SavedWeatherLocation,
  LocationMode,
  getSavedLocation,
  getSavedLocationMode,
  persistAndBroadcastLocation,
  reverseGeocodeExact,
  getExactCurrentPosition,
  distanceInMeters,
} from "../utils/locationService";
import { LocationPickerModal } from "./LocationPickerModal";

interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: number;
}

interface WeatherWidgetProps {
  onOpen?: () => void;
}

export function WeatherWidget({ onOpen }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { openApp } = useDesktopStore();

  const [location, setLocation] = useState<SavedWeatherLocation>(() => getSavedLocation());
  const [locationMode, setLocationMode] = useState<LocationMode>(() => getSavedLocationMode());
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isLocatingQuickGps, setIsLocatingQuickGps] = useState(false);

  const lastReverseGeocodedRef = useRef<{ lat: number; lon: number } | null>(null);

  // Listen for location updates from WeatherApp or LocationPickerModal
  useEffect(() => {
    const handleLocationChanged = (e: Event) => {
      const custom = e as CustomEvent<{ location: SavedWeatherLocation; mode: LocationMode }>;
      if (custom.detail?.location) {
        setLocation(custom.detail.location);
      }
      if (custom.detail?.mode) {
        setLocationMode(custom.detail.mode);
      }
    };

    window.addEventListener("weatherLocationChanged", handleLocationChanged);
    return () => window.removeEventListener("weatherLocationChanged", handleLocationChanged);
  }, []);

  // Real-Time Exact GPS Tracking when mode === "live-gps"
  useEffect(() => {
    if (locationMode !== "live-gps") return;
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    let isCancelled = false;

    const applyPosition = async (pos: GeolocationPosition) => {
      if (isCancelled) return;
      const { latitude, longitude, accuracy } = pos.coords;

      const prevGeo = lastReverseGeocodedRef.current;
      const movedEnough =
        !prevGeo || distanceInMeters(prevGeo.lat, prevGeo.lon, latitude, longitude) > 25;

      if (movedEnough) {
        lastReverseGeocodedRef.current = { lat: latitude, lon: longitude };
        const rev = await reverseGeocodeExact(latitude, longitude);
        if (isCancelled) return;
        const updated: SavedWeatherLocation = {
          name: rev.name,
          fullAddress: rev.fullAddress,
          lat: latitude,
          lon: longitude,
          accuracyMeters: Math.round(accuracy),
          isLiveGps: true,
        };
        setLocation(updated);
        persistAndBroadcastLocation(updated, "live-gps");
      } else {
        setLocation((prev) => {
          const updated: SavedWeatherLocation = {
            ...prev,
            lat: latitude,
            lon: longitude,
            accuracyMeters: Math.round(accuracy),
            isLiveGps: true,
          };
          localStorage.setItem("weatherLocation", JSON.stringify(updated));
          return updated;
        });
      }
    };

    // Initial immediate exact lock
    getExactCurrentPosition()
      .then((pos) => applyPosition(pos))
      .catch(() => {
        // Keep fallback location if browser blocks initial silent prompt
      });

    // Continuous real-time watchPosition
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        applyPosition(pos);
      },
      () => {
        // Ignore transient watch error
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );

    return () => {
      isCancelled = true;
      navigator.geolocation.clearWatch(watchId);
    };
  }, [locationMode]);

  const handleQuickSnapToExactGps = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLocatingQuickGps(true);
    try {
      const pos = await getExactCurrentPosition();
      const { latitude, longitude, accuracy } = pos.coords;
      lastReverseGeocodedRef.current = { lat: latitude, lon: longitude };
      const rev = await reverseGeocodeExact(latitude, longitude);
      const exactLoc: SavedWeatherLocation = {
        name: rev.name,
        fullAddress: rev.fullAddress,
        lat: latitude,
        lon: longitude,
        accuracyMeters: Math.round(accuracy),
        isLiveGps: true,
      };
      setLocation(exactLoc);
      setLocationMode("live-gps");
      persistAndBroadcastLocation(exactLoc, "live-gps");
    } catch {
      // Open modal so user sees instructions or can search any place
      setIsLocationModalOpen(true);
    } finally {
      setIsLocatingQuickGps(false);
    }
  };

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m&timezone=auto`
        );

        if (!response.ok) throw new Error("Weather data not available");

        const data = await response.json();
        const current = data.current;

        const wInfo: WeatherData = {
          temperature: current.temperature_2m,
          humidity: current.relative_humidity_2m,
          windSpeed: current.wind_speed_10m,
          weatherCode: current.weather_code,
          isDay: current.is_day,
        };
        setWeather(wInfo);
        localStorage.setItem("currentWeatherCached", JSON.stringify(wInfo));
        window.dispatchEvent(new CustomEvent("weatherCachedUpdate", { detail: wInfo }));
        setError(null);
      } catch (err) {
        console.error("Error fetching weather:", err);
        setError("Failed to load weather");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [location.lat, location.lon]);

  const getWeatherIcon = (code: number, isDay: number) => {
    switch (true) {
      case code === 0:
        return isDay ? (
          <Sun className="text-yellow-500 max-h-16" size={64} />
        ) : (
          <Moon className="text-slate-200 fill-slate-200 opacity-90 max-h-16" size={64} />
        );
      case code >= 1 && code <= 3:
        return <Cloud className="text-slate-400 max-h-16" size={64} />;
      case code >= 45 && code <= 48:
        return <CloudFog className="text-slate-400 max-h-16" size={64} />;
      case code >= 51 && code <= 57:
        return <CloudDrizzle className="text-blue-400 max-h-16" size={64} />;
      case code >= 61 && code <= 67:
      case code >= 80 && code <= 82:
        return <CloudRain className="text-blue-500 max-h-16" size={64} />;
      case code >= 71 && code <= 77:
      case code >= 85 && code <= 86:
        return <CloudSnow className="text-sky-200 max-h-16" size={64} />;
      case code >= 95 && code <= 99:
        return <CloudLightning className="text-amber-500 max-h-16" size={64} />;
      default:
        return isDay ? (
          <Sun className="text-yellow-500 max-h-16" size={64} />
        ) : (
          <Moon className="text-slate-200 fill-slate-200 opacity-90 max-h-16" size={64} />
        );
    }
  };

  const getWeatherDescription = (code: number) => {
    switch (true) {
      case code === 0:
        return "Clear sky";
      case code === 1:
        return "Mainly clear";
      case code === 2:
        return "Partly cloudy";
      case code === 3:
        return "Overcast";
      case code >= 45 && code <= 48:
        return "Foggy";
      case code >= 51 && code <= 57:
        return "Drizzle";
      case code >= 61 && code <= 67:
        return "Rainy";
      case code >= 71 && code <= 77:
        return "Snow";
      case code >= 80 && code <= 82:
        return "Rain showers";
      case code >= 85 && code <= 86:
        return "Snow showers";
      case code >= 95 && code <= 99:
        return "Thunderstorm";
      default:
        return "Unknown";
    }
  };

  if (loading && !weather) {
    return (
      <div className="w-72 h-72 bg-gradient-to-br from-slate-50 to-white rounded-full flex flex-col items-center justify-center border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden">
        <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl"></div>
        <div className="z-10 flex flex-col items-center">
          <Loader2 className="animate-spin text-blue-500 mb-3" size={36} />
          <span className="text-sm text-slate-500 font-medium tracking-wide">
            Fetching weather...
          </span>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <>
        <div className="w-72 h-72 bg-gradient-to-br from-slate-50 to-white rounded-full flex flex-col items-center justify-center border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 relative group overflow-hidden">
          <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl"></div>
          <div className="z-10 flex flex-col items-center w-full">
            <Cloud className="text-slate-300 mb-3" size={56} />
            <span className="text-sm text-slate-500 font-medium text-center">
              {error || "No data available"}
            </span>
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="mt-5 px-4 py-2 bg-white/80 backdrop-blur-md border border-slate-200/60 rounded-xl text-xs font-semibold text-slate-600 shadow-sm hover:bg-white hover:text-blue-600 transition-all hover:shadow cursor-pointer"
            >
              Change Location
            </button>
          </div>
        </div>
        <LocationPickerModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          currentLocation={location}
          currentMode={locationMode}
          onLocationSelected={(loc, mode) => {
            setLocation(loc);
            setLocationMode(mode);
          }}
        />
      </>
    );
  }

  const getThemeInfo = () => {
    const code = weather.weatherCode;
    const isThunderstorm = [95, 96, 99].includes(code);
    const isSnow = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);
    const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code);
    const isCloudy = [3, 45, 48].includes(code);

    const hour = new Date().getHours();

    let timeOfDay: "morning" | "noon" | "afternoon" | "evening" | "night" = "noon";
    let timeLabel = "Midday";
    let isNightTime = false;

    if (hour >= 5 && hour < 11) {
      timeOfDay = "morning";
      timeLabel = "Morning";
      isNightTime = false;
    } else if (hour >= 11 && hour < 15) {
      timeOfDay = "noon";
      timeLabel = "Noon";
      isNightTime = false;
    } else if (hour >= 15 && hour < 18) {
      timeOfDay = "afternoon";
      timeLabel = "Afternoon";
      isNightTime = false;
    } else if (hour >= 18 && hour < 20) {
      timeOfDay = "evening";
      timeLabel = "Evening";
      isNightTime = true;
    } else {
      timeOfDay = "night";
      timeLabel = "Night";
      isNightTime = true;
    }

    let bg = "bg-gradient-to-br from-sky-50 via-white to-blue-50";

    if (isThunderstorm) {
      bg =
        "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-white/10 shadow-slate-900/20";
    } else if (isSnow) {
      bg = isNightTime
        ? "bg-gradient-to-br from-slate-850 via-blue-950 to-slate-950 border-white/10 shadow-slate-950/30"
        : "bg-gradient-to-br from-blue-50 via-slate-100 to-sky-100 shadow-blue-900/10";
    } else if (isRain) {
      bg = isNightTime
        ? "bg-gradient-to-br from-zinc-950 via-slate-900 to-black border-white/10 shadow-slate-950/40"
        : "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800 border-white/10 shadow-slate-900/20";
    } else if (isCloudy) {
      bg = isNightTime
        ? "bg-gradient-to-br from-zinc-900 via-slate-950 to-black border-white/10 shadow-slate-950/45"
        : "bg-gradient-to-br from-slate-400 via-slate-500 to-slate-600 border-white/10 shadow-slate-900/20";
    } else {
      if (timeOfDay === "morning") {
        bg =
          "bg-gradient-to-br from-amber-100 via-orange-50 to-sky-100/90 border-amber-300/30 shadow-amber-200/5";
      } else if (timeOfDay === "noon") {
        bg =
          "bg-gradient-to-br from-sky-300 via-sky-200 to-amber-100/80 border-sky-300/30 shadow-sky-300/20";
      } else if (timeOfDay === "afternoon") {
        bg =
          "bg-gradient-to-br from-orange-100 via-rose-100 to-indigo-100/80 border-orange-200/30 shadow-orange-100/10";
      } else if (timeOfDay === "evening") {
        bg =
          "bg-gradient-to-br from-orange-400 via-pink-600 to-indigo-950 border-pink-500/20 shadow-pink-500/15";
      } else {
        bg =
          "bg-gradient-to-br from-[#0c0a09] via-[#0f172a] to-[#020617] border-white/10 shadow-[#030712]/30";
      }
    }
    return { bg, isDark: isNightTime, timeLabel, timeOfDay };
  };

  const theme = getThemeInfo();
  const isNight = theme.isDark;

  const handleOpenForecast = () => {
    if (onOpen) onOpen();
    else openApp("weatherapp");
  };

  return (
    <>
      <div
        className={cn(
          "relative w-72 h-72 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white/60 flex flex-col items-center justify-center p-6 transition-all duration-500 hover:shadow-lg",
          theme.bg
        )}
      >
        <div
          className={cn(
            "absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl pointer-events-none transition-colors duration-500",
            isNight ? "bg-indigo-500/20 -mr-10 -mt-10" : "bg-sky-200/40 -mr-10 -mt-10"
          )}
        ></div>
        <div
          className={cn(
            "absolute bottom-0 left-0 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-colors duration-500",
            isNight ? "bg-blue-500/20 -ml-10 -mb-10" : "bg-blue-100/40 -ml-10 -mb-10"
          )}
        ></div>

        <div className="z-10 flex flex-col items-center relative w-full h-full">
          {/* Top Location Selector + 1-Click Real-Time Exact GPS Button */}
          <div className="flex items-center gap-1.5 mt-1 mb-3 max-w-full">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsLocationModalOpen(true);
              }}
              title={
                location.fullAddress
                  ? `${location.fullAddress} (${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}) — Click to change location`
                  : "Click to set any location or enable Live GPS"
              }
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-2xl backdrop-blur-md transition-all cursor-pointer group",
                isNight
                  ? "bg-white/10 hover:bg-white/20 border border-white/15 text-sky-200"
                  : "bg-white/70 hover:bg-white border border-white/50 text-sky-700 shadow-sm"
              )}
            >
              <MapPin size={13} className="shrink-0 text-emerald-400" />
              <span className="text-[10.5px] font-bold tracking-wide max-w-[122px] truncate">
                {location.name}
              </span>
            </button>

            <button
              type="button"
              onClick={handleQuickSnapToExactGps}
              title="রিয়েল-টাইম এক্স্যাক্ট জিপিএস লোকেশন (Live Exact GPS)"
              className={cn(
                "p-1.5 rounded-xl backdrop-blur-md border transition-all cursor-pointer shrink-0",
                locationMode === "live-gps"
                  ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-300"
                  : isNight
                  ? "bg-white/10 hover:bg-white/20 border-white/15 text-slate-300"
                  : "bg-white/70 hover:bg-white border-white/50 text-slate-600 shadow-sm"
              )}
            >
              {isLocatingQuickGps ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <LocateFixed size={13} />
              )}
            </button>
          </div>

          <div
            onClick={handleOpenForecast}
            className="transition-all duration-500 flex flex-col items-center flex-1 justify-center w-full cursor-pointer group"
            title="Open Full Weather Forecast"
          >
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <Maximize2 size={16} className={isNight ? "text-white" : "text-slate-600"} />
            </div>

            <div
              className={cn(
                "px-3 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase mb-2 font-sans flex items-center gap-1.5 border shadow-sm",
                isNight
                  ? "bg-indigo-950/40 border-indigo-500/30 text-indigo-200"
                  : "bg-white/70 border-amber-500/20 text-orange-700"
              )}
            >
              <span>{theme.timeLabel}</span>
              {locationMode === "live-gps" && (
                <span className="text-[9px] font-mono text-emerald-400">· GPS</span>
              )}
            </div>

            <div className="drop-shadow-xl mb-2.5 transform group-hover:scale-110 transition-transform duration-500">
              {getWeatherIcon(
                weather.weatherCode,
                theme.timeOfDay === "night" || theme.timeOfDay === "evening" ? 0 : 1
              )}
            </div>

            <div className="flex flex-col items-center relative">
              <div className="flex items-start">
                <span
                  className={cn(
                    "text-6xl font-black tracking-tighter leading-none tabular-nums",
                    isNight ? "text-white" : "text-slate-800"
                  )}
                >
                  {Math.round(weather.temperature)}
                </span>
                <span
                  className={cn(
                    "text-2xl font-bold ml-1",
                    isNight ? "text-slate-400" : "text-slate-400"
                  )}
                >
                  °C
                </span>
              </div>

              <span
                className={cn(
                  "text-xs font-bold uppercase tracking-[0.2em] mt-2.5 text-center px-4",
                  isNight ? "text-sky-200/80" : "text-sky-600/80"
                )}
              >
                {getWeatherDescription(weather.weatherCode)}
              </span>
            </div>

            <div className="flex items-center gap-5 mt-auto mb-1">
              <div
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl px-4 py-2 backdrop-blur-md transition-colors",
                  isNight ? "bg-white/5" : "bg-white/60 shadow-sm border border-white/40"
                )}
              >
                <Droplets size={14} className={isNight ? "text-blue-400" : "text-blue-500"} />
                <span
                  className={cn(
                    "text-[11px] font-bold tabular-nums",
                    isNight ? "text-slate-300" : "text-slate-600"
                  )}
                >
                  {weather.humidity}%
                </span>
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl px-4 py-2 backdrop-blur-md transition-colors",
                  isNight ? "bg-white/5" : "bg-white/60 shadow-sm border border-white/40"
                )}
              >
                <Wind size={14} className={isNight ? "text-sky-400" : "text-sky-500"} />
                <span
                  className={cn(
                    "text-[11px] font-bold tabular-nums",
                    isNight ? "text-slate-300" : "text-slate-600"
                  )}
                >
                  {Math.round(weather.windSpeed)} km/h
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={location}
        currentMode={locationMode}
        onLocationSelected={(loc, mode) => {
          setLocation(loc);
          setLocationMode(mode);
        }}
      />
    </>
  );
}
