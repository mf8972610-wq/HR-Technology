import React, { useState, useEffect } from "react";
import { Smartphone, Tablet, Monitor, Activity, Battery, Cpu, X, Globe, Wifi } from "lucide-react";
import { cn } from "../lib/utils";

export function DeviceWidget() {
  const [showDetails, setShowDetails] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<any>({
    os: "Unknown OS",
    osVersion: "",
    browser: "Unknown Browser",
    deviceType: "Desktop",
    screenResolution: "",
    language: typeof navigator !== 'undefined' ? navigator.language : 'en',
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    battery: null,
    memory: null,
    downlink: null,
    rtt: null,
    effectiveType: null,
    appVersion: null,
    isDesktopApp: false,
  });

  useEffect(() => {
    let os = "Unknown OS";
    let osVersion = "";
    const ua = navigator.userAgent;
    if (ua.indexOf("Win") !== -1) {
      os = "Windows";
      if (ua.match(/Windows NT 10.0/)) osVersion = "10";
      else if (ua.match(/Windows NT 6.3/)) osVersion = "8.1";
      else if (ua.match(/Windows NT 6.2/)) osVersion = "8";
      else if (ua.match(/Windows NT 6.1/)) osVersion = "7";
    } else if (ua.indexOf("Mac") !== -1) {
      os = "MacOS";
      const match = ua.match(/Mac OS X ([\d_]+)/);
      if (match) osVersion = match[1].replace(/_/g, ".");
    } else if (ua.indexOf("X11") !== -1) {
      os = "UNIX";
    } else if (/Android/i.test(ua)) {
      os = "Android";
      const match = ua.match(/Android\s([\.0-9]+)/);
      if (match) osVersion = match[1];
    } else if (ua.indexOf("Linux") !== -1) {
      os = "Linux";
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      os = "iOS";
      const match = ua.match(/OS ([\d_]+) like Mac OS X/);
      if (match) osVersion = match[1].replace(/_/g, ".");
    }

    const electronApi = (window as unknown as {
      electronApp?: { getVersion?: () => Promise<string> };
    }).electronApp;
    const isDesktopApp = Boolean(electronApi) || /Electron/i.test(ua);

    let browser = "Unknown Browser";
    if (isDesktopApp) browser = "Desktop App";
    else if (ua.indexOf("Edg/") !== -1 || ua.indexOf("Edge") !== -1) browser = "Edge";
    else if (ua.indexOf("Chrome") !== -1) browser = "Chrome";
    else if (ua.indexOf("Safari") !== -1) browser = "Safari";
    else if (ua.indexOf("Firefox") !== -1) browser = "Firefox";

    let deviceType = "Desktop";
    if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      deviceType = "Mobile";
    } else if (/Tablet|iPad/i.test(navigator.userAgent)) {
      deviceType = "Tablet";
    }

    const updateOnlineStatus = () => {
      setDeviceInfo((prev: any) => ({ ...prev, online: navigator.onLine }));
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    let connRef: any = null;
    let updateNetworkInfo: (() => void) | null = null;
    let batteryRef: any = null;
    let updateBatteryInfo: (() => void) | null = null;

    const getHardwareInfo = async () => {
      if ((navigator as any).userAgentData) {
        try {
          const uaData = await (navigator as any).userAgentData.getHighEntropyValues(['platformVersion']);
          if (os === "Windows" && uaData.platformVersion) {
            const majorPlatformVersion = parseInt(uaData.platformVersion.split('.')[0]);
            if (majorPlatformVersion >= 13) {
              osVersion = "11";
            }
          }
        } catch (e) {}
      }

      const info: any = { os, osVersion, browser, deviceType, isDesktopApp };

      if (electronApi?.getVersion) {
        try {
          const ver = await electronApi.getVersion();
          if (ver) info.appVersion = ver;
        } catch (e) {}
      }

      info.screenResolution = `${window.screen.width}x${window.screen.height}`;

      if ('deviceMemory' in navigator) {
        info.memory = (navigator as any).deviceMemory;
      }

      if ('connection' in navigator) {
        const conn: any = (navigator as any).connection;
        connRef = conn;
        info.downlink = conn.downlink;
        info.rtt = conn.rtt;
        info.effectiveType = conn.effectiveType;

        updateNetworkInfo = () => {
          setDeviceInfo((prev: any) => ({
            ...prev,
            downlink: conn.downlink,
            rtt: conn.rtt,
            effectiveType: conn.effectiveType,
          }));
        };
        conn.addEventListener('change', updateNetworkInfo);
      }

      if ('getBattery' in navigator) {
        try {
          const battery: any = await (navigator as any).getBattery();
          batteryRef = battery;
          info.battery = Math.round(battery.level * 100);
          updateBatteryInfo = () => {
            setDeviceInfo((prev: any) => ({ ...prev, battery: Math.round(battery.level * 100) }));
          };
          battery.addEventListener('levelchange', updateBatteryInfo);
        } catch (e) {}
      }

      setDeviceInfo((prev: any) => ({ ...prev, ...info }));
    };

    getHardwareInfo();

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      if (connRef && updateNetworkInfo) {
        connRef.removeEventListener('change', updateNetworkInfo);
      }
      if (batteryRef && updateBatteryInfo) {
        batteryRef.removeEventListener('levelchange', updateBatteryInfo);
      }
    };
  }, []);

  const getDeviceIcon = () => {
    switch (deviceInfo.deviceType) {
      case "Mobile": return <Smartphone size={40} className="text-indigo-500" />;
      case "Tablet": return <Tablet size={40} className="text-indigo-500" />;
      default: return <Monitor size={40} className="text-indigo-500" />;
    }
  };

  return (
    <div className="relative w-72 h-72 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white/60 bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex flex-col p-6 overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200/40 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-200/40 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>
      
      {showDetails && (
        <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-xl flex flex-col p-4 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
          <div className="flex justify-between items-center mb-2.5 pb-2 border-b border-indigo-100/70 shrink-0">
            <h4 className="font-extrabold text-indigo-950 flex items-center gap-1.5 text-xs uppercase tracking-widest">
              <Activity size={14} className="text-indigo-600" /> System Specs
            </h4>
            <button 
              onClick={() => setShowDetails(false)} 
              className="bg-indigo-50/80 p-1.5 rounded-full hover:bg-indigo-100 text-indigo-900 border border-indigo-100 transition-colors shadow-sm cursor-pointer"
            >
              <X size={13} strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 text-[11px] text-slate-600 font-medium">
            <div className="grid grid-cols-2 gap-1.5">
              <div className="bg-indigo-50/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/60">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">OS</div>
                <div className="font-bold text-slate-800 truncate">{deviceInfo.os} {deviceInfo.osVersion}</div>
              </div>
              <div className="bg-indigo-50/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/60">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                  {deviceInfo.isDesktopApp ? "App" : "Browser"}
                </div>
                <div className="font-bold text-slate-800 truncate">
                  {deviceInfo.browser}
                  {deviceInfo.appVersion ? ` v${deviceInfo.appVersion}` : ""}
                </div>
              </div>
              <div className="bg-indigo-50/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/60">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Resolution</div>
                <div className="font-bold text-slate-800 truncate">{deviceInfo.screenResolution}</div>
              </div>
              <div className="bg-indigo-50/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/60">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Language</div>
                <div className="font-bold text-slate-800 uppercase truncate">{deviceInfo.language}</div>
              </div>
              {deviceInfo.memory && (
                <div className="bg-indigo-50/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/60">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">RAM</div>
                  <div className="font-bold text-slate-800 truncate">~{deviceInfo.memory} GB</div>
                </div>
              )}
              {deviceInfo.battery !== null && (
                <div className="bg-indigo-50/60 px-2.5 py-1.5 rounded-lg border border-indigo-100/60">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Battery</div>
                  <div className="font-bold text-slate-800 truncate">{deviceInfo.battery}%</div>
                </div>
              )}
            </div>

            <div className="pt-1.5 border-t border-indigo-100/70">
              <div className="flex items-center gap-1 mb-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-widest px-0.5">
                <Globe size={11} /> Network
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="bg-indigo-50/60 px-2 py-1.5 rounded-lg border border-indigo-100/60">
                  <div className="text-[9px] uppercase text-slate-400 font-bold">Status</div>
                  <div className={cn("font-bold truncate", deviceInfo.online ? "text-emerald-600" : "text-rose-500")}>
                    {deviceInfo.online ? "Online" : "Offline"}
                  </div>
                </div>
                <div className="bg-emerald-50/80 px-2 py-1.5 rounded-lg border border-emerald-100">
                  <div className="text-[9px] uppercase text-emerald-600/80 font-bold">Speed</div>
                  <div className="font-black text-emerald-700 truncate">
                    {deviceInfo.downlink !== null ? `${deviceInfo.downlink} Mbps` : "—"}
                  </div>
                </div>
                <div className="bg-indigo-50/60 px-2 py-1.5 rounded-lg border border-indigo-100/60">
                  <div className="text-[9px] uppercase text-slate-400 font-bold">Latency</div>
                  <div className="font-bold text-slate-800 truncate">
                    {deviceInfo.rtt !== null ? `${deviceInfo.rtt} ms` : "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="z-10 flex flex-col h-full w-full relative">
        <div className="flex items-center justify-between w-full mb-4">
          <button 
            onClick={() => setShowDetails(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white/60 backdrop-blur-md border border-white/40 shadow-sm hover:bg-white transition-colors cursor-pointer group"
          >
            <Activity size={14} className="text-indigo-600 group-hover:animate-pulse" />
            <span className="text-[11px] uppercase font-black tracking-[0.2em] text-indigo-600">
              System Info
            </span>
          </button>
          <div className="flex items-center gap-1.5">
             {deviceInfo.online ? (
               <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-emerald-200" title="Online"></div>
             ) : (
               <div className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-rose-200" title="Offline"></div>
             )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center flex-1">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-white/60 mb-3 transform hover:scale-110 transition-transform duration-500 hover:shadow-md cursor-pointer" onClick={() => setShowDetails(true)}>
            {getDeviceIcon()}
          </div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none mb-1">
            {deviceInfo.os}
          </h3>
          {deviceInfo.osVersion && (
            <div className="text-[11px] font-bold text-indigo-500 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100 mb-1">
               {deviceInfo.os === "Windows" ? "Win " : "v"}{deviceInfo.osVersion}
            </div>
          )}
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            {deviceInfo.browser}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-auto">
          {deviceInfo.battery !== null && (
            <div className="flex items-center gap-2 bg-white/60 px-3 py-2.5 rounded-xl backdrop-blur-md shadow-sm border border-white/40 hover:bg-white transition-colors cursor-default">
              <Battery size={14} className="text-emerald-500 shrink-0" />
              <span className="text-[11px] font-bold text-slate-600 truncate">{deviceInfo.battery}%</span>
            </div>
          )}
          <div className="flex items-center gap-2 bg-white/60 px-3 py-2.5 rounded-xl backdrop-blur-md shadow-sm border border-white/40 hover:bg-white transition-colors cursor-default" title={deviceInfo.screenResolution}>
            <Monitor size={14} className="text-blue-500 shrink-0" />
            <span className="text-[11px] font-bold text-slate-600 truncate">{deviceInfo.screenResolution}</span>
          </div>
          {deviceInfo.memory && (
            <div className="flex items-center gap-2 bg-white/60 px-3 py-2.5 rounded-xl backdrop-blur-md shadow-sm border border-white/40 hover:bg-white transition-colors cursor-default">
              <Cpu size={14} className="text-purple-500 shrink-0" />
              <span className="text-[11px] font-bold text-slate-600 truncate">{deviceInfo.memory} GB RAM</span>
            </div>
          )}
          <div className="flex items-center gap-2 bg-white/60 px-3 py-2.5 rounded-xl backdrop-blur-md shadow-sm border border-white/40 hover:bg-white transition-colors cursor-default">
            <Wifi size={14} className={cn("shrink-0", deviceInfo.online ? "text-emerald-500" : "text-rose-500")} />
            <span className="text-[11px] font-bold text-slate-600 truncate capitalize">{deviceInfo.online ? 'Online' : 'Offline'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
