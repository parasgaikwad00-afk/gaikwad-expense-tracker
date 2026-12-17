import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Droplet,
  Eye,
  ImageIcon,
  Layers,
  Moon,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Wallet,
  X,
  CreditCard,
  ShoppingBag,
  Coffee,
  Plane,
} from 'lucide-react';
import {
  BACKGROUND_PRESETS,
  THEMES_CATALOG,
  getThemeById,
  type ThemeDefinition,
} from '../data/themes';
import type { BackgroundStyle, CurrencyCode, GlassBlurIntensity, ThemeCustomization, ThemeId } from '../types/expense';
import { formatCurrency } from '../utils/currency';

interface ThemeStudioModalProps {
  open: boolean;
  onClose: () => void;
  currentThemeId: ThemeId;
  currentCustomization?: ThemeCustomization;
  onApplyTheme: (themeId: ThemeId, customization: ThemeCustomization) => void;
  currency: CurrencyCode;
  userName?: string;
  totalBalanceINR?: number;
}

export const ThemeStudioModal: React.FC<ThemeStudioModalProps> = ({
  open,
  onClose,
  currentThemeId,
  currentCustomization,
  onApplyTheme,
  currency,
  userName = 'Paras',
  totalBalanceINR = 74500,
}) => {
  const [selectedThemeId, setSelectedThemeId] = useState<ThemeId>(currentThemeId);
  const [selectedBgStyle, setSelectedBgStyle] = useState<BackgroundStyle>(
    currentCustomization?.backgroundStyle ?? 'default'
  );
  const [selectedBlur, setSelectedBlur] = useState<GlassBlurIntensity>(
    currentCustomization?.glassBlurIntensity ?? 'frosted'
  );
  const [highContrast, setHighContrast] = useState<boolean>(
    Boolean(currentCustomization?.highContrastCards)
  );

  const [activeSubTab, setActiveSubTab] = useState<'themes' | 'backgrounds' | 'glass'>('themes');

  if (!open) return null;

  const previewTheme = getThemeById(selectedThemeId);
  const activeBgPreset = BACKGROUND_PRESETS.find((b) => b.id === selectedBgStyle);

  const handleApply = () => {
    onApplyTheme(selectedThemeId, {
      themeId: selectedThemeId,
      backgroundStyle: selectedBgStyle,
      glassBlurIntensity: selectedBlur,
      highContrastCards: highContrast,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedThemeId('emerald-finance');
    setSelectedBgStyle('default');
    setSelectedBlur('frosted');
    setHighContrast(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Blurred Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity"
        aria-hidden="true"
      />

      {/* Main Studio Container */}
      <div className="relative z-10 flex flex-col max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-white/20 bg-slate-900 text-white shadow-2xl modal-panel-enter">
        {/* Studio Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C8F55A] to-[#10B981] text-[#063D32] shadow-md">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="theme-studio-title"
                className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl"
              >
                Theme Studio
              </h2>
              <p className="text-xs text-slate-400">
                Customize appearance, color palettes, and glassmorphism styling
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Theme Studio"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Studio Content Grid: Left Live Preview | Right Controls */}
        <div className="grid grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden flex-1">
          {/* Left Column: Live Interactive Device Mockup (Inspired by Revolut Image 1) */}
          <div className="flex flex-col items-center justify-center border-b border-white/10 bg-slate-950/80 p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
              <Eye className="h-3.5 w-3.5 text-[#C8F55A]" />
              <span>Live Phone Preview</span>
            </div>

            {/* Simulated Phone Shell */}
            <div className="relative w-full max-w-[300px] overflow-hidden rounded-[38px] border-[5px] border-slate-700/80 bg-slate-900 shadow-2xl ring-1 ring-white/10">
              {/* Dynamic Theme Canvas & Wallpaper Background */}
              <div
                className="relative flex flex-col p-4 text-white min-h-[500px]"
                style={{
                  background: previewTheme.canvasBg,
                  backgroundImage: previewTheme.canvasGradients,
                }}
              >
                {/* Background Texture Overlay */}
                {activeBgPreset?.imageUrl && (
                  <img
                    src={activeBgPreset.imageUrl}
                    alt=""
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-overlay"
                    style={{ opacity: previewTheme.ambientTextureOpacity }}
                  />
                )}

                {/* Phone Speaker Notch */}
                <div className="mx-auto mb-3 h-4 w-28 rounded-full bg-black/60 shadow-inner" />

                {/* Phone App Header */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs shadow-md"
                      style={{
                        backgroundColor: previewTheme.accentColor,
                        color: previewTheme.accentContrast,
                      }}
                    >
                      {userName.slice(0, 1)}
                    </div>
                    <div>
                      <p className="text-[10px] text-white/70">Main Balance</p>
                      <p className="font-display text-xs font-extrabold text-white">
                        {userName} Gaikwad
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 text-[9px] font-bold"
                    style={{
                      backgroundColor: `${previewTheme.accentColor}25`,
                      color: previewTheme.accentColor,
                    }}
                  >
                    {previewTheme.mode === 'dark' ? 'Dark' : 'Light'}
                  </span>
                </div>

                {/* Hero Balance Card */}
                <div
                  className="relative z-10 mt-3 overflow-hidden rounded-2xl p-4 shadow-lg"
                  style={{ background: previewTheme.heroBgGradient }}
                >
                  <p className="text-[10px] font-medium text-white/80">Available Spend Room</p>
                  <p className="mt-0.5 font-display text-xl font-black text-white tabular-nums">
                    {formatCurrency(totalBalanceINR, currency)}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <span
                      className="rounded-xl px-2.5 py-1 text-[10px] font-extrabold shadow-xs"
                      style={{
                        backgroundColor: previewTheme.accentColor,
                        color: previewTheme.accentContrast,
                      }}
                    >
                      + Add Entry
                    </span>
                    <span className="rounded-xl bg-white/15 px-2.5 py-1 text-[10px] font-bold text-white">
                      Analytics
                    </span>
                  </div>
                </div>

                {/* Sample Glass Transaction Cards */}
                <div className="relative z-10 mt-4 space-y-2 flex-1">
                  <p className="text-[10px] font-bold text-white/75 uppercase tracking-wider">
                    Recent Activity
                  </p>

                  <div
                    className="flex items-center justify-between rounded-xl p-2.5 shadow-xs transition-all"
                    style={{
                      backgroundColor: previewTheme.surfaceCardBg,
                      border: `1px solid ${previewTheme.surfaceBorder}`,
                      backdropFilter:
                        selectedBlur === 'ultra'
                          ? 'blur(20px)'
                          : selectedBlur === 'none'
                            ? 'none'
                            : 'blur(10px)',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400">
                        <Coffee className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-white">Blue Tokai Coffee</p>
                        <p className="text-[9px] text-white/60">Food & Dining · UPI</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-extrabold text-white">
                      -{formatCurrency(280, currency)}
                    </span>
                  </div>

                  <div
                    className="flex items-center justify-between rounded-xl p-2.5 shadow-xs transition-all"
                    style={{
                      backgroundColor: previewTheme.surfaceCardBg,
                      border: `1px solid ${previewTheme.surfaceBorder}`,
                      backdropFilter:
                        selectedBlur === 'ultra'
                          ? 'blur(20px)'
                          : selectedBlur === 'none'
                            ? 'none'
                            : 'blur(10px)',
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400">
                        <ShoppingBag className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-white">Amazon Electronics</p>
                        <p className="text-[9px] text-white/60">Shopping · Card</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-extrabold text-white">
                      -{formatCurrency(1450, currency)}
                    </span>
                  </div>
                </div>

                {/* Simulated Bottom Navigation Bar */}
                <div className="relative z-10 mt-auto flex items-center justify-around rounded-2xl bg-black/40 p-2 backdrop-blur-md">
                  <div
                    className="h-2 w-6 rounded-full"
                    style={{ backgroundColor: previewTheme.accentColor }}
                  />
                  <div className="h-2 w-2 rounded-full bg-white/30" />
                  <div className="h-2 w-2 rounded-full bg-white/30" />
                  <div className="h-2 w-2 rounded-full bg-white/30" />
                </div>
              </div>
            </div>

            <p className="mt-3 text-center text-xs font-semibold text-slate-400">
              {previewTheme.name} · {previewTheme.tagline}
            </p>
          </div>

          {/* Right Column: Customizer Tabs & Controls */}
          <div className="flex flex-col p-6 lg:col-span-7 overflow-y-auto">
            {/* Sub-Tabs: Prebuilt Themes | Background Art | Glass Controls */}
            <div className="flex rounded-2xl bg-slate-800/80 p-1 text-xs font-bold text-slate-300">
              <button
                type="button"
                onClick={() => setActiveSubTab('themes')}
                className={`flex-1 rounded-xl py-2 text-center transition-all ${
                  activeSubTab === 'themes'
                    ? 'bg-[#075B46] text-[#C8F55A] shadow-md'
                    : 'hover:text-white'
                }`}
              >
                1. Prebuilt Themes ({THEMES_CATALOG.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('backgrounds')}
                className={`flex-1 rounded-xl py-2 text-center transition-all ${
                  activeSubTab === 'backgrounds'
                    ? 'bg-[#075B46] text-[#C8F55A] shadow-md'
                    : 'hover:text-white'
                }`}
              >
                2. Background Art
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('glass')}
                className={`flex-1 rounded-xl py-2 text-center transition-all ${
                  activeSubTab === 'glass'
                    ? 'bg-[#075B46] text-[#C8F55A] shadow-md'
                    : 'hover:text-white'
                }`}
              >
                3. Glass &amp; Cards
              </button>
            </div>

            {/* TAB 1: 12 Prebuilt Themes Catalog */}
            {activeSubTab === 'themes' && (
              <div className="mt-5 space-y-3">
                <p className="text-xs text-slate-400">
                  Select a professionally balanced theme. Includes dark banking aesthetics, daylight
                  minimalism, and jewel-tone financial gradients.
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {THEMES_CATALOG.map((theme) => {
                    const isSelected = selectedThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setSelectedThemeId(theme.id)}
                        className={`flex min-h-[82px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'border-[#C8F55A] bg-white/15 ring-2 ring-[#C8F55A]/50 shadow-lg'
                            : 'border-white/10 bg-slate-800/60 hover:bg-slate-800 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {/* Color Swatch Dots */}
                            <div className="flex items-center -space-x-1">
                              {theme.previewColors.map((color, i) => (
                                <span
                                  key={i}
                                  className="h-3.5 w-3.5 rounded-full border border-black/40 shadow-xs"
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                            <span className="font-display text-sm font-extrabold text-white">
                              {theme.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                theme.mode === 'dark'
                                  ? 'bg-black/40 text-slate-300'
                                  : 'bg-white/20 text-emerald-300'
                              }`}
                            >
                              {theme.mode}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="h-4 w-4 text-[#C8F55A]" />
                            )}
                          </div>
                        </div>

                        <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">
                          {theme.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: Background Art Presets */}
            {activeSubTab === 'backgrounds' && (
              <div className="mt-5 space-y-3">
                <p className="text-xs text-slate-400">
                  Choose ambient geometric mesh textures or modern artistic photo overlays that shine
                  subtly behind the translucent fintech cards.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BACKGROUND_PRESETS.map((bg) => {
                    const isSelected = selectedBgStyle === bg.id;
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setSelectedBgStyle(bg.id)}
                        className={`flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'border-[#C8F55A] bg-white/15 ring-2 ring-[#C8F55A]/50 shadow-md'
                            : 'border-white/10 bg-slate-800/60 hover:bg-slate-800 hover:border-white/20'
                        }`}
                      >
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 shadow-inner overflow-hidden"
                          style={{
                            background: bg.previewThumbnail,
                            backgroundImage: bg.cssGradient,
                          }}
                        >
                          {bg.imageUrl ? (
                            <img
                              src={bg.imageUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-white/60" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold text-white truncate">
                              {bg.label}
                            </span>
                            {isSelected && <Check className="h-4 w-4 text-[#C8F55A]" />}
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {bg.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: Glassmorphism & Card Controls */}
            {activeSubTab === 'glass' && (
              <div className="mt-5 space-y-4">
                <p className="text-xs text-slate-400">
                  Control the intensity of background backdrop blurs and card edge definitions.
                </p>

                <div>
                  <span className="mb-2 block text-xs font-bold text-white">
                    Glass Backdrop Blur Intensity
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        { id: 'none', label: 'None (0px)', desc: 'Sharp solid' },
                        { id: 'subtle', label: 'Subtle (8px)', desc: 'Soft mist' },
                        { id: 'frosted', label: 'Frosted (14px)', desc: 'Standard glass' },
                        { id: 'ultra', label: 'Ultra (24px)', desc: 'Deep crystalline' },
                      ] as const
                    ).map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setSelectedBlur(lvl.id)}
                        className={`rounded-2xl border p-3 text-left transition-all ${
                          selectedBlur === lvl.id
                            ? 'border-[#C8F55A] bg-white/15 ring-2 ring-[#C8F55A]/40'
                            : 'border-white/10 bg-slate-800/60 hover:bg-slate-800'
                        }`}
                      >
                        <span className="block text-xs font-extrabold text-white">
                          {lvl.label}
                        </span>
                        <span className="block text-[10px] text-slate-400">{lvl.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-800/60 p-4">
                  <div>
                    <p className="text-sm font-bold text-white">High-Contrast Card Edges</p>
                    <p className="text-xs text-slate-400">
                      Add crisp glowing micro-borders to all dashboard cards for extra depth
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHighContrast(!highContrast)}
                    className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-all ${
                      highContrast
                        ? 'bg-[#C8F55A] text-[#063D32]'
                        : 'border border-white/20 bg-white/10 text-slate-300'
                    }`}
                  >
                    {highContrast ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Apply Bar */}
            <div className="mt-auto border-t border-white/10 pt-5 flex items-center justify-between gap-3">
              <div>
                <span className="block text-xs font-bold text-white">
                  Active Theme: {previewTheme.name}
                </span>
                <span className="block text-[11px] text-slate-400">
                  Settings persist automatically to your device.
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-2xl border border-white/15 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-[#075B46] px-6 py-2 text-xs font-extrabold text-[#C8F55A] shadow-lg transition-all hover:bg-[#063D32] active:scale-95"
                >
                  <Check className="h-4 w-4" />
                  <span>Apply Theme</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
