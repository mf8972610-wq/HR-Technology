import { Sparkles, Battery, Wifi } from 'lucide-react';
import { useDesktopStore, AppId } from '../store/desktopStore';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';

export function Taskbar() {
  const { windows, openApp, focusApp, activeWindowId } = useDesktopStore();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const apps: { id: AppId; icon: any; label: string; color: string }[] = [
    { id: 'hrapp', icon: Sparkles, label: 'HR Tech', color: 'bg-indigo-500' },
  ];

  return (
    <div className="h-12 w-full bg-black/60 backdrop-blur-2xl border-t border-white/10 flex items-center px-4 justify-between select-none z-[9999]">
      <div className="flex items-center gap-2">
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors group cursor-pointer">
          <div className="w-5 h-5 grid grid-cols-2 gap-0.5 opacity-80 group-hover:opacity-100">
            <div className="bg-blue-400 rounded-sm"></div>
            <div className="bg-emerald-400 rounded-sm"></div>
            <div className="bg-yellow-400 rounded-sm"></div>
            <div className="bg-red-400 rounded-sm"></div>
          </div>
        </button>

        <div className="h-6 w-px bg-white/10 mx-2"></div>

        <div className="flex items-center gap-1">
          {apps.map((app) => {
            const state = windows[app.id] || { isOpen: false, isMinimized: false };
            const isActive = activeWindowId === app.id;
            
            return (
              <button
                key={app.id}
                onClick={() => state.isOpen ? focusApp(app.id) : openApp(app.id)}
                className={cn(
                  "p-2 rounded-lg transition-all duration-200 relative group flex items-center justify-center cursor-pointer",
                  isActive ? "bg-white/15" : "hover:bg-white/10"
                )}
                title={app.label}
              >
                <app.icon 
                  size={20} 
                  className={cn(
                    "transition-transform",
                    isActive ? "text-white" : "text-white/60 group-hover:text-white"
                  )} 
                />
                
                {state.isOpen && (
                  <div className={cn(
                    "absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white transition-opacity",
                    isActive ? "opacity-100" : "opacity-40"
                  )} />
                )}

                <div className="absolute bottom-full mb-2 px-2 py-1 bg-black/80 border border-white/10 rounded text-[10px] text-white opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                  {app.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-4 text-white/70">
        <div className="flex items-center gap-3">
          <Wifi size={16} />
          <Battery size={16} />
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[11px] font-medium leading-tight">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="text-[9px] opacity-60 leading-tight">
            {time.toLocaleDateString([], { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>
    </div>
  );
}
