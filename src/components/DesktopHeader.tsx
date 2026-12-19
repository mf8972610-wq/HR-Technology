import React from 'react';
import { 
  Database, 
  Minus, 
  Square, 
  X, 
  ShieldCheck, 
  Server,
  Palette,
  LayoutDashboard
} from 'lucide-react';
import { DatabaseConfig } from '../types';

interface DesktopHeaderProps {
  activeDb: DatabaseConfig;
  companyLogo?: string;
  onOpenDbManager: () => void;
  onOpenBackup: () => void;
  themeSkin: 'bezier' | 'office' | 'dark';
  setThemeSkin: (skin: 'bezier' | 'office' | 'dark') => void;
  bezierAccentColor?: string;
  isEditMode: boolean;
  setIsEditMode: (v: boolean) => void;
  onMinimize?: () => void;
  onCloseApp?: () => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  activeDb,
  companyLogo,
  onOpenDbManager,
  themeSkin,
  setThemeSkin,
  bezierAccentColor = '#d97706',
  isEditMode,
  setIsEditMode,
  onMinimize,
  onCloseApp
}) => {
  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {
      console.warn('Fullscreen request failed', e);
    }
  };
  return (
    <header className="bg-slate-900 select-none text-slate-200 border-b border-slate-800 flex items-center justify-between px-3 py-1.5 text-xs font-sans">
      {/* Left: Window Icon, Title, Active DB Info */}
      <div className="flex items-center gap-2 overflow-hidden">
        <div className="flex items-center gap-1.5 font-semibold text-slate-100 tracking-tight">
          {companyLogo ? (
            <img
              src={companyLogo}
              alt="Company Logo"
              className="w-5 h-5 rounded object-contain bg-white/10 p-0.5 shadow-xs shrink-0"
            />
          ) : (
            <div className="w-5 h-5 bg-gradient-to-br from-amber-500 to-orange-600 rounded flex items-center justify-center text-white text-[11px] font-bold shadow-sm shrink-0">
              X
            </div>
          )}
          <span className="hidden sm:inline font-medium">Technology @ HR</span>
          <span className="bg-blue-600/80 text-blue-100 text-[10px] px-1.5 py-0.5 rounded font-mono font-normal">
            v21.1 XAF
          </span>
        </div>

        <span className="text-slate-600">|</span>

        {/* Active Database Badge (Clickable to switch) */}
        <button
          onClick={onOpenDbManager}
          title="Click to Switch Database / Connection String"
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2 py-0.5 rounded border border-slate-700 transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold text-white truncate max-w-[150px]">
            {activeDb.catalog}
          </span>
          <span className="text-[10px] text-slate-400 hidden md:inline">
            ({activeDb.server})
          </span>
        </button>
      </div>

      {/* Center/Right: Skin Picker & Window Controls */}
      <div className="flex items-center gap-3">
        {/* Skin Selector */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700/80 text-[11px]">
          <Palette className="w-3 h-3 text-amber-400" />
          <span className="text-slate-400 mr-1">Skin:</span>
          <button
            onClick={() => {
              document.body.classList.remove('theme-bezier', 'theme-office', 'theme-dark');
              document.body.classList.add('theme-bezier');
              setThemeSkin('bezier');
            }}
            style={themeSkin === 'bezier' ? { backgroundColor: bezierAccentColor } : undefined}
            title={`The Bezier Skin (Accent: ${bezierAccentColor.toUpperCase()})`}
            className={`px-2 py-0.5 rounded flex items-center gap-1.5 transition-all ${
              themeSkin === 'bezier'
                ? 'text-white font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full border border-white/70 shadow-2xs"
              style={{ backgroundColor: bezierAccentColor }}
            />
            <span>The Bezier</span>
          </button>
          <button
            onClick={() => {
              document.body.classList.remove('theme-bezier', 'theme-office', 'theme-dark');
              document.body.classList.add('theme-office');
              setThemeSkin('office');
            }}
            className={`px-1.5 py-0.5 rounded ${themeSkin === 'office' ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Office Slate
          </button>
          <button
            onClick={() => {
              document.body.classList.remove('theme-bezier', 'theme-office', 'theme-dark');
              document.body.classList.add('theme-dark');
              setThemeSkin('dark');
            }}
            className={`px-1.5 py-0.5 rounded ${themeSkin === 'dark' ? 'bg-slate-700 text-white font-medium' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Dark Velvet
          </button>
        </div>

        {/* Edit Layout Mode Toggle */}
        <button
          onClick={() => setIsEditMode(!isEditMode)}
          className={`hidden sm:flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded transition-colors ${
            isEditMode 
              ? 'bg-amber-500 text-slate-900 shadow-xs' 
              : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/80'
          }`}
          title="Toggle Layout Drag & Drop Edit Mode"
        >
          <LayoutDashboard className="w-3 h-3" />
          <span>Edit Layout</span>
        </button>

        {/* Security & User */}
        <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span className="text-slate-300">Admin</span>
        </div>

        {/* Windows Control Buttons */}
        <div className="flex items-center gap-1 -mr-1">
          <button 
            onClick={onMinimize}
            title="Minimize Window"
            className="w-7 h-6 flex items-center justify-center hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded cursor-pointer transition-colors"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button 
            onClick={toggleFullscreen}
            title="Maximize / Toggle Fullscreen"
            className="w-7 h-6 flex items-center justify-center hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded cursor-pointer transition-colors"
          >
            <Square className="w-3 h-3" />
          </button>
          <button 
            onClick={onCloseApp}
            title="Close Application / Sign Out"
            className="w-7 h-6 flex items-center justify-center hover:bg-rose-600 text-slate-400 hover:text-white rounded cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
