import React, { useState } from 'react';
import {
  Palette,
  Check,
  RotateCcw,
  Sparkles,
  Sliders,
  Eye,
  Layers,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import {
  BEZIER_PRESETS,
  computeAccentShades,
  computeSurfaceShades,
  hexToRgb,
  rgbToHsl
} from '../utils/themeColors';

interface BezierColorPickerProps {
  bezierAccentColor: string;
  onUpdateAccentColor: (color: string) => void;
  bezierSurfaceColor: string;
  onUpdateSurfaceColor: (color: string) => void;
  themeSkin: 'bezier' | 'office' | 'dark';
  onSelectSkin: (skin: 'bezier' | 'office' | 'dark') => void;
  onShowFeedback?: (msg: string) => void;
}

const POPULAR_ACCENTS = [
  { name: 'DevExpress Amber', hex: '#d97706' },
  { name: 'Sunset Tangerine', hex: '#ea580c' },
  { name: 'Crimson Red', hex: '#dc2626' },
  { name: 'Rosewood Berry', hex: '#e11d48' },
  { name: 'Royal Violet', hex: '#7c3aed' },
  { name: 'Deep Indigo', hex: '#4f46e5' },
  { name: 'Cobalt Sapphire', hex: '#2563eb' },
  { name: 'Cyber Cyan', hex: '#0284c7' },
  { name: 'Teal Peacock', hex: '#0d9488' },
  { name: 'Emerald Forest', hex: '#059669' },
  { name: 'High-Tech Lime', hex: '#65a30d' },
  { name: 'Warm Bronze', hex: '#b45309' },
];

const POPULAR_SURFACES = [
  { name: 'Warm Charcoal', hex: '#1c1917', desc: 'DevExpress Bezier classic warm dark' },
  { name: 'Carbon Zinc', hex: '#18181b', desc: 'Neutral modern dark titanium' },
  { name: 'Midnight Navy', hex: '#0f172a', desc: 'Deep corporate slate replacement' },
  { name: 'Obsidian Black', hex: '#121212', desc: 'High contrast pure dark' },
  { name: 'Oceanic Abyss', hex: '#082032', desc: 'Rich maritime navy dark' },
  { name: 'Forest Pine', hex: '#062016', desc: 'Deep organic midnight green' },
];

export const BezierColorPicker: React.FC<BezierColorPickerProps> = ({
  bezierAccentColor,
  onUpdateAccentColor,
  bezierSurfaceColor,
  onUpdateSurfaceColor,
  themeSkin,
  onSelectSkin,
  onShowFeedback,
}) => {
  const [localAccentColor, setLocalAccentColor] = useState(bezierAccentColor);
  const [localSurfaceColor, setLocalSurfaceColor] = useState(bezierSurfaceColor);
  const [localThemeSkin, setLocalThemeSkin] = useState(themeSkin);

  const [hexInput, setHexInput] = useState(bezierAccentColor);
  const [surfaceHexInput, setSurfaceHexInput] = useState(bezierSurfaceColor);

  const accentShades = computeAccentShades(localAccentColor);
  const surfaceShades = computeSurfaceShades(localSurfaceColor);
  const [r, g, b] = hexToRgb(localAccentColor);
  const [h, s, l] = rgbToHsl(r, g, b);

  const handleAccentChange = (newHex: string) => {
    setHexInput(newHex);
    setLocalAccentColor(newHex);
    if (localThemeSkin !== 'bezier') {
      setLocalThemeSkin('bezier');
    }
  };

  const handleSurfaceChange = (newHex: string) => {
    setSurfaceHexInput(newHex);
    setLocalSurfaceColor(newHex);
    if (localThemeSkin !== 'bezier') {
      setLocalThemeSkin('bezier');
    }
  };

  const handleHexInputBlur = () => {
    let clean = hexInput.trim();
    if (!clean.startsWith('#')) clean = '#' + clean;
    if (/^#[0-9A-F]{6}$/i.test(clean) || /^#[0-9A-F]{3}$/i.test(clean)) {
      handleAccentChange(clean);
    } else {
      setHexInput(localAccentColor);
    }
  };

  const handleSurfaceHexBlur = () => {
    let clean = surfaceHexInput.trim();
    if (!clean.startsWith('#')) clean = '#' + clean;
    if (/^#[0-9A-F]{6}$/i.test(clean) || /^#[0-9A-F]{3}$/i.test(clean)) {
      handleSurfaceChange(clean);
    } else {
      setSurfaceHexInput(localSurfaceColor);
    }
  };

  const handleApplyPreset = (accent: string, surface: string, name: string) => {
    handleAccentChange(accent);
    handleSurfaceChange(surface);
    onShowFeedback?.(`Previewing "${name}" Bezier palette preset.`);
  };

  const handleResetDefaults = () => {
    handleAccentChange('#d97706');
    handleSurfaceChange('#1c1917');
    onShowFeedback?.('Previewing signature DevExpress Bezier palette.');
  };

  const handleApplyChanges = () => {
    onUpdateAccentColor(localAccentColor);
    onUpdateSurfaceColor(localSurfaceColor);
    if (localThemeSkin !== themeSkin) {
      onSelectSkin(localThemeSkin);
    }
    onShowFeedback?.('Theme changes applied successfully.');
  };

  const isBezierActive = localThemeSkin === 'bezier';

  return (
    <div className="space-y-4 text-xs">
      {/* Bezier Skin Active Status Banner */}
      <div
        className={`p-3 rounded-lg border flex flex-wrap items-center justify-between gap-2 transition-all ${
          isBezierActive
            ? 'bg-amber-50/80 border-amber-300 text-amber-900'
            : 'bg-slate-100 border-slate-300 text-slate-700'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-4 h-4 rounded-full shadow-xs border border-white shrink-0"
            style={{ backgroundColor: localAccentColor }}
          />
          <div>
            <div className="font-semibold text-xs flex items-center gap-1.5">
              <span>DevExpress "The Bezier" Vector Skin</span>
              {isBezierActive ? (
                <span className="bg-amber-200/90 text-amber-900 text-[10px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                  Active Skin
                </span>
              ) : (
                <span className="bg-slate-200 text-slate-600 text-[10px] px-1.5 py-0.2 rounded font-medium">
                  Current Skin: {localThemeSkin === 'office' ? 'Office Slate' : 'Dark Velvet'}
                </span>
              )}
            </div>
            <p className="text-[11px] opacity-85 mt-0.5">
              Defines dynamic primary accent colors and replaces default blue and slate tones across headers, ribbons, tables, and buttons.
            </p>
          </div>
        </div>

        {!isBezierActive && (
          <button
            onClick={() => setLocalThemeSkin('bezier')}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded font-medium text-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
          >
            <span>Activate "The Bezier" Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Main 2-Column Controls: Primary Accent + Surface Replacement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* COLUMN 1: Custom Primary Accent Color (Replacing Blue) */}
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-amber-600" />
              <h4 className="font-bold text-slate-900 text-xs">
                1. Custom Primary Accent Color
              </h4>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Replaces Blue</span>
          </div>

          <p className="text-slate-500 text-[11px] leading-relaxed">
            Choose any custom color for active navigation tabs, voucher badges, primary action buttons, and table highlights:
          </p>

          {/* Interactive Picker Controls */}
          <div className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            {/* Color preview & native color picker trigger */}
            <div className="relative group cursor-pointer">
              <input
                id="bezier-accent-color-picker"
                type="color"
                value={localAccentColor}
                onChange={(e) => handleAccentChange(e.target.value)}
                className="opacity-0 absolute inset-0 w-11 h-11 cursor-pointer z-10"
                title="Click to open system color wheel"
              />
              <div
                className="w-11 h-11 rounded-lg border-2 border-white shadow-sm flex items-center justify-center transition-transform group-hover:scale-105"
                style={{ backgroundColor: localAccentColor }}
              >
                <Sliders className="w-4 h-4 text-white drop-shadow-sm opacity-80" />
              </div>
            </div>

            <div className="flex-1 space-y-1">
              <label htmlFor="bezier-accent-color-picker" className="text-[11px] font-semibold text-slate-700 block">
                Color Hex Code:
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={hexInput}
                  onChange={(e) => setHexInput(e.target.value)}
                  onBlur={handleHexInputBlur}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleHexInputBlur();
                  }}
                  className="w-24 px-2 py-1 text-xs font-mono font-bold uppercase border border-slate-300 rounded bg-white text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  maxLength={7}
                />
                <div className="text-[10px] font-mono text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                  RGB({r}, {g}, {b})
                </div>
              </div>
            </div>
          </div>

          {/* Popular Accent Swatches */}
          <div>
            <span className="text-slate-600 font-medium text-[11px] block mb-1.5">
              Popular Vector Accent Swatches:
            </span>
            <div className="grid grid-cols-6 gap-1.5">
              {POPULAR_ACCENTS.map((swatch) => {
                const isSelected = localAccentColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleAccentChange(swatch.hex)}
                    title={`${swatch.name} (${swatch.hex})`}
                    className={`h-7 rounded-md flex items-center justify-center border transition-all ${
                      isSelected
                        ? 'ring-2 ring-slate-800 border-white scale-105 shadow-xs'
                        : 'border-slate-300/80 hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-white drop-shadow-sm" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* COLUMN 2: Custom Surface / Dark Tone (Replacing Slate) */}
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-700" />
              <h4 className="font-bold text-slate-900 text-xs">
                2. Base Surface & Dark Tone
              </h4>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Replaces Slate</span>
          </div>

          <p className="text-slate-500 text-[11px] leading-relaxed">
            Replaces the default dark slate tones in the titlebar, sidebar navigation, and desktop frame:
          </p>

          {/* Interactive Surface Picker Controls */}
          <div className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
            <div className="relative group cursor-pointer">
              <input
                id="bezier-surface-color-picker"
                type="color"
                value={localSurfaceColor}
                onChange={(e) => handleSurfaceChange(e.target.value)}
                className="opacity-0 absolute inset-0 w-11 h-11 cursor-pointer z-10"
                title="Click to pick custom surface tone"
              />
              <div
                className="w-11 h-11 rounded-lg border-2 border-white shadow-sm flex items-center justify-center transition-transform group-hover:scale-105"
                style={{ backgroundColor: localSurfaceColor }}
              >
                <Layers className="w-4 h-4 text-white drop-shadow-sm opacity-80" />
              </div>
            </div>

            <div className="flex-1 space-y-1">
              <label htmlFor="bezier-surface-color-picker" className="text-[11px] font-semibold text-slate-700 block">
                Surface Hex Code:
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={surfaceHexInput}
                  onChange={(e) => setSurfaceHexInput(e.target.value)}
                  onBlur={handleSurfaceHexBlur}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSurfaceHexBlur();
                  }}
                  className="w-24 px-2 py-1 text-xs font-mono font-bold uppercase border border-slate-300 rounded bg-white text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-slate-500"
                  maxLength={7}
                />
                <span className="text-[10px] text-slate-400">Desktop Background</span>
              </div>
            </div>
          </div>

          {/* Quick Surface Presets */}
          <div>
            <span className="text-slate-600 font-medium text-[11px] block mb-1.5">
              Curated Surface Tones:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {POPULAR_SURFACES.map((surf) => {
                const isSelected = localSurfaceColor.toLowerCase() === surf.hex.toLowerCase();
                return (
                  <button
                    key={surf.hex}
                    type="button"
                    onClick={() => handleSurfaceChange(surf.hex)}
                    className={`flex items-center gap-2 p-1.5 rounded border text-left transition-all ${
                      isSelected
                        ? 'bg-slate-100 border-slate-800 ring-1 ring-slate-700'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className="w-4 h-4 rounded-sm border border-slate-600 shrink-0"
                      style={{ backgroundColor: surf.hex }}
                    />
                    <div className="overflow-hidden">
                      <span className="font-semibold text-slate-800 text-[10px] block truncate">
                        {surf.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Interactive UI Preview Window */}
      <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2.5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-slate-600" />
            <h4 className="font-bold text-slate-900 text-xs">
              Real-Time DevExpress Preview Mockup
            </h4>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Accent: {localAccentColor.toUpperCase()} • Surface: {localSurfaceColor.toUpperCase()}
          </span>
        </div>

        {/* Miniature Mockup Frame */}
        <div
          className="rounded-lg overflow-hidden border shadow-sm"
          style={{
            borderColor: surfaceShades.border,
            backgroundColor: surfaceShades.dark,
          }}
        >
          {/* Mini Header */}
          <div
            className="px-3 py-1.5 flex items-center justify-between text-white text-[10px]"
            style={{ backgroundColor: surfaceShades.header }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3.5 h-3.5 rounded flex items-center justify-center text-[9px] font-bold text-white shadow-2xs"
                style={{ backgroundColor: localAccentColor }}
              >
                X
              </div>
              <span className="font-semibold">Technology @ HR</span>
              <span
                className="text-[9px] px-1 py-0.2 rounded font-mono text-white font-medium"
                style={{ backgroundColor: localAccentColor }}
              >
                The Bezier
              </span>
            </div>
            <div className="flex items-center gap-1 opacity-70">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>SQL: Connected</span>
            </div>
          </div>

          {/* Mini Ribbon Header */}
          <div
            className="p-2 border-b flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: '#f8fafc',
              borderColor: '#e2e8f0',
            }}
          >
            <div className="flex items-center gap-1 text-[11px]">
              <span
                className="px-2 py-0.8 font-bold rounded-t border-t-2"
                style={{
                  backgroundColor: '#ffffff',
                  color: accentShades.textDark,
                  borderColor: localAccentColor,
                }}
              >
                Expense Vouchers
              </span>
              <span className="px-2 py-0.8 text-slate-500">Reports & Audit</span>
              <span className="px-2 py-0.8 text-slate-500">Settings</span>
            </div>

            {/* Mini Action Button */}
            <button
              type="button"
              className="px-2.5 py-1 text-white font-semibold rounded text-[10px] flex items-center gap-1 shadow-2xs"
              style={{ backgroundColor: localAccentColor }}
            >
              <Sparkles className="w-3 h-3" />
              <span>+ New Voucher</span>
            </button>
          </div>

          {/* Mini Data Table Row Preview */}
          <div className="p-2.5 bg-white space-y-1.5">
            <div className="text-[10px] text-slate-500 font-medium flex justify-between">
              <span>Ledger Sample Row:</span>
              <span className="font-mono">৳ 45,000.00</span>
            </div>
            <div
              className="p-2 rounded border flex items-center justify-between text-[11px]"
              style={{
                backgroundColor: accentShades.light,
                borderColor: accentShades.lightBorder,
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded text-white"
                  style={{ backgroundColor: localAccentColor }}
                >
                  EXP-2025-0104
                </span>
                <span className="font-semibold text-slate-800">Factory Electricity & Utilities</span>
              </div>
              <span
                className="font-bold text-[11px]"
                style={{ color: accentShades.textDark }}
              >
                Posted & Approved
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Curated DevExpress Bezier Palettes */}
      <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2.5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h4 className="font-bold text-slate-900 text-xs">
              Curated DevExpress Bezier Palettes (1-Click Apply)
            </h4>
          </div>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-[11px] text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restore Default</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {BEZIER_PRESETS.map((preset) => {
            const isMatch =
              localAccentColor.toLowerCase() === preset.accent.toLowerCase() &&
              localSurfaceColor.toLowerCase() === preset.surface.toLowerCase();

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.accent, preset.surface, preset.name)}
                className={`p-2 rounded-lg border text-left transition-all flex items-center gap-2.5 ${
                  isMatch
                    ? 'bg-amber-50/70 border-amber-500 ring-1 ring-amber-400 shadow-2xs'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                {/* Visual Duo-Tone Swatch */}
                <div className="w-7 h-7 rounded-md overflow-hidden border border-slate-300 shadow-2xs shrink-0 flex flex-col">
                  <div className="h-1/2 w-full" style={{ backgroundColor: preset.accent }} />
                  <div className="h-1/2 w-full" style={{ backgroundColor: preset.surface }} />
                </div>

                <div className="overflow-hidden flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px] truncate">
                      {preset.name}
                    </span>
                    {isMatch && <Check className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                  </div>
                  <span className="text-slate-500 text-[9px] block truncate">
                    {preset.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={() => {
            setLocalAccentColor(bezierAccentColor);
            setLocalSurfaceColor(bezierSurfaceColor);
            setLocalThemeSkin(themeSkin);
            setHexInput(bezierAccentColor);
            setSurfaceHexInput(bezierSurfaceColor);
            onShowFeedback?.('Theme changes discarded.');
          }}
          className="px-4 py-2 border border-slate-300 rounded text-slate-700 bg-white hover:bg-slate-50 font-medium text-xs transition-colors cursor-pointer"
        >
          Discard Changes
        </button>
        <button
          type="button"
          onClick={handleApplyChanges}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Apply Theme</span>
        </button>
      </div>
    </div>
  );
};
