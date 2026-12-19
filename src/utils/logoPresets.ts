export interface LogoPreset {
  id: string;
  name: string;
  description: string;
  dataUrl: string;
}

const encodeSvg = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export const LOGO_PRESETS: LogoPreset[] = [
  {
    id: 'tech-hr-modern',
    name: 'Technology @ HR (Modern Hex)',
    description: 'Emerald and cyan tech gradient with circuit nodes',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0284c7" />
            <stop offset="100%" stop-color="#0f766e" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="24" fill="url(#grad1)" />
        <polygon points="60,22 94,42 94,78 60,98 26,78 26,42" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round" />
        <circle cx="60" cy="60" r="14" fill="#38bdf8" />
        <path d="M42,60 L50,60 M70,60 L78,60 M60,42 L60,50 M60,70 L60,78" stroke="#ffffff" stroke-width="4" stroke-linecap="round" />
        <text x="60" y="65" font-family="Arial, sans-serif" font-size="12" font-weight="bold" fill="#0f172a" text-anchor="middle">HR</text>
      </svg>
    `.trim()),
  },
  {
    id: 'enterprise-crest',
    name: 'Corporate Shield Crest',
    description: 'Classic navy and gold enterprise emblem',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f59e0b" />
            <stop offset="100%" stop-color="#d97706" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="24" fill="#0f172a" />
        <path d="M60,20 C82,20 95,28 95,54 C95,84 60,98 60,98 C60,98 25,84 25,54 C25,28 38,20 60,20 Z" fill="url(#gold)" />
        <path d="M60,26 C78,26 89,32 89,54 C89,79 60,91 60,91 C60,91 31,79 31,54 C31,32 42,26 60,26 Z" fill="#1e293b" />
        <text x="60" y="66" font-family="Arial, sans-serif" font-size="28" font-weight="900" fill="#fbbf24" text-anchor="middle">T</text>
      </svg>
    `.trim()),
  },
  {
    id: 'people-network',
    name: 'Connected HR Network',
    description: 'Vibrant indigo and blue human talent network',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4f46e5" />
            <stop offset="100%" stop-color="#2563eb" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="24" fill="url(#indigoGrad)" />
        <circle cx="60" cy="40" r="12" fill="#ffffff" />
        <path d="M40,78 C40,64 48,58 60,58 C72,58 80,64 80,78" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" />
        <circle cx="30" cy="56" r="8" fill="#93c5fd" />
        <circle cx="90" cy="56" r="8" fill="#93c5fd" />
        <path d="M30,56 L48,46 M90,56 L72,46" stroke="#93c5fd" stroke-width="3" stroke-linecap="round" />
      </svg>
    `.trim()),
  },
  {
    id: 'devexpress-amber',
    name: 'DevExpress Amber Monogram',
    description: 'Sleek enterprise orange and amber ERP icon',
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="amberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f97316" />
            <stop offset="100%" stop-color="#ea580c" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="24" fill="url(#amberGrad)" />
        <rect x="22" y="22" width="76" height="76" rx="14" fill="none" stroke="#ffffff" stroke-width="4" stroke-opacity="0.5" />
        <text x="60" y="74" font-family="Arial, sans-serif" font-size="44" font-weight="900" fill="#ffffff" text-anchor="middle">HR</text>
      </svg>
    `.trim()),
  },
];
