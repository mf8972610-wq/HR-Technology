import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip
} from "recharts";
import { 
  Compass, Droplets, Navigation, Sun, Moon, Cloud, 
  CloudSnow, CloudLightning, CloudFog, CloudDrizzle, Loader2,
  Wind, Map, Eye, Calendar, Play, Pause, BarChart2, CloudRain, MapPin, LocateFixed
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';
import {
  SavedWeatherLocation,
  LocationMode,
  getSavedLocation,
  getSavedLocationMode,
  persistAndBroadcastLocation,
  reverseGeocodeExact,
  getExactCurrentPosition,
} from '../../utils/locationService';
import { LocationPickerModal } from '../LocationPickerModal';

interface WeatherAppProps {}

export function WeatherApp({}: WeatherAppProps) {
  const [data, setData] = useState<any>(null);
  const [location, setLocation] = useState<SavedWeatherLocation>(() => getSavedLocation());
  const [locationMode, setLocationMode] = useState<LocationMode>(() => getSavedLocationMode());
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trend' | 'radar' | 'calendar'>('trend');
  const [isRadarPlaying, setIsRadarPlaying] = useState(false);
  const [radarTimeIndex, setRadarTimeIndex] = useState(3);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<any>(null);

  useEffect(() => {
    let interval: any = null;
    if (isRadarPlaying) {
      interval = setInterval(() => {
        setRadarTimeIndex((prev) => (prev + 1) % 8);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRadarPlaying]);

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

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,visibility&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;
        const res = await fetch(url);
        const json = await res.json();
        if (!cancelled) {
          setData(json);
        }
      } catch (e) {
        console.error(e);
      }
      if (!cancelled) {
        setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [location.lat, location.lon]);

  const handleSnapToLiveGps = async () => {
    setIsLocatingGps(true);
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
      setLocation(exactLoc);
      setLocationMode("live-gps");
      persistAndBroadcastLocation(exactLoc, "live-gps");
    } catch {
      setIsLocationModalOpen(true);
    } finally {
      setIsLocatingGps(false);
    }
  };

  const getWeatherComponent = (code: number, isDay: boolean = true) => {
    const props = { size: 24 };
    switch (true) {
      case code === 0: return isDay ? <Sun {...props} className="text-amber-400" /> : <Moon {...props} className="text-slate-300 fill-slate-300" />;
      case code >= 1 && code <= 3: return <Cloud {...props} className="text-slate-400" />;
      case code >= 45 && code <= 48: return <CloudFog {...props} className="text-slate-400" />;
      case code >= 51 && code <= 57: return <CloudDrizzle {...props} className="text-blue-400" />;
      case code >= 61 && code <= 67:
      case code >= 80 && code <= 82: return <CloudRain {...props} className="text-blue-500" />;
      case code >= 71 && code <= 77:
      case code >= 85 && code <= 86: return <CloudSnow {...props} className="text-sky-200" />;
      case code >= 95 && code <= 99: return <CloudLightning {...props} className="text-amber-500" />;
      default: return isDay ? <Sun {...props} className="text-amber-400" /> : <Moon {...props} className="text-slate-300 fill-slate-300" />;
    }
  };

  const getWeatherDescription = (code: number) => {
    switch (true) {
      case code === 0: return "Clear sky";
      case code === 1: return "Mainly clear";
      case code === 2: return "Partly cloudy";
      case code === 3: return "Overcast";
      case code >= 45 && code <= 48: return "Foggy";
      case code >= 51 && code <= 57: return "Drizzle";
      case code >= 61 && code <= 67: return "Rainy";
      case code >= 71 && code <= 77: return "Snow";
      case code >= 80 && code <= 82: return "Rain showers";
      case code >= 85 && code <= 86: return "Snow showers";
      case code >= 95 && code <= 99: return "Thunderstorm";
      default: return "Unknown";
    }
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const getDayName = (isoString: string) => {
    return new Date(isoString).toLocaleDateString([], { weekday: 'short', day: 'numeric' });
  };

  const getVisibilityRating = (m: number) => {
    if (m > 10000) return "Excellent";
    if (m > 5000) return "Good";
    if (m > 1000) return "Moderate";
    return "Poor";
  };

  if (loading || !data || !location) {
    return (
      <div className="flex items-center justify-center h-full bg-[#18181b]">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (data.error || !data.current || !data.daily || !data.hourly) {
    return (
      <div className="flex items-center justify-center h-full bg-[#18181b] text-white">
        <p>Error loading weather data.</p>
      </div>
    );
  }

  const { current, daily, hourly } = data;
  const currentTemp = Math.round(current.temperature_2m);
  const highTemp = Math.round(daily.temperature_2m_max[0]);
  const lowTemp = Math.round(daily.temperature_2m_min[0]);
  const condition = getWeatherDescription(current.weather_code);
  const visibilityKm = Math.round(current.visibility / 1000);
  const pressure = Math.round(current.surface_pressure);
  const uvMax = Math.round(daily.uv_index_max[0] || 5);
  
  const currentHour = new Date().getHours();
  const hourlyForecast = [];
  for (let i = 0; i < 8; i++) {
    const idx = currentHour + (i * 3);
    if (hourly.temperature_2m[idx] !== undefined) {
      hourlyForecast.push({
        time: new Date(hourly.time[idx]).toLocaleTimeString([], {hour: '2-digit'}),
        temp: Math.round(hourly.temperature_2m[idx]),
        pop: hourly.precipitation_probability[idx]
      });
    }
  }

  const dailyForecast = daily.time.slice(0, 7).map((t: string, i: number) => ({
    day: i === 0 ? "Today" : getDayName(t),
    high: Math.round(daily.temperature_2m_max[i]),
    low: Math.round(daily.temperature_2m_min[i]),
    code: daily.weather_code[i]
  }));

  const getThemeInfo = () => {
    const d = new Date(current.time);
    const hour = d.getHours();
    const month = d.getMonth();
    
    const code = current.weather_code;
    const isThunderstorm = [95, 96, 99].includes(code);
    const isSnow = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);
    const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code);
    const isCloudy = [3, 45, 48].includes(code);
    const isNight = current.is_day === 0;

    let bg = "bg-[#18181b]";
    let dark = true;

    if (isThunderstorm) {
      bg = "bg-gradient-to-br from-slate-900 via-indigo-950 to-black";
      dark = true;
    } else if (isSnow) {
      bg = isNight 
        ? "bg-gradient-to-br from-slate-800 via-blue-950 to-slate-900" 
        : "bg-gradient-to-br from-blue-100 via-slate-200 to-sky-100";
      dark = isNight;
    } else if (isRain) {
      bg = isNight
        ? "bg-gradient-to-br from-slate-800 via-slate-900 to-black"
        : "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800";
      dark = true;
    } else if (isCloudy) {
      bg = isNight
        ? "bg-gradient-to-br from-slate-800 to-slate-900"
        : "bg-gradient-to-br from-slate-400 via-slate-500 to-slate-600";
      dark = true;
    } else if (isNight) {
      bg = "bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#020617]";
      dark = true;
    } else {
      if (hour >= 5 && hour < 11) {
        bg = "bg-gradient-to-br from-orange-100 via-yellow-100 to-sky-200";
        dark = false;
        if ([0, 1, 10, 11].includes(month)) {
            bg = "bg-gradient-to-br from-slate-200 via-sky-200 to-blue-200";
        }
      } else if (hour >= 11 && hour < 16) {
        if (month === 4 || month === 5) {
           bg = "bg-gradient-to-br from-yellow-200 via-orange-100 to-rose-200";
        } else if (month === 6 || month === 7) {
           bg = "bg-gradient-to-br from-sky-200 via-teal-100 to-blue-200";
        } else if (month === 8 || month === 9) {
           bg = "bg-gradient-to-br from-sky-300 to-blue-200";
        } else if ([0, 1, 10, 11].includes(month)) {
           bg = "bg-gradient-to-br from-blue-100 via-slate-200 to-slate-300";
        } else if (month === 2 || month === 3) {
           bg = "bg-gradient-to-br from-green-100 via-sky-200 to-blue-200";
        }
        dark = false;
      } else if (hour >= 16 && hour < 19) {
        bg = "bg-gradient-to-br from-orange-400 via-rose-400 to-purple-500";
        dark = true;
      } else {
        bg = "bg-gradient-to-br from-blue-200 to-sky-100";
        dark = false;
      }
    }
    return { bg, dark };
  };

  const theme = getThemeInfo();
  
  const tc = theme.dark ? "text-white" : "text-slate-800";
  
  const cardBg = theme.dark 
     ? "bg-[#27272a]/80 border-white/5" 
     : "bg-white/60 border-white/50 shadow-xl backdrop-blur-xl";
     
  const innerCardBg = theme.dark
     ? "bg-[#3f3f46]/30 border-white/5"
     : "bg-black/5 border-black/5";
     
  const elementBg = theme.dark ? "bg-[#3f3f46]" : "bg-slate-200/60";
  const elementBgDark = theme.dark ? "bg-gray-800" : "bg-slate-300/60";
  const elementBgHover = theme.dark ? "hover:bg-[#3f3f46]/50" : "hover:bg-slate-200/50";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={cn("flex flex-col h-full overflow-y-auto overflow-x-hidden font-sans custom-scrollbar p-6 transition-all duration-1000 relative", theme.bg, tc)}>
      <div className="absolute inset-x-0 top-0 h-[500px] opacity-30 mix-blend-overlay pointer-events-none" style={{ background: 'radial-gradient(circle at 50% 0%, currentColor 0%, transparent 70%)' }} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full max-w-[1400px] mx-auto z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} 
          className="lg:col-span-5 flex flex-col gap-6"
        >
          <div className={cn("rounded-3xl p-6 relative overflow-hidden h-full flex flex-col justify-between transition-all duration-1000 shadow-2xl", cardBg)}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none mix-blend-screen" />
            
            <div className="flex justify-between items-start gap-3 z-10 relative">
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(true)}
                  className="text-left group cursor-pointer max-w-full"
                >
                  <h2 className="text-xl font-semibold flex items-center gap-1.5 mb-1 truncate tracking-tight group-hover:text-sky-400 transition-colors">
                    <MapPin size={18} className="text-emerald-400 shrink-0" />
                    <span className="truncate">{location.name}</span>
                  </h2>
                </button>
                {location.fullAddress && (
                  <p className="text-[11px] opacity-75 truncate">{location.fullAddress}</p>
                )}
                <p className="text-[11px] font-mono opacity-75 mt-0.5 tabular-nums">
                  {location.lat.toFixed(5)}°, {location.lon.toFixed(5)}°
                  {locationMode === "live-gps" ? " · LIVE GPS" : " · Custom"}
                </p>
                <p className="text-xs mt-1">{formatTime(current.time)}</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-xs font-bold text-sky-300 cursor-pointer transition-colors whitespace-nowrap"
                >
                  লোকেশন পরিবর্তন
                </button>
                <button
                  type="button"
                  onClick={handleSnapToLiveGps}
                  title="রিয়েল-টাইম এক্স্যাক্ট জিপিএস লোকেশন"
                  className={cn(
                    "p-2 rounded-xl border transition-colors cursor-pointer",
                    locationMode === "live-gps"
                      ? "bg-emerald-500/25 border-emerald-400/40 text-emerald-300"
                      : "bg-white/10 hover:bg-white/20 border-white/15"
                  )}
                >
                  {isLocatingGps ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
                </button>
              </motion.div>
            </div>

            <div className="flex items-center gap-6 mt-8 mb-10 z-10 relative">
              <motion.div 
                 initial={{ opacity: 0, scale: 0.5, rotate: -15 }} 
                 animate={{ opacity: 1, scale: 1, rotate: 0 }} 
                 transition={{ type: "spring", stiffness: 100, delay: 0.4 }}
                 className="scale-[2.5] origin-left ml-6 drop-shadow-2xl"
              >
                 <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}>
                   {getWeatherComponent(current.weather_code, current.is_day === 1)}
                 </motion.div>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="ml-12">
                <div className="flex items-start">
                  <span className="text-8xl font-bold tracking-tighter drop-shadow-lg">{currentTemp}</span>
                  <span className="text-4xl font-semibold mt-3 opacity-80">°C</span>
                </div>
                <p className="text-3xl font-medium mt-1 tracking-tight drop-shadow-md">{condition}</p>
                <p className="text-base font-medium mt-2 opacity-80 flex gap-3">
                  <span>H {highTemp}°</span>
                  <span className="opacity-50">L {lowTemp}°</span>
                </p>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className={cn("rounded-2xl p-4 mt-auto mb-6 z-10 relative transition-all duration-1000 shadow-xl inner-border", innerCardBg)}>
              <div className="flex overflow-x-auto invisible-scrollbar gap-4 pb-2">
                {dailyForecast.map((day: any, i: number) => (
                  <motion.div whileHover={{ y: -4, scale: 1.05 }} key={`daily-fc-${day.day || i}-${i}`} className={cn(
                    "flex flex-col items-center min-w-[75px] p-3.5 rounded-xl transition-all shrink-0 backdrop-blur-md cursor-pointer",
                    i === 0 ? cn("border shadow-lg ring-1 ring-white/10", elementBgDark, theme.dark ? "border-white/10" : "border-black/5") : elementBgHover
                  )}>
                    <span className="text-xs font-semibold mb-2 whitespace-nowrap">{day.day}</span>
                     {getWeatherComponent(day.code)}
                    <span className="text-sm font-bold mt-2">{day.high}° <span className="font-medium opacity-60">{day.low}°</span></span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 1 }} className="mt-2 relative h-32 z-10 w-full">
              <svg width="100%" height="100%" viewBox="0 0 400 120" preserveAspectRatio="none" className="overflow-visible filter drop-shadow-md">
                <defs>
                   <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="rgba(59, 130, 246, 0.3)" />
                     <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                   </linearGradient>
                </defs>
                <path d="M 0 60 Q 50 40 100 70 T 200 80 T 300 40 T 400 50 L 400 120 L 0 120 Z" fill="url(#areaGrad)" />
                <motion.path 
                  initial={{ pathLength: 0 }} 
                  animate={{ pathLength: 1 }} 
                  transition={{ duration: 1.5, ease: "easeOut", delay: 0.8 }} 
                  d="M 0 60 Q 50 40 100 70 T 200 80 T 300 40 T 400 50" 
                  fill="none" stroke="rgba(59, 130, 246, 0.8)" strokeWidth="3" 
                  strokeLinecap="round" strokeLinejoin="round"
                />
                
                {hourlyForecast.map((point: any, idx) => {
                  const x = (idx * 400) / 7;
                  const temps = hourlyForecast.map((p: any) => p.temp);
                  const maxT = Math.max(...temps);
                  const minT = Math.min(...temps);
                  const range = maxT - minT || 1;
                  const ratio = (point.temp - minT) / range;
                  const y = 80 - (ratio * 40);

                  return (
                    <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 + idx * 0.1 }} key={`hourly-pt-${point.time || idx}-${idx}`}>
                      <text x={x} y={y - 18} textAnchor="middle" fill="currentColor" opacity="0.9" fontSize="13" fontWeight="700">{point.temp}°</text>
                      <circle cx={x} cy={y} r="4" fill="#3b82f6" stroke={theme.dark ? "#27272a" : "#fff"} strokeWidth="2" />
                      <text x={x} y={105} textAnchor="middle" fill="#0ea5e9" fontSize="11" fontWeight="700">💧{point.pop}%</text>
                      <text x={x} y={125} textAnchor="middle" fill="currentColor" opacity="0.6" fontSize="11" fontWeight="600">{point.time}</text>
                    </motion.g>
                  );
                })}
              </svg>
            </motion.div>
          </div>
        </motion.div>

        <motion.div 
          initial="hidden" animate="visible" 
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.4 } }
          }}
          className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[minmax(140px,auto)]"
        >
          <div className="flex flex-col gap-6 row-span-2 shadow-xl">
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 flex flex-col justify-between transition-all duration-1000 ring-1 ring-white/5", cardBg)}>
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold opacity-70 tracking-wide uppercase">Visibility</p>
                <Eye size={16} />
              </div>
              <div className="flex justify-between items-center mt-2">
                <div>
                  <div className="flex items-end">
                    <span className="text-3xl font-bold leading-none">{visibilityKm}</span>
                    <span className="text-sm ml-1 mb-1">km</span>
                  </div>
                  <p className="text-sm text-emerald-400 font-medium mt-1">{getVisibilityRating(current.visibility)}</p>
                </div>
                <div className="space-y-1">
                  <div className={cn("w-12 h-1.5 rounded-full opacity-30", current.visibility > 1000 ? "bg-emerald-500" : "bg-gray-500")}></div>
                  <div className={cn("w-14 h-1.5 rounded-full opacity-60", current.visibility > 5000 ? "bg-emerald-500" : "bg-gray-500")}></div>
                  <div className={cn("w-16 h-1.5 rounded-full", current.visibility > 10000 ? "bg-emerald-500" : "bg-gray-500")}></div>
                  <div className={cn("w-14 h-1.5 bg-emerald-500 rounded-full opacity-60", current.visibility > 20000 ? "bg-emerald-500" : "bg-gray-500")}></div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 flex flex-col justify-between transition-all duration-1000 ring-1 ring-white/5", cardBg)}>
              <div className="flex justify-between items-start">
                <p className="text-sm font-semibold opacity-70 tracking-wide uppercase">Pressure</p>
                <Wind size={16} />
              </div>
              <div className="flex justify-between items-center mt-2">
                 <div>
                  <div className="flex items-end">
                    <span className="text-3xl font-bold leading-none drop-shadow-sm">{pressure}</span>
                    <span className="text-sm ml-1 mb-1">mb</span>
                  </div>
                  <p className="text-sm font-medium mt-1">{pressure > 1013 ? 'High' : 'Low'}</p>
                </div>
                <div className="w-16 h-8 relative">
                   <div className="absolute inset-x-0 top-1/2 -mt-0.5 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                   <div className="absolute top-1/2 -mt-1.5 w-3 h-3 bg-white rounded-full shadow border-2 border-[#27272a] transition-all duration-1000" style={{ left: `${Math.min(100, Math.max(0, (pressure - 980) / 60 * 100))}%` }}></div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 flex flex-col justify-between transition-all duration-1000 ring-1 ring-white/5", cardBg)}>
               <div className="flex justify-between items-start">
                <p className="text-sm font-semibold opacity-70 tracking-wide uppercase">Air Quality</p>
                <div className="bg-emerald-500/20 text-emerald-500 rounded px-1.5 py-0.5 text-[10px] font-bold">Good</div>
              </div>
              <div className="flex justify-between items-center mt-2">
                 <div>
                  <div className="flex items-end">
                    <span className="text-3xl font-bold leading-none drop-shadow-sm">42</span>
                  </div>
                  <p className="text-sm text-emerald-400 font-medium mt-1">PM2.5: 12µg</p>
                </div>
                <div className="relative w-12 h-12">
                   <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 36 36">
                     <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="4" />
                     <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 0.3 }} transition={{ duration: 1.5, ease: "easeOut" }} strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
                   </svg>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 row-span-2 col-span-1 lg:col-span-1 flex flex-col transition-all duration-1000 shadow-xl ring-1 ring-white/5", cardBg)}>
            <div className="flex justify-between items-center mb-6">
              <p className="text-sm font-semibold opacity-70 tracking-wide uppercase">Wind</p>
              <Navigation size={14} />
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <span className="absolute top-0 text-[10px] font-bold opacity-50">N</span>
                <span className="absolute bottom-0 text-[10px] font-bold opacity-50">S</span>
                <span className="absolute left-0 text-[10px] font-bold opacity-50">W</span>
                <span className="absolute right-0 text-[10px] font-bold opacity-50">E</span>
                
                <div className="absolute inset-4 border-[3px] border-white/10 rounded-full"></div>
                <div className="absolute inset-4 border-[3px] border-transparent border-t-blue-500 border-r-blue-500 rounded-full opacity-60" style={{ transform: `rotate(${current.wind_direction_10m - 45}deg)` }}></div>
                
                <motion.div 
                  initial={{ rotate: 0 }} animate={{ rotate: current.wind_direction_10m }} transition={{ type: "spring", stiffness: 50, damping: 10 }}
                  className="relative z-10 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-lg ring-4 ring-white/20"
                >
                   <Compass size={24} className="text-white transform -rotate-[45deg]" />
                </motion.div>
              </div>

              <div className="mt-8 flex justify-between w-full px-2">
                <div className="flex flex-col items-center">
                   <div className="flex items-end">
                     <span className="text-3xl font-bold tracking-tight">{Math.round(current.wind_speed_10m)}</span>
                   </div>
                   <span className="text-[10px] uppercase tracking-widest mt-1 opacity-60">km/h</span>
                   <span className="text-xs font-semibold opacity-80 mt-0.5">Speed</span>
                </div>
                <div className="flex flex-col items-center">
                   <div className="flex items-end">
                     <span className="text-3xl font-bold tracking-tight">{Math.round(current.wind_gusts_10m || current.wind_speed_10m * 1.5)}</span>
                   </div>
                   <span className="text-[10px] uppercase tracking-widest mt-1 opacity-60">km/h</span>
                   <span className="text-xs font-semibold opacity-80 mt-0.5">Gust</span>
                </div>
              </div>
              
              <div className={cn("w-full text-center mt-6 py-2.5 rounded-xl shadow-inner", innerCardBg)}>
                 <span className="text-sm font-semibold tracking-wide">Direction: {current.wind_direction_10m}°</span>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col gap-6 row-span-2 col-span-1 md:col-span-2 lg:col-span-1">
             <motion.div 
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} 
                className={cn("rounded-3xl h-48 relative overflow-hidden group transition-all duration-1000 shadow-xl ring-1 ring-white/5", cardBg)}
             >
                <iframe
                  title="Exact Pin Map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${(location.lon - 0.012).toFixed(5)}%2C${(location.lat - 0.012).toFixed(5)}%2C${(location.lon + 0.012).toFixed(5)}%2C${(location.lat + 0.012).toFixed(5)}&layer=mapnik&marker=${location.lat.toFixed(6)}%2C${location.lon.toFixed(6)}`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-3 right-3 z-10">
                   <button
                     type="button"
                     onClick={() => setIsLocationModalOpen(true)}
                     className="bg-slate-900/90 text-white border border-white/15 px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer hover:bg-slate-800"
                   >
                     <Map size={13} className="text-emerald-400" /> Set Exact Location
                   </button>
                </div>
             </motion.div>

             <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 flex flex-col justify-between flex-1 transition-all duration-1000 shadow-xl ring-1 ring-white/5", cardBg)}>
               <div className="flex justify-between items-start mb-4">
                 <p className="text-sm font-semibold opacity-70 tracking-wide uppercase">Humidity</p>
                 <Droplets size={16} className="text-blue-400" />
               </div>
               <div className="flex justify-between w-full items-center">
                 <div className="flex gap-1.5 items-end h-16">
                    {[80, 60, current.relative_humidity_2m - 10, current.relative_humidity_2m + 5, 90, 50, current.relative_humidity_2m].map((h, i) => (
                      <div key={`humid-bar-${i}`} className={cn("w-2 rounded-t-full relative overflow-hidden", elementBgDark)} style={{ height: '100%' }}>
                        <motion.div 
                          initial={{ height: 0 }} animate={{ height: `${Math.min(100, Math.max(0, h))}%` }} transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                          className="absolute bottom-0 w-full bg-blue-500 rounded-full"
                        />
                      </div>
                    ))}
                 </div>
                 <div className="flex flex-col items-end text-right">
                    <span className="text-3xl font-bold tracking-tight leading-none drop-shadow-sm">{current.relative_humidity_2m}%</span>
                    <span className="text-xs mt-1 font-medium opacity-80">
                       {current.relative_humidity_2m > 60 ? "Humid" : current.relative_humidity_2m < 30 ? "Dry" : "Pleasant"}
                    </span>
                    
                    <span className="text-xl font-bold mt-4 leading-none drop-shadow-sm">{Math.round(current.temperature_2m - ((100 - current.relative_humidity_2m)/5))}°</span>
                    <span className="text-xs font-semibold opacity-60 mt-1 uppercase tracking-wider">Dew point</span>
                 </div>
               </div>
               <div className="mt-4 pt-4 border-t border-white/10">
                 <p className="text-sm font-medium opacity-90">
                    {current.relative_humidity_2m > 80 ? "Very humid" : current.relative_humidity_2m > 60 ? "Comfortable" : "Dry air"}
                 </p>
               </div>
             </motion.div>
          </div>

          <div className="col-span-1 md:col-span-2 lg:col-span-3">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 flex justify-between items-center h-[140px] transition-all duration-1000 shadow-xl ring-1 ring-white/5", cardBg)}>
                   <div className="flex flex-col justify-between h-full">
                     <div className="flex items-center gap-2">
                       <p className="text-sm font-semibold opacity-70 tracking-wide uppercase">UV Index</p>
                     </div>
                     <div>
                       <span className="text-4xl font-bold tracking-tight leading-none drop-shadow-sm">{uvMax}</span>
                       <p className="text-sm font-medium mt-2 opacity-90">
                          {uvMax > 8 ? "Very High" : uvMax > 5 ? "High" : uvMax > 3 ? "Moderate" : "Low"}
                       </p>
                     </div>
                   </div>
                   <div className="relative w-24 h-24">
                      <svg className="w-full h-full transform" viewBox="0 0 36 36">
                        <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="4" />
                        <motion.path 
                          initial={{ pathLength: 0 }} animate={{ pathLength: uvMax / 11 }} transition={{ duration: 1.5, ease: "easeOut", delay: 0.8 }} 
                          strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                          fill="none" stroke="currentColor" className={uvMax > 5 ? "text-amber-500" : "text-amber-400"} strokeWidth="4" strokeLinecap="round" />
                      </svg>
                   </div>
                 </motion.div>

                 <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }} className={cn("rounded-3xl p-5 h-[140px] flex flex-col justify-between relative overflow-hidden transition-all duration-1000 shadow-xl ring-1 ring-white/5", cardBg)}>
                   <p className="text-sm font-semibold opacity-70 tracking-wide uppercase mb-2">Sun Position</p>
                   
                   <div className="absolute inset-0 mt-8">
                     <svg width="100%" height="80%" viewBox="0 0 400 100" preserveAspectRatio="none">
                       <path d="M -50 90 Q 200 -30 450 90" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="2" strokeDasharray="5 5" />
                       <motion.path 
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: "easeOut", delay: 1 }}
                          d="M 50 50 Q 200 -30 350 50" fill="none" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
                       
                       <circle cx="50" cy="50" r="4" fill="currentColor" opacity="0.3" />
                       <motion.circle 
                          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 2, type: "spring" }}
                          cx="200" cy="10" r="8" fill="#fbbf24" stroke="currentColor" strokeWidth="2" />
                       <circle cx="350" cy="50" r="5" fill="none" stroke="#fbbf24" strokeWidth="3" />
                     </svg>
                   </div>

                   <div className="flex justify-between items-end h-full z-10 pb-1">
                     <div className="flex flex-col">
                       <span className="text-xl font-bold tracking-tight leading-none drop-shadow-sm">{formatTime(daily.sunrise[0])}</span>
                       <span className="text-[10px] font-semibold opacity-60 uppercase mt-1 tracking-wider">Sunrise</span>
                     </div>
                     <div className="flex flex-col items-center pb-2">
                       <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/10 backdrop-blur-md shadow-sm">
                          {Math.round((new Date(daily.sunset[0]).getTime() - new Date(daily.sunrise[0]).getTime()) / (1000 * 60 * 60))} hrs
                       </span>
                     </div>
                     <div className="flex flex-col items-end">
                       <span className="text-xl font-bold tracking-tight leading-none drop-shadow-sm">{formatTime(daily.sunset[0])}</span>
                       <span className="text-[10px] font-semibold opacity-60 uppercase mt-1 tracking-wider">Sunset</span>
                     </div>
                   </div>
                 </motion.div>
             </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, delay: 0.6 }}
          className="lg:col-span-12 mt-4"
        >
          <div className={cn("rounded-3xl p-6 md:p-8 transition-all duration-1000 shadow-2xl relative overflow-hidden", cardBg)}>
            <div className="absolute top-0 left-1/4 w-[500px] h-96 bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-white/10 pb-6 relative z-10">
              <div>
                <h3 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                  Extended Forecast &amp; Insights
                </h3>
                <p className="text-xs opacity-60 mt-1">
                  Comprehensive 7-day temperature trends, real-time weather radar maps, and seasonal planning calendar
                </p>
              </div>

              <div className="flex gap-2 bg-black/25 backdrop-blur-md p-1.5 rounded-2xl self-start border border-white/5">
                {[
                  { id: 'trend', label: '7-Day Trend', icon: BarChart2 },
                  { id: 'radar', label: 'Weather Radar', icon: Map },
                  { id: 'calendar', label: 'Climate Calendar', icon: Calendar },
                ].map((tab) => (
                  <button
                    key={`wtr-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap",
                      activeTab === tab.id
                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                        : "text-gray-400 hover:text-white"
                    )}
                  >
                    <tab.icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative z-10 w-full min-h-[340px]">
              {activeTab === 'trend' && (() => {
                const chartData = daily.time.slice(0, 7).map((t: string, i: number) => {
                  const dObj = new Date(t);
                  return {
                    day: dObj.toLocaleDateString([], { weekday: 'short' }),
                    date: dObj.toLocaleDateString([], { month: 'short', day: 'numeric' }),
                    High: Math.round(daily.temperature_2m_max[i]),
                    Low: Math.round(daily.temperature_2m_min[i]),
                    condition: getWeatherDescription(daily.weather_code[i]),
                  };
                });

                const CustomTooltip = ({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className={cn(
                        "p-4 rounded-2xl shadow-2xl border backdrop-blur-md z-50",
                        theme.dark ? "bg-slate-900/95 border-white/10 text-white" : "bg-white/95 border-slate-200 text-slate-800"
                      )}>
                        <h4 className="font-bold text-sm mb-1">{label} ({payload[0].payload.date})</h4>
                        <div className="space-y-1.5 mt-2">
                          <p className="text-xs text-rose-400 font-semibold flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                            Maximum Temperature: {payload[0].value}°C
                          </p>
                          <p className="text-xs text-sky-400 font-semibold flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block"></span>
                            Minimum Temperature: {payload[1].value}°C
                          </p>
                        </div>
                        <p className="text-[10px] opacity-65 mt-2 border-t border-white/10 pt-1.5">
                          Status: {payload[0].payload.condition}
                        </p>
                      </div>
                    );
                  }
                  return null;
                };

                return (
                  <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col gap-4">
                    <div className="flex justify-between items-center px-2">
                      <span className="text-sm font-semibold opacity-80 uppercase tracking-widest font-mono">
                        Regional Temperature Curve
                      </span>
                      <div className="flex gap-4 text-xs font-semibold">
                        <span className="flex items-center gap-1.5 text-rose-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Max Temperature
                        </span>
                        <span className="flex items-center gap-1.5 text-sky-400">
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Min Temperature
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-80 rounded-2xl p-4 bg-black/25 backdrop-blur-md border border-white/5 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
                          <defs>
                            <linearGradient id="gradientMax" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="gradientMin" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"} />
                          <XAxis 
                            dataKey="day" 
                            stroke="currentColor" 
                            opacity={0.6} 
                            fontSize={12} 
                            tickLine={false} 
                            padding={{ left: 10, right: 10 }}
                          />
                          <YAxis 
                            stroke="currentColor" 
                            opacity={0.6} 
                            fontSize={11} 
                            tickLine={false} 
                            axisLine={false}
                            unit="°"
                            domain={['auto', 'auto']}
                          />
                          <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(59, 130, 246, 0.2)', strokeWidth: 1 }} />
                          <Area 
                            type="monotone" 
                            dataKey="High" 
                            stroke="#f43f5e" 
                            strokeWidth={3} 
                            fillOpacity={1} 
                            fill="url(#gradientMax)" 
                            activeDot={{ r: 6, stroke: '#f43f5e', strokeWidth: 2, fill: '#fff' }} 
                          />
                          <Area 
                            type="monotone" 
                            dataKey="Low" 
                            stroke="#3b82f6" 
                            strokeWidth={3} 
                            fillOpacity={1} 
                            fill="url(#gradientMin)" 
                            activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2, fill: '#fff' }} 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                );
              })()}

              {activeTab === 'radar' && (() => {
                const radarTimes = ["11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"];
                const citiesOnRadar = [
                  { name: "Rajshahi", x: "32%", y: "45%", temp: currentTemp, active: true },
                  { name: "Dhaka", x: "55%", y: "52%", temp: 35, active: false },
                  { name: "Chittagong", x: "78%", y: "75%", temp: 32, active: false },
                  { name: "Sylhet", x: "82%", y: "39%", temp: 30, active: false },
                  { name: "Rangpur", x: "32%", y: "22%", temp: 33, active: false },
                ];

                return (
                  <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 w-full flex flex-col gap-4">
                    <div className="relative w-full h-[320px] rounded-2xl overflow-hidden bg-slate-950 border border-white/5 flex items-center justify-center">
                      <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'radial-gradient(circle, #3b82f6 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
                      <div className="absolute w-[200px] h-[200px] rounded-full border border-sky-500/10 pointer-events-none" />
                      <div className="absolute w-[400px] h-[400px] rounded-full border border-sky-500/5 pointer-events-none" />
                      <div className="absolute inset-x-0 top-1/2 h-[1px] bg-sky-500/10" />
                      <div className="absolute inset-y-0 left-1/2 w-[1px] bg-sky-500/10" />
                      
                      <div 
                        className="absolute top-1/2 left-1/2 w-[250%] h-[250%] origin-top-left -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                        style={{
                          background: 'conic-gradient(from 0deg, rgba(16, 185, 129, 0.18) 0deg, rgba(16, 185, 129, 0) 90deg)',
                          animation: 'spin 5s linear infinite'
                        }}
                      />
                      
                      <div className="absolute inset-x-12 inset-y-8 flex items-center justify-center pointer-events-none opacity-30">
                        <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="currentColor">
                          <path d="M40,20 Q48,22 52,25 T60,20 T72,32 T78,45 T72,60 T65,75 T50,85 T35,70 T28,55 T32,40 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
                        </svg>
                      </div>

                      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-45 mix-blend-color-dodge">
                        <motion.div 
                          animate={{ 
                            x: [0, 45, 95, 130, 180, 240, -60, 0][radarTimeIndex], 
                            y: [0, -15, -30, -35, -20, 10, 20, 0][radarTimeIndex],
                            scale: [1, 1.08, 1.15, 1.12, 1.05, 0.95, 0.98, 1][radarTimeIndex],
                          }} 
                          transition={{ type: "spring", stiffness: 35 }}
                          className="absolute w-72 h-56 bg-[#10b981]/50 rounded-full blur-[48px]"
                          style={{ left: "15%", top: "30%" }}
                        />
                        <motion.div 
                          animate={{ 
                            x: [0, 30, 65, 110, 150, 130, -40, 0][radarTimeIndex], 
                            y: [0, 15, 5, -15, -10, 15, 25, 0][radarTimeIndex] 
                          }} 
                          transition={{ type: "spring", stiffness: 35 }}
                          className="absolute w-56 h-40 bg-[#0284c7]/45 rounded-full blur-[40px]"
                          style={{ left: "45%", top: "40%" }}
                        />
                      </div>

                      <div className="relative w-full h-full z-10 p-6 flex flex-col justify-between">
                        {citiesOnRadar.map((city, idx) => (
                          <div key={`city-radar-${city.name || idx}-${idx}`} className="absolute flex flex-col items-center" style={{ left: city.x, top: city.y }}>
                            <motion.div 
                              whileHover={{ scale: 1.1 }}
                              className={cn(
                                "flex items-center gap-2 px-3 py-1.5 rounded-2xl backdrop-blur-md border shadow-2xl font-mono text-[10px]",
                                city.active 
                                  ? "bg-slate-900 border-emerald-500/60 text-white" 
                                  : "bg-slate-950/80 border-white/10 text-gray-300"
                              )}
                            >
                              <span className={cn("w-2 h-2 rounded-full", city.active ? "bg-emerald-500 animate-pulse" : "bg-sky-500")} />
                              <span className="font-bold">{city.name}</span>
                              <span className="opacity-70 border-l border-white/10 pl-1.5">{city.temp}°C</span>
                            </motion.div>
                          </div>
                        ))}
                        
                        <div className="mt-auto flex flex-col md:flex-row justify-between w-full items-center gap-4 bg-slate-950/95 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                          <div className="flex items-center gap-3 justify-between w-full md:w-auto">
                            <div className="flex items-center gap-3">
                              <button 
                                onClick={() => setIsRadarPlaying(!isRadarPlaying)}
                                className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center text-slate-950 transition-all shadow-lg active:scale-95 animate-none"
                              >
                                {isRadarPlaying ? <Pause size={16} /> : <Play size={16} className="ml-1" />}
                              </button>
                              <div className="flex flex-col text-left">
                                <span className="text-xs font-bold text-white uppercase tracking-widest font-mono">LIVE RADAR FEED</span>
                                <span className="text-[10px] text-gray-400">Timeline Frame: <b className="text-emerald-400 font-mono">{radarTimes[radarTimeIndex]}</b></span>
                              </div>
                            </div>
                            <button 
                              type="button"
                              onClick={() => setIsLocationModalOpen(true)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-[10px] font-bold text-white rounded-xl transition-all shadow-md cursor-pointer active:scale-95 whitespace-nowrap ml-2"
                            >
                              <Map size={12} /> Change Radar Location
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            {radarTimes.map((time, idx) => (
                              <button 
                                key={`radar-time-${time || idx}-${idx}`} 
                                onClick={() => {
                                  setIsRadarPlaying(false);
                                  setRadarTimeIndex(idx);
                                }}
                                className={cn(
                                  "px-2.5 py-1.5 text-[9px] font-bold rounded-lg font-mono transition-all cursor-pointer",
                                  idx === radarTimeIndex 
                                    ? "bg-emerald-500 text-slate-950 border border-emerald-400 font-bold scale-105 shadow-md shadow-emerald-500/20" 
                                    : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                                )}
                              >
                                {time.split(" ")[0]}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })()}

              {activeTab === 'calendar' && (() => {
                const daysInMonth = 30;
                const startDayOffset = 1;
                const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                const weatherCodes = [0, 1, 2, 3, 51, 61, 80, 95];
                
                const generateCalendarList = () => {
                  const arr = [];
                  for(let i = 0; i < startDayOffset; i++) {
                    arr.push(null);
                  }
                  
                  for(let day = 1; day <= daysInMonth; day++) {
                    const tempDiff = Math.sin(day * 0.4) * 3;
                    const high = Math.round(currentTemp + tempDiff);
                    const low = Math.round(currentTemp - 7 + tempDiff * 0.5);
                    const code = weatherCodes[(day * 5) % weatherCodes.length];
                    const pop = Math.abs(Math.round(Math.cos(day * 0.9) * 85));
                    
                    arr.push({
                      day,
                      high,
                      low,
                      code,
                      pop,
                      humidity: Math.abs(Math.round(62 + Math.sin(day) * 18)),
                      pressure: Math.round(1008 + Math.cos(day) * 10),
                      uv: Math.abs(Math.round(5 + Math.sin(day * 0.45) * 5)),
                      wind: Math.abs(Math.round(10 + Math.cos(day) * 12)),
                      desc: getWeatherDescription(code),
                    });
                  }
                  return arr;
                };

                const calendarDays = generateCalendarList();

                return (
                  <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full flex flex-col gap-6">
                    <div className="flex justify-between items-center px-1">
                      <span className="text-sm font-semibold opacity-80 uppercase tracking-widest font-mono">
                        Climate Planning Matrix
                      </span>
                      <span className="text-xs opacity-60">
                        Click on any cell to reveal full interactive diagnostics
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-12 gap-6 items-start">
                      <div className="md:col-span-3 lg:col-span-8 bg-black/25 backdrop-blur-md p-4 rounded-2xl border border-white/5">
                        <div className="grid grid-cols-7 gap-2 mb-2 text-center">
                          {weekdays.map((d, dIdx) => (
                            <span key={`wkday-${d}-${dIdx}`} className="text-[10px] font-bold uppercase tracking-widest opacity-50 py-1">{d}</span>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1.5">
                          {calendarDays.map((dateItem, idx) => {
                            if (!dateItem) return <div key={`empty-cal-${idx}`} className="aspect-square opacity-0" />;
                            
                            const isSelected = selectedCalendarDay?.day === dateItem.day;
                            const isRainy = dateItem.pop > 50;

                            return (
                              <motion.div
                                whileHover={{ scale: 1.05 }}
                                key={`cal-day-${dateItem.day || idx}-${idx}`}
                                onClick={() => setSelectedCalendarDay(dateItem)}
                                className={cn(
                                  "aspect-square rounded-xl p-2 flex flex-col justify-between cursor-pointer border transition-all text-left",
                                  isSelected 
                                    ? "bg-blue-500 border-blue-400 text-white shadow-xl shadow-blue-500/10" 
                                    : cn("border-white/5", elementBgHover, isRainy ? "bg-blue-500/5 hover:bg-blue-500/10" : innerCardBg)
                                )}
                              >
                                <span className={cn("text-[10px] font-bold leading-none", isSelected ? "text-white" : "opacity-75")}>{dateItem.day}</span>
                                <div className="flex justify-center my-1 select-none pointer-events-none scale-75 transform">
                                  {getWeatherComponent(dateItem.code)}
                                </div>
                                <div className="flex justify-between items-end text-[9px] font-bold font-mono">
                                  <span className={isSelected ? "text-white" : "text-rose-400"}>{dateItem.high}°</span>
                                  <span className={isSelected ? "text-white/70" : "opacity-40"}>{dateItem.low}°</span>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="md:col-span-1 lg:col-span-4 h-full">
                        {selectedCalendarDay ? (
                          <motion.div 
                            initial={{ opacity: 0, x: 15 }} 
                            animate={{ opacity: 1, x: 0 }}
                            className={cn("rounded-2xl p-5 border border-white/5 flex flex-col h-full", innerCardBg)}
                          >
                            <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
                              <div>
                                <h4 className="text-base font-bold">Day {selectedCalendarDay.day} Details</h4>
                                <p className="text-[10px] opacity-60 font-mono mt-0.5">{selectedCalendarDay.desc}</p>
                              </div>
                              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">Plan</span>
                            </div>

                            <div className="flex items-center gap-4 mb-4 bg-black/10 p-3 rounded-xl">
                              <div className="scale-125">{getWeatherComponent(selectedCalendarDay.code)}</div>
                              <div>
                                <span className="text-xs opacity-50 block leading-tight font-semibold">Projected Range</span>
                                <span className="text-xl font-bold font-mono tracking-tight text-white">{selectedCalendarDay.high}°C / {selectedCalendarDay.low}°C</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-xs flex-1">
                              <div className="p-3.5 rounded-xl bg-black/15 flex flex-col justify-between">
                                <span className="opacity-50 text-[10px] uppercase font-bold tracking-wider">Rain Risk</span>
                                <span className="text-base font-bold font-mono text-cyan-400 mt-2">{selectedCalendarDay.pop}%</span>
                              </div>
                              <div className="p-3.5 rounded-xl bg-black/15 flex flex-col justify-between">
                                <span className="opacity-50 text-[10px] uppercase font-bold tracking-wider">Precipitation</span>
                                <span className="text-base font-bold font-mono text-blue-400 mt-2">{selectedCalendarDay.wind} km/h</span>
                              </div>
                              <div className="p-3.5 rounded-xl bg-black/15 flex flex-col justify-between col-span-2">
                                <div className="flex justify-between opacity-50 text-[10px] uppercase font-bold tracking-wider">
                                  <span>Barometrics</span>
                                  <span>UV: {selectedCalendarDay.uv}</span>
                                </div>
                                <span className="text-sm font-bold font-mono flex justify-between mt-2">
                                  <span>Press: {selectedCalendarDay.pressure} mb</span>
                                  <span>Humid: {selectedCalendarDay.humidity}%</span>
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <div className={cn("rounded-2xl border border-white/5 border-dashed p-8 flex flex-col items-center justify-center text-center h-[312px]", innerCardBg)}>
                            <Calendar className="text-gray-500 opacity-40 mb-3" size={32} />
                            <p className="text-xs font-semibold opacity-50 max-w-[150px]">Select a date from the grid matrix to trace historical anomalies</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })()}
            </div>
          </div>
        </motion.div>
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
    </motion.div>
  );
}
