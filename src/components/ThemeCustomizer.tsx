'use client';

import { ThemeConfig } from '@/lib/types';
import { Sparkles, Palette, Type, Sliders, Check } from 'lucide-react';

interface ThemeCustomizerProps {
  theme: ThemeConfig;
  onUpdate: (theme: ThemeConfig) => void;
}

// Preset themes config definitions
export const PRESETS: { name: string; id: string; config: ThemeConfig }[] = [
  // ── LIGHT / CLEAN ────────────────────────────────────
  {
    name: 'Putih Bersih',
    id: 'clean_white',
    config: {
      background_type: 'color',
      background_value: '#ffffff',
      font_family: 'Inter',
      button_bg: '#f4f4f5',
      button_text: '#18181b',
      button_style: 'rounded-xl',
      button_border: 'border border-zinc-200 shadow-sm',
      text_color: '#18181b',
      accent_color: '#4f46e5',
    },
  },
  {
    name: 'Biru Gradien',
    id: 'sky_gradient',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
      font_family: 'Outfit',
      button_bg: '#ffffff',
      button_text: '#0369a1',
      button_style: 'rounded-full',
      button_border: 'shadow-sm border border-sky-100',
      text_color: '#0c4a6e',
      accent_color: '#0284c7',
    },
  },
  {
    name: 'Mimpi Pastel',
    id: 'pastel',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #fbcfe8 0%, #fdba74 100%)',
      font_family: 'Poppins',
      button_bg: '#ffffff',
      button_text: '#1c1917',
      button_style: 'rounded-full',
      button_border: 'shadow-sm border border-transparent',
      text_color: '#1c1917',
      accent_color: '#db2777',
    },
  },
  {
    name: 'Gaya Klasik',
    id: 'classy_serif',
    config: {
      background_type: 'color',
      background_value: '#f5f5f4',
      font_family: 'Playfair Display',
      button_bg: '#1c1917',
      button_text: '#f5f5f4',
      button_style: 'rounded-none',
      button_border: 'border border-stone-900',
      text_color: '#1c1917',
      accent_color: '#78716c',
    },
  },
  // ── DARK THEMES ──────────────────────────────────────
  {
    name: 'Malam Gelap',
    id: 'midnight_dark',
    config: {
      background_type: 'color',
      background_value: '#09090b',
      font_family: 'Inter',
      button_bg: '#18181b',
      button_text: '#fafafa',
      button_style: 'rounded-xl',
      button_border: 'border border-zinc-800 shadow-sm',
      text_color: '#fafafa',
      accent_color: '#6366f1',
    },
  },
  {
    name: 'Biru Malam',
    id: 'dark_navy',
    config: {
      background_type: 'color',
      background_value: '#0f172a',
      font_family: 'Outfit',
      button_bg: '#1e293b',
      button_text: '#e2e8f0',
      button_style: 'rounded-xl',
      button_border: 'border border-slate-700 shadow-sm',
      text_color: '#f1f5f9',
      accent_color: '#38bdf8',
    },
  },
  {
    name: 'Galaxy Ungu',
    id: 'galaxy_purple',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      font_family: 'Poppins',
      button_bg: '#ffffff15',
      button_text: '#e879f9',
      button_style: 'rounded-xl',
      button_border: 'border border-purple-500/30 shadow-lg backdrop-blur-sm',
      text_color: '#f0abfc',
      accent_color: '#a855f7',
    },
  },
  {
    name: 'Hutan Gelap',
    id: 'dark_forest',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #0a1628 0%, #0d2137 50%, #0a1628 100%)',
      font_family: 'Plus Jakarta Sans',
      button_bg: '#0f2d1a',
      button_text: '#86efac',
      button_style: 'rounded-xl',
      button_border: 'border border-green-800/50 shadow-sm',
      text_color: '#bbf7d0',
      accent_color: '#22c55e',
    },
  },
  {
    name: 'Arang Premium',
    id: 'charcoal_premium',
    config: {
      background_type: 'color',
      background_value: '#1a1a2e',
      font_family: 'Montserrat',
      button_bg: '#16213e',
      button_text: '#e2e8f0',
      button_style: 'rounded-md',
      button_border: 'border border-indigo-900/60 shadow-md',
      text_color: '#cbd5e1',
      accent_color: '#818cf8',
    },
  },
  {
    name: 'Obsidian',
    id: 'obsidian',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(160deg, #0f0f0f 0%, #1a1a1a 100%)',
      font_family: 'Inter',
      button_bg: '#262626',
      button_text: '#d4d4d4',
      button_style: 'rounded-xl',
      button_border: 'border border-neutral-700 shadow-md',
      text_color: '#e5e5e5',
      accent_color: '#a3a3a3',
    },
  },
  // ── NEON / VIBRANT ────────────────────────────────────
  {
    name: 'Neon Hijau',
    id: 'neon_green',
    config: {
      background_type: 'color',
      background_value: '#030712',
      font_family: 'JetBrains Mono',
      button_bg: '#052e16',
      button_text: '#4ade80',
      button_style: 'rounded-md',
      button_border: 'border border-green-500/40 shadow-[0_0_10px_rgba(74,222,128,0.2)]',
      text_color: '#4ade80',
      accent_color: '#22c55e',
    },
  },
  {
    name: 'Neon Pink',
    id: 'neon_pink',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #0d0d0d 0%, #1a0010 100%)',
      font_family: 'Outfit',
      button_bg: '#2d0026',
      button_text: '#f472b6',
      button_style: 'rounded-xl',
      button_border: 'border border-pink-500/40 shadow-[0_0_12px_rgba(244,114,182,0.2)]',
      text_color: '#f9a8d4',
      accent_color: '#ec4899',
    },
  },
  {
    name: 'Neon Biru',
    id: 'neon_cyan',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #050d18 0%, #0c1f35 100%)',
      font_family: 'JetBrains Mono',
      button_bg: '#0c2a3f',
      button_text: '#22d3ee',
      button_style: 'rounded-none',
      button_border: 'border border-cyan-500/40 shadow-[0_0_10px_rgba(34,211,238,0.15)]',
      text_color: '#67e8f9',
      accent_color: '#06b6d4',
    },
  },
  {
    name: 'Neon Orange',
    id: 'neon_orange',
    config: {
      background_type: 'color',
      background_value: '#0c0800',
      font_family: 'Montserrat',
      button_bg: '#1c0f00',
      button_text: '#fb923c',
      button_style: 'rounded-xl',
      button_border: 'border border-orange-500/40 shadow-[0_0_10px_rgba(251,146,60,0.2)]',
      text_color: '#fdba74',
      accent_color: '#f97316',
    },
  },
  // ── GRADIENT VIVID ────────────────────────────────────
  {
    name: 'Samudra Dalam',
    id: 'deep_ocean',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #1e3a5f 0%, #0f2544 50%, #0a1628 100%)',
      font_family: 'Outfit',
      button_bg: '#1d4ed8',
      button_text: '#ffffff',
      button_style: 'rounded-xl',
      button_border: 'border border-blue-400/30 shadow-md',
      text_color: '#bfdbfe',
      accent_color: '#60a5fa',
    },
  },
  {
    name: 'Api Magenta',
    id: 'magenta_fire',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #7c1154 0%, #a21c61 50%, #4a0050 100%)',
      font_family: 'Montserrat',
      button_bg: '#ffffff',
      button_text: '#7c1154',
      button_style: 'rounded-full',
      button_border: 'border border-pink-100 shadow-md',
      text_color: '#fce7f3',
      accent_color: '#f472b6',
    },
  },
  {
    name: 'Sunset Tropis',
    id: 'tropical_sunset',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #f97316 0%, #ef4444 50%, #ec4899 100%)',
      font_family: 'Poppins',
      button_bg: '#ffffff',
      button_text: '#9a3412',
      button_style: 'rounded-full',
      button_border: 'border border-orange-100 shadow-md',
      text_color: '#fff7ed',
      accent_color: '#fb923c',
    },
  },
  {
    name: 'Aurora Borealis',
    id: 'aurora',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #064e3b 0%, #065f46 30%, #0e7490 70%, #1e3a5f 100%)',
      font_family: 'Quicksand',
      button_bg: '#ffffff20',
      button_text: '#a7f3d0',
      button_style: 'rounded-xl',
      button_border: 'border border-emerald-400/30 shadow-lg',
      text_color: '#d1fae5',
      accent_color: '#34d399',
    },
  },
  {
    name: 'Indigo Gelap',
    id: 'dark_indigo',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%)',
      font_family: 'Inter',
      button_bg: '#4338ca',
      button_text: '#e0e7ff',
      button_style: 'rounded-xl',
      button_border: 'border border-indigo-400/30 shadow-md',
      text_color: '#c7d2fe',
      accent_color: '#818cf8',
    },
  },
  {
    name: 'Langit Senja',
    id: 'dusk_sky',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 40%, #db2777 100%)',
      font_family: 'Outfit',
      button_bg: '#ffffff',
      button_text: '#4c1d95',
      button_style: 'rounded-full',
      button_border: 'border border-purple-100 shadow-md',
      text_color: '#ede9fe',
      accent_color: '#c084fc',
    },
  },
  // ── RETRO / UNIQUE ────────────────────────────────────
  {
    name: 'Retro Kuning',
    id: 'retro_yellow',
    config: {
      background_type: 'color',
      background_value: '#fef9c3',
      font_family: 'Caveat',
      button_bg: '#1c1917',
      button_text: '#fef9c3',
      button_style: 'rounded-none',
      button_border: 'border-2 border-yellow-900 shadow-[4px_4px_0px_#1c1917]',
      text_color: '#1c1917',
      accent_color: '#ca8a04',
    },
  },
  {
    name: 'Vintage Sepia',
    id: 'vintage_sepia',
    config: {
      background_type: 'color',
      background_value: '#f5f0e8',
      font_family: 'Lora',
      button_bg: '#d4a574',
      button_text: '#2c1a0e',
      button_style: 'rounded-md',
      button_border: 'border border-amber-800/30 shadow-sm',
      text_color: '#3d2b1f',
      accent_color: '#92400e',
    },
  },
  {
    name: 'Minimal Abu',
    id: 'minimal_gray',
    config: {
      background_type: 'color',
      background_value: '#f8fafc',
      font_family: 'Inter',
      button_bg: '#1e293b',
      button_text: '#f8fafc',
      button_style: 'rounded-xl',
      button_border: 'border border-slate-200 shadow-sm',
      text_color: '#1e293b',
      accent_color: '#64748b',
    },
  },
  {
    name: 'Hitam Putih',
    id: 'black_white',
    config: {
      background_type: 'color',
      background_value: '#000000',
      font_family: 'Montserrat',
      button_bg: '#ffffff',
      button_text: '#000000',
      button_style: 'rounded-none',
      button_border: 'border border-white/20',
      text_color: '#ffffff',
      accent_color: '#ffffff',
    },
  },
  {
    name: 'Retro Mint',
    id: 'retro_mint',
    config: {
      background_type: 'color',
      background_value: '#ecfdf5',
      font_family: 'Caveat',
      button_bg: '#065f46',
      button_text: '#ecfdf5',
      button_style: 'rounded-none',
      button_border: 'border-2 border-green-900 shadow-[4px_4px_0px_#065f46]',
      text_color: '#064e3b',
      accent_color: '#10b981',
    },
  },
  {
    name: 'Glassmorphism',
    id: 'glass',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      font_family: 'Plus Jakarta Sans',
      button_bg: '#ffffff25',
      button_text: '#ffffff',
      button_style: 'rounded-xl',
      button_border: 'border border-white/30 shadow-lg backdrop-blur-md',
      text_color: '#ffffff',
      accent_color: '#e879f9',
    },
  },
  {
    name: 'Merah Marun',
    id: 'crimson',
    config: {
      background_type: 'gradient',
      background_value: 'linear-gradient(135deg, #1a0000 0%, #3b0000 100%)',
      font_family: 'Montserrat',
      button_bg: '#7f1d1d',
      button_text: '#fef2f2',
      button_style: 'rounded-xl',
      button_border: 'border border-red-800/50 shadow-md',
      text_color: '#fecaca',
      accent_color: '#f87171',
    },
  },
];

const FONTS = [
  'Inter',
  'Poppins',
  'Outfit',
  'JetBrains Mono',
  'Plus Jakarta Sans',
  'Montserrat',
  'Playfair Display',
  'Caveat',
  'Quicksand',
  'Lora'
];
const BUTTON_STYLES = [
  { name: 'Tajam (Persegi Panjang)', value: 'rounded-none' },
  { name: 'Bulat (Sudut Lembut)', value: 'rounded-md' },
  { name: 'Sangat Bulat', value: 'rounded-xl' },
  { name: 'Pil (Bentuk Pil)', value: 'rounded-full' },
];

export default function ThemeCustomizer({ theme, onUpdate }: ThemeCustomizerProps) {
  const updateField = (key: keyof ThemeConfig, value: any) => {
    onUpdate({
      ...theme,
      [key]: value,
    });
  };

  const currentPresetId = PRESETS.find(
    (p) =>
      p.config.background_type === theme.background_type &&
      p.config.background_value === theme.background_value &&
      p.config.button_style === theme.button_style &&
      p.config.font_family === theme.font_family
  )?.id;

  return (
    <div className="space-y-8">
      {/* 1. Theme Presets */}
      <div>
        <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-800 mb-4">
          <Palette className="h-4 w-4 text-zinc-700" />
          <span>Preset Tema Halaman</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PRESETS.map((preset) => {
            const isSelected = currentPresetId === preset.id;
            let previewBg = {};
            if (preset.config.background_type === 'color') {
              previewBg = { backgroundColor: preset.config.background_value };
            } else if (preset.config.background_type === 'gradient') {
              previewBg = { backgroundImage: preset.config.background_value };
            }
            return (
              <button
                key={preset.id}
                onClick={() => onUpdate(preset.config)}
                className={`relative flex flex-col items-center justify-between p-3 rounded-xl border text-left bg-white hover:bg-zinc-50 transition-all shadow-sm ${
                  isSelected ? 'border-zinc-900 ring-2 ring-zinc-900/10' : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div style={previewBg} className="w-full h-12 rounded-lg mb-2 shadow-inner border border-zinc-200/50" />
                <span className="text-xs font-semibold text-zinc-700 truncate w-full text-center">
                  {preset.name}
                </span>
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-zinc-900 text-white rounded-full p-0.5 shadow-sm">
                    <Check className="h-3 w-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Custom Fine Tuning */}
      <div className="border-t border-zinc-200 pt-6 space-y-6">
        <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-800">
          <Sliders className="h-4 w-4 text-zinc-700" />
          <span>Kustomisasi Khusus Tema</span>
        </h3>

        {/* Font Family Selector */}
        <div className="space-y-2">
          <label className="text-xs text-zinc-600 font-semibold block">Jenis Huruf (Font)</label>
          <div className="grid grid-cols-2 gap-2">
            {FONTS.map((font) => (
              <button
                key={font}
                onClick={() => updateField('font_family', font)}
                className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center transition-all ${
                  theme.font_family === font
                    ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm'
                    : 'border-zinc-200 hover:border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {font}
              </button>
            ))}
          </div>
        </div>

        {/* Background Tweaks */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-600 font-semibold block">Tipe Latar Belakang</label>
            <div className="grid grid-cols-3 gap-2">
              {(['color', 'gradient', 'image'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    let newValue = theme.background_value;
                    if (type === 'color' && !theme.background_value.startsWith('#')) {
                      newValue = '#ffffff';
                    } else if (type === 'gradient' && !theme.background_value.includes('gradient')) {
                      newValue = 'linear-gradient(135deg, #fbcfe8 0%, #fdba74 100%)';
                    } else if (type === 'image' && !theme.background_value.startsWith('http')) {
                      newValue = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800';
                    }
                    onUpdate({
                      ...theme,
                      background_type: type,
                      background_value: newValue,
                    });
                  }}
                  className={`py-1.5 px-2 border text-xs font-semibold rounded-lg text-center capitalize transition-all ${
                    theme.background_type === type
                      ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm'
                      : 'border-zinc-200 hover:border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {type === 'color' ? 'Warna' : type === 'gradient' ? 'Gradien' : 'Gambar'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-600 font-semibold block">
              {theme.background_type === 'color' && 'Nilai Warna Latar Belakang (Hex)'}
              {theme.background_type === 'gradient' && 'CSS Gradien Latar Belakang'}
              {theme.background_type === 'image' && 'URL Gambar Latar Belakang'}
            </label>
            <input
              type="text"
              value={theme.background_value}
              onChange={(e) => updateField('background_value', e.target.value)}
              placeholder={
                theme.background_type === 'color'
                  ? '#ffffff'
                  : theme.background_type === 'gradient'
                  ? 'linear-gradient(...)'
                  : 'https://...'
              }
              className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none shadow-sm"
            />
          </div>
        </div>

        {/* Buttons Shapes */}
        <div className="space-y-2">
          <label className="text-xs text-zinc-600 font-semibold block">Bentuk Tombol</label>
          <div className="grid grid-cols-2 gap-2">
            {BUTTON_STYLES.map((style) => (
              <button
                key={style.value}
                onClick={() => updateField('button_style', style.value)}
                className={`py-2 px-3 border text-xs font-semibold rounded-lg text-center transition-all ${
                  theme.button_style === style.value
                    ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm'
                    : 'border-zinc-200 hover:border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {style.name}
              </button>
            ))}
          </div>
        </div>

        {/* Palette Color inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-600 font-semibold block">Warna Latar Tombol</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.button_bg && theme.button_bg.startsWith('#') ? theme.button_bg.slice(0, 7) : '#ffffff'}
                onChange={(e) => updateField('button_bg', e.target.value)}
                className="w-8 h-8 shrink-0 rounded border border-zinc-200 cursor-pointer bg-white"
              />
              <input
                type="text"
                value={theme.button_bg}
                onChange={(e) => updateField('button_bg', e.target.value)}
                className="flex-1 min-w-0 bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-600 font-semibold block">Warna Teks Tombol</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.button_text && theme.button_text.startsWith('#') ? theme.button_text.slice(0, 7) : '#000000'}
                onChange={(e) => updateField('button_text', e.target.value)}
                className="w-8 h-8 shrink-0 rounded border border-zinc-200 cursor-pointer bg-white"
              />
              <input
                type="text"
                value={theme.button_text}
                onChange={(e) => updateField('button_text', e.target.value)}
                className="flex-1 min-w-0 bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-600 font-semibold block">Warna Teks Global</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.text_color && theme.text_color.startsWith('#') ? theme.text_color.slice(0, 7) : '#ffffff'}
                onChange={(e) => updateField('text_color', e.target.value)}
                className="w-8 h-8 shrink-0 rounded border border-zinc-200 cursor-pointer bg-white"
              />
              <input
                type="text"
                value={theme.text_color}
                onChange={(e) => updateField('text_color', e.target.value)}
                className="flex-1 min-w-0 bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-zinc-600 font-semibold block">Warna Aksen</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.accent_color && theme.accent_color.startsWith('#') ? theme.accent_color.slice(0, 7) : '#6366f1'}
                onChange={(e) => updateField('accent_color', e.target.value)}
                className="w-8 h-8 shrink-0 rounded border border-zinc-200 cursor-pointer bg-white"
              />
              <input
                type="text"
                value={theme.accent_color}
                onChange={(e) => updateField('accent_color', e.target.value)}
                className="flex-1 min-w-0 bg-white border border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-900 focus:ring-1 focus:ring-zinc-400 focus:outline-none shadow-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
