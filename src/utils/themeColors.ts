import type React from 'react';

// Utility for calculating shades, contrast, and CSS variables for DevExpress Bezier theme

export interface BezierPalettePreset {
  id: string;
  name: string;
  description: string;
  accent: string;
  surface: string;
}

export const BEZIER_PRESETS: BezierPalettePreset[] = [
  {
    id: 'devexpress-amber',
    name: 'The Bezier Amber',
    description: 'Signature DevExpress warm amber gold with warm charcoal surface',
    accent: '#d97706',
    surface: '#1c1917',
  },
  {
    id: 'royal-indigo',
    name: 'Royal Indigo',
    description: 'Sophisticated deep indigo with midnight navy backdrop',
    accent: '#4f46e5',
    surface: '#0f172a',
  },
  {
    id: 'ruby-crimson',
    name: 'Ruby Crimson',
    description: 'High-contrast executive crimson with carbon black surface',
    accent: '#dc2626',
    surface: '#171717',
  },
  {
    id: 'emerald-forest',
    name: 'Emerald Forest',
    description: 'Balanced financial green with deep evergreen tone',
    accent: '#059669',
    surface: '#062016',
  },
  {
    id: 'amethyst-violet',
    name: 'Amethyst Violet',
    description: 'Modern luxury purple with dark velvet tones',
    accent: '#7c3aed',
    surface: '#140e24',
  },
  {
    id: 'cyan-matrix',
    name: 'Cyber Cyan',
    description: 'Vibrant technical cyan with deep oceanic navy',
    accent: '#0284c7',
    surface: '#082032',
  },
  {
    id: 'tangerine-warm',
    name: 'Sunset Tangerine',
    description: 'Vibrant fiery orange with espresso black frame',
    accent: '#ea580c',
    surface: '#1c1917',
  },
  {
    id: 'rose-magenta',
    name: 'Rosewood Magenta',
    description: 'Elegant berry rose with dark wine surface',
    accent: '#e11d48',
    surface: '#180c14',
  },
  {
    id: 'classic-cobalt',
    name: 'Classic Cobalt',
    description: 'Original DevExpress corporate blue with slate frame',
    accent: '#2563eb',
    surface: '#0f172a',
  },
];

// Parse hex string (#RGB or #RRGGBB) to [r, g, b]
export function hexToRgb(hex: string): [number, number, number] {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (clean.length !== 6) {
    return [37, 99, 235]; // fallback blue
  }
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return [r, g, b];
}

// Convert RGB to Hex
export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Convert RGB to HSL
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

// Convert HSL to Hex
export function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

// Compute theme shades for custom accent color
export function computeAccentShades(accentHex: string) {
  const [r, g, b] = hexToRgb(accentHex);
  const [h, s, l] = rgbToHsl(r, g, b);

  // Hover: 8% darker
  const hoverHex = hslToHex(h, s, Math.max(15, l - 10));

  // Active / Pressed: 15% darker
  const activeHex = hslToHex(h, s, Math.max(10, l - 16));

  // Very light tint (for table row active, cards, badges)
  const lightHex = hslToHex(h, Math.min(s, 70), 96);

  // Light border tint
  const lightBorderHex = hslToHex(h, Math.min(s, 60), 86);

  // High contrast text on light bg (e.g. #92400e)
  const textDarkHex = hslToHex(h, Math.min(s + 15, 100), Math.min(30, Math.max(18, l - 25)));

  return {
    accent: accentHex,
    hover: hoverHex,
    active: activeHex,
    light: lightHex,
    lightBorder: lightBorderHex,
    textDark: textDarkHex,
    rgba: (alpha: number) => `rgba(${r}, ${g}, ${b}, ${alpha})`,
  };
}

// Compute surface shades for custom slate replacement
export function computeSurfaceShades(surfaceHex: string) {
  const [r, g, b] = hexToRgb(surfaceHex);
  const [h, s, l] = rgbToHsl(r, g, b);

  // Darkest background (replacing bg-slate-900)
  const dark = hslToHex(h, s, Math.max(4, l));

  // Header / Titlebar / Sidebar (replacing bg-slate-850) - slightly lighter than dark
  const header = hslToHex(h, s, Math.min(22, l + 4));

  // Cards / inner controls (replacing bg-slate-800)
  const card = hslToHex(h, s, Math.min(28, l + 8));

  // Borders (replacing border-slate-700)
  const border = hslToHex(h, Math.max(5, s - 5), Math.min(35, l + 14));

  // Light surfaces (replacing ribbon bg-slate-100 and slate-200)
  const lightSurface = hslToHex(h, Math.min(10, s), 97);
  const lightSurfaceBorder = hslToHex(h, Math.min(15, s), 88);

  return {
    dark,
    header,
    card,
    border,
    lightSurface,
    lightSurfaceBorder,
  };
}

// Generate CSS style dictionary for React root
export function generateBezierStyleMap(accentHex: string, surfaceHex: string): React.CSSProperties {
  const accent = computeAccentShades(accentHex);
  const surface = computeSurfaceShades(surfaceHex);

  return {
    '--bezier-accent': accent.accent,
    '--bezier-accent-hover': accent.hover,
    '--bezier-accent-active': accent.active,
    '--bezier-accent-light': accent.light,
    '--bezier-accent-light-border': accent.lightBorder,
    '--bezier-accent-text': accent.textDark,
    '--bezier-accent-glow': accent.rgba(0.25),
    '--bezier-surface-dark': surface.dark,
    '--bezier-surface-header': surface.header,
    '--bezier-surface-card': surface.card,
    '--bezier-surface-border': surface.border,
    '--bezier-surface-light': surface.lightSurface,
    '--bezier-surface-light-border': surface.lightSurfaceBorder,
  } as React.CSSProperties;
}
