import React, { useState, useEffect } from 'react';
import { useDesktopStore, AppId } from '../store/desktopStore';
import { Sparkles, CloudSun, FileSpreadsheet, Building2, BookOpen } from 'lucide-react';
import { Window } from './Window';
import { cn } from '../lib/utils';
import { HRApp } from './apps/HRApp';
import { WeatherApp } from './apps/WeatherApp';
import { TerizApp } from './apps/TerizApp';

export function Desktop() {
  const { windows, openApp } = useDesktopStore();

  const desktopIcons: { id: AppId; icon: any; label: string }[] = [
    { id: 'hrapp', icon: Building2, label: 'HR Technology' },
    { id: 'terizapp', icon: BookOpen, label: 'হিসাব ও খতিয়ান বহি' },
    { id: 'weatherapp', icon: CloudSun, label: 'Weather Radar' },
  ];

  // Live weather state for desktop background
  const [weather, setWeather] = useState<{
    temperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
    isDay: number;
  } | null>(() => {
    const cached = localStorage.getItem("currentWeatherCached");
    return cached ? JSON.parse(cached) : null;
  });

  useEffect(() => {
    const handleWeatherUpdate = (e: any) => {
      if (e.detail) {
        setWeather(e.detail);
      }
    };
    
    const handleStorageUpdate = (e: StorageEvent) => {
      if (e.key === "currentWeatherCached" && e.newValue) {
        setWeather(JSON.parse(e.newValue));
      }
    };

    window.addEventListener("weatherCachedUpdate", handleWeatherUpdate as EventListener);
    window.addEventListener("storage", handleStorageUpdate);
    
    return () => {
      window.removeEventListener("weatherCachedUpdate", handleWeatherUpdate as EventListener);
      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, []);

  useEffect(() => {
    if (!weather) {
      const loc = localStorage.getItem("weatherLocation");
      const locationObj = loc ? JSON.parse(loc) : { lat: 23.8103, lon: 90.4125 };
      
      const fetchInitialWeather = async () => {
        try {
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${locationObj.lat}&longitude=${locationObj.lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m&timezone=auto`
          );
          if (response.ok) {
            const data = await response.json();
            const current = data.current;
            const wInfo = {
              temperature: current.temperature_2m,
              humidity: current.relative_humidity_2m,
              windSpeed: current.wind_speed_10m,
              weatherCode: current.weather_code,
              isDay: current.is_day,
            };
            setWeather(wInfo);
            localStorage.setItem("currentWeatherCached", JSON.stringify(wInfo));
          }
        } catch (e) {
          console.error("Failed to fetch initial weather for Desktop background", e);
        }
      };
      fetchInitialWeather();
    }
  }, [weather]);

  const getDesktopTheme = () => {
    const hour = new Date().getHours();
    
    let timeOfDay: "morning" | "noon" | "afternoon" | "evening" | "night" = "noon";
    
    if (hour >= 5 && hour < 11) {
      timeOfDay = "morning";
    } else if (hour >= 11 && hour < 15) {
      timeOfDay = "noon";
    } else if (hour >= 15 && hour < 18) {
      timeOfDay = "afternoon";
    } else if (hour >= 18 && hour < 20) {
      timeOfDay = "evening";
    } else {
      timeOfDay = "night";
    }

    const code = weather?.weatherCode ?? 0;
    const isThunderstorm = [95, 96, 99].includes(code);
    const isSnow = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);
    const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code);
    const isCloudy = [3, 45, 48].includes(code);

    let bg = "bg-gradient-to-br from-[#bae6fd] to-[#67e8f9]";
    let weatherEffects: ("rain" | "snow" | "thunderstorm" | "clouds" | "stars" | "none") = "none";
    let isDark = false;

    if (isThunderstorm) {
      bg = "bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#020617]";
      weatherEffects = "thunderstorm";
      isDark = true;
    } else if (isSnow) {
      bg = "bg-gradient-to-br from-[#f1f5f9] via-[#e2e8f0] to-[#cbd5e1]";
      weatherEffects = "snow";
    } else if (isRain) {
      bg = "bg-gradient-to-br from-[#334155] via-[#1e293b] to-[#0f172a]";
      weatherEffects = "rain";
      isDark = true;
    } else if (isCloudy) {
      bg = "bg-gradient-to-br from-[#64748b] via-[#cbd5e1] to-[#94a3b8]";
      weatherEffects = "clouds";
    } else {
      if (timeOfDay === "morning") {
        bg = "bg-gradient-to-br from-amber-100 via-orange-100 to-sky-300";
      } else if (timeOfDay === "noon") {
        bg = "bg-gradient-to-br from-[#bae6fd] via-[#38bdf8] to-[#0284c7]";
      } else if (timeOfDay === "afternoon") {
        bg = "bg-gradient-to-br from-orange-200 via-pink-200 to-indigo-300";
      } else if (timeOfDay === "evening") {
        bg = "bg-gradient-to-br from-orange-400 via-pink-600 to-indigo-950";
        isDark = true;
      } else {
        bg = "bg-gradient-to-br from-[#0c0a09] via-[#0f172a] to-[#020617]";
        weatherEffects = "stars";
        isDark = true;
      }
    }

    return { bg, weatherEffects, isDark };
  };

  const desktopTheme = getDesktopTheme();

  return (
    <div className={cn(
      "relative w-full h-screen overflow-hidden font-sans select-none transition-all duration-[1000ms] ease-in-out",
      desktopTheme.bg,
      desktopTheme.isDark ? "text-white" : "text-slate-800"
    )}>
      {desktopTheme.weatherEffects === "rain" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 40 }).map((_, i) => {
            const delay = Math.random() * 2;
            const left = Math.random() * 100;
            const duration = 0.8 + Math.random() * 0.5;
            const opacity = 0.15 + Math.random() * 0.35;
            const height = 20 + Math.random() * 25;
            return (
              <div
                key={`rain-${i}`}
                className="absolute bg-blue-300/30 w-[1px]"
                style={{
                  left: `${left}%`,
                  top: `-40px`,
                  height: `${height}px`,
                  opacity: opacity,
                  animation: `fall ${duration}s linear infinite`,
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {desktopTheme.weatherEffects === "snow" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 40 }).map((_, i) => {
            const delay = Math.random() * 5;
            const left = Math.random() * 100;
            const duration = 4 + Math.random() * 3;
            const opacity = 0.25 + Math.random() * 0.5;
            const size = 3 + Math.random() * 4;
            return (
              <div
                key={`snow-${i}`}
                className="absolute bg-white rounded-full"
                style={{
                  left: `${left}%`,
                  top: `-20px`,
                  width: `${size}px`,
                  height: `${size}px`,
                  opacity: opacity,
                  animation: `snowDrift ${duration}s linear infinite`,
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {desktopTheme.weatherEffects === "thunderstorm" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div 
            className="absolute inset-0 bg-white/15 opacity-0"
            style={{
              animation: "lightningFlash 8s ease-in-out infinite"
            }}
          />
          {Array.from({ length: 45 }).map((_, i) => {
            const delay = Math.random() * 2;
            const left = Math.random() * 100;
            const duration = 0.6 + Math.random() * 0.4;
            const opacity = 0.2 + Math.random() * 0.35;
            const height = 22 + Math.random() * 25;
            return (
              <div
                key={`thunder-${i}`}
                className="absolute bg-indigo-200/35 w-[1px]"
                style={{
                  left: `${left}%`,
                  top: `-40px`,
                  height: `${height}px`,
                  opacity: opacity,
                  animation: `fall ${duration}s linear infinite`,
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {desktopTheme.weatherEffects === "clouds" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 5 }).map((_, i) => {
            const top = 10 + i * 16;
            const duration = 50 + Math.random() * 30;
            const scale = 0.8 + Math.random() * 0.6;
            const opacity = 0.12 + Math.random() * 0.15;
            return (
              <div
                key={`cloud-${i}`}
                className="absolute bg-slate-100 rounded-full blur-3xl"
                style={{
                  top: `${top}%`,
                  left: `-250px`,
                  width: `400px`,
                  height: `140px`,
                  opacity: opacity,
                  transform: `scale(${scale})`,
                  animation: `driftCloud ${duration}s linear infinite`,
                  animationDelay: `${-Math.random() * duration}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {desktopTheme.weatherEffects === "stars" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 40 }).map((_, i) => {
            const top = Math.random() * 85;
            const left = Math.random() * 100;
            const duration = 1.5 + Math.random() * 2.5;
            const delay = Math.random() * 4;
            const size = 1 + Math.random() * 2;
            return (
              <div
                key={`star-${i}`}
                className="absolute bg-white rounded-full shadow-lg"
                style={{
                  top: `${top}%`,
                  left: `${left}%`,
                  width: `${size}px`,
                  height: `${size}px`,
                  animation: `twinkle ${duration}s ease-in-out infinite`,
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Desktop Icons */}
      <div className="absolute top-4 left-4 grid grid-cols-1 auto-rows-min gap-4 z-10">
        {desktopIcons.map(icon => (
          <button
            key={icon.id}
            onDoubleClick={() => openApp(icon.id)}
            onClick={() => openApp(icon.id)}
            className="w-24 h-24 flex flex-col items-center justify-center gap-1 rounded-2xl hover:bg-white/10 active:bg-white/20 transition-all group cursor-pointer"
          >
            <div className="p-3 bg-slate-900/50 backdrop-blur-md rounded-2xl border border-white/10 group-hover:scale-110 transition-transform shadow-lg">
              <icon.icon size={30} className={cn("drop-shadow-lg text-amber-400")} />
            </div>
            <span className={cn(
              "text-[10px] text-center font-bold drop-shadow-md px-1",
              desktopTheme.isDark ? "text-white" : "text-slate-900"
            )}>
              {icon.label}
            </span>
          </button>
        ))}
      </div>

      {/* Windows Layer */}
      <div className="absolute inset-0 pointer-events-none z-20">
        <div className="relative w-full h-full flex items-center justify-center">
          <Window id="hrapp" title="HR Technology - Enterprise Ledger" icon={<Sparkles size={16} />} defaultSize={{ width: 1200, height: 800 }}>
            <HRApp />
          </Window>
          
          <Window id="terizapp" title="হিসাব ও খতিয়ান বহি (Accounts & Inventory Solution)" icon={<BookOpen size={16} />} defaultSize={{ width: 1200, height: 800 }}>
            <TerizApp />
          </Window>

          <Window id="weatherapp" title="Weather Satellite & Radar Center" icon={<CloudSun size={16} />} defaultSize={{ width: 1200, height: 750 }}>
            <WeatherApp />
          </Window>
        </div>
      </div>
    </div>
  );
}
