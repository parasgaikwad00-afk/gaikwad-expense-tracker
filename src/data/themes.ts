import type { BackgroundStyle, GlassBlurIntensity, ThemeCustomization, ThemeId } from '../types/expense';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  mode: 'dark' | 'light';
  accentColor: string; // Hex for primary buttons & highlights
  accentContrast: string; // High contrast text on accent
  secondaryColor: string; // Supplementary badge or glow color
  surfaceCardBg: string; // Background for cards
  surfaceBorder: string; // Border color for cards
  heroBgGradient: string; // Hero gradient style
  sidebarGradient: string; // Sidebar background
  canvasBg: string; // Outer canvas background
  canvasGradients: string; // Radial/ambient gradients
  previewColors: [string, string, string]; // Swatch dots for selectors
  description: string;
  ambientTextureOpacity: number;
}

export interface BackgroundPreset {
  id: BackgroundStyle;
  label: string;
  description: string;
  imageUrl?: string;
  cssGradient?: string;
  previewThumbnail: string;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'default',
    label: 'Mint Subtle Mesh',
    description: 'Original fine geometric financial wireframe pattern',
    imageUrl: '/src/assets/images/subtle_app_mesh_1797242325571.jpg',
    previewThumbnail: '#075B46',
  },
  {
    id: 'cyber-purple',
    label: 'Lumina Aurora',
    description: 'Vibrant neon purple and electric magenta ambient glow',
    imageUrl: '/assets/aistudio/FGtMbuX_taluY9jadrU-6wUIYIRMrhQGT4XK0UcuS0E_ska_CmVM0u_ZSBcuxmrY_NxQyjG07ftcwEJ8j712eV1iPMNM8kl0YL44kCnrJ5RaL4Zy-y-AKOl1JbAsdTpx3ZgFlCX_KJJHs3Bp6_ben9JHYUo7G_Cp1zQi0SxQzRQ_176ebedc.jpg',
    previewThumbnail: '#7C3AED',
  },
  {
    id: 'revolut-art',
    label: 'Revolut Abstract',
    description: 'Contemporary acrylic and glass refraction photo texture',
    imageUrl: '/assets/aistudio/-2gBRjX68C9dUnDJ4TyNRA75HljVdLOjhJumGV-dS65739TdtW1tGkmnv7_catMXf0kyyOBRddY9okCCb1Jjw4TuYzstVDoyDYOwLAw1qSUF1TCW8EZqNnhH5pDEMvHNlW7Rq70w9euqxgYGnLHhXXg1y2r0T69tRa9Z-WDu5kHqlhbWtB1jMzxbYRSotT3a_7578be07.jpg',
    previewThumbnail: '#1E3A8A',
  },
  {
    id: 'mesh-aurora',
    label: 'Cosmic Gradient',
    description: 'Smooth multilayered radial gradient with deep chromatic field',
    cssGradient: 'radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.25), transparent 50%), radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.2), transparent 50%)',
    previewThumbnail: '#EC4899',
  },
  {
    id: 'gradient-minimal',
    label: 'Clean Minimalist',
    description: 'No photo texture, ultra clean soft ambient gradient only',
    cssGradient: 'radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.08), transparent 75%)',
    previewThumbnail: '#334155',
  },
  {
    id: 'none',
    label: 'Pure Flat Solid',
    description: 'Clean solid background with no overlay patterns',
    previewThumbnail: '#0F172A',
  },
];

export const THEMES_CATALOG: ThemeDefinition[] = [
  {
    id: 'emerald-finance',
    name: 'Emerald Finance',
    tagline: 'Signature banking green with electric lime highlights',
    mode: 'dark',
    accentColor: '#C8F55A',
    accentContrast: '#063D32',
    secondaryColor: '#10B981',
    surfaceCardBg: 'rgba(11, 32, 26, 0.92)',
    surfaceBorder: 'rgba(28, 72, 58, 0.85)',
    heroBgGradient: 'linear-gradient(135deg, #075B46 0%, #064D3B 55%, #063D32 100%)',
    sidebarGradient: 'linear-gradient(180deg, #075B46 0%, #064A39 50%, #063D32 100%)',
    canvasBg: '#061813',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(7, 91, 70, 0.35), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(200, 245, 90, 0.08), transparent 60%)',
    previewColors: ['#075B46', '#C8F55A', '#061813'],
    description: 'The iconic Gaikwad green theme. Premium forest emerald with high-visibility neon lime badges.',
    ambientTextureOpacity: 0.12,
  },
  {
    id: 'midnight-navy',
    name: 'Midnight Navy',
    tagline: 'Executive dark banking aesthetic with deep sapphire blue',
    mode: 'dark',
    accentColor: '#60A5FA',
    accentContrast: '#0B132B',
    secondaryColor: '#3B82F6',
    surfaceCardBg: 'rgba(13, 23, 48, 0.92)',
    surfaceBorder: 'rgba(30, 58, 138, 0.55)',
    heroBgGradient: 'linear-gradient(135deg, #1E3A8A 0%, #172554 60%, #0B132B 100%)',
    sidebarGradient: 'linear-gradient(180deg, #142145 0%, #0F172A 100%)',
    canvasBg: '#080E21',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(30, 58, 138, 0.4), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(96, 165, 250, 0.12), transparent 60%)',
    previewColors: ['#1E3A8A', '#60A5FA', '#080E21'],
    description: 'Deep navy and midnight hues designed for institutional finance, wealth management, and nocturnal clarity.',
    ambientTextureOpacity: 0.14,
  },
  {
    id: 'pure-white',
    name: 'Pure White',
    tagline: 'Ultra-clean minimalist daylight theme with crisp slate borders',
    mode: 'light',
    accentColor: '#0F172A',
    accentContrast: '#FFFFFF',
    secondaryColor: '#2563EB',
    surfaceCardBg: 'rgba(255, 255, 255, 0.98)',
    surfaceBorder: 'rgba(226, 232, 240, 0.95)',
    heroBgGradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 70%, #334155 100%)',
    sidebarGradient: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)',
    canvasBg: '#F8FAFC',
    canvasGradients: 'radial-gradient(ellipse 90% 45% at 50% -10%, rgba(15, 23, 42, 0.05), transparent 70%), linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
    previewColors: ['#FFFFFF', '#E2E8F0', '#0F172A'],
    description: 'Clean monochrome perfection with stark charcoal headers, razor-sharp lines, and daylight readability.',
    ambientTextureOpacity: 0.06,
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    tagline: 'Bioluminescent deep cyan and electric marine gradients',
    mode: 'dark',
    accentColor: '#00F5D4',
    accentContrast: '#042A2B',
    secondaryColor: '#0284C7',
    surfaceCardBg: 'rgba(8, 26, 43, 0.92)',
    surfaceBorder: 'rgba(14, 116, 144, 0.55)',
    heroBgGradient: 'linear-gradient(135deg, #0284C7 0%, #0369A1 50%, #082F49 100%)',
    sidebarGradient: 'linear-gradient(180deg, #0C2E4E 0%, #06192C 100%)',
    canvasBg: '#041322',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(2, 132, 199, 0.35), transparent 70%), radial-gradient(ellipse 50% 35% at 85% 15%, rgba(0, 245, 212, 0.12), transparent 60%)',
    previewColors: ['#0284C7', '#00F5D4', '#041322'],
    description: 'Submerged deep oceanic tones with vivid turquoise currents and high-energy maritime balance indicators.',
    ambientTextureOpacity: 0.15,
  },
  {
    id: 'sunset-orange',
    name: 'Sunset Orange',
    tagline: 'Warm terracotta, twilight copper, and radiant golden amber',
    mode: 'dark',
    accentColor: '#F59E0B',
    accentContrast: '#451A03',
    secondaryColor: '#EA580C',
    surfaceCardBg: 'rgba(28, 16, 10, 0.92)',
    surfaceBorder: 'rgba(154, 52, 18, 0.55)',
    heroBgGradient: 'linear-gradient(135deg, #C2410C 0%, #9A3412 55%, #431407 100%)',
    sidebarGradient: 'linear-gradient(180deg, #2E150B 0%, #170A04 100%)',
    canvasBg: '#120804',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(234, 88, 12, 0.35), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(245, 158, 11, 0.14), transparent 60%)',
    previewColors: ['#EA580C', '#F59E0B', '#120804'],
    description: 'Invigorating warm palette with sunburst gold and volcanic ember tones for dynamic spend momentum.',
    ambientTextureOpacity: 0.14,
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon',
    tagline: 'High-contrast neon cyan, vivid magenta, and nocturnal obsidian',
    mode: 'dark',
    accentColor: '#F43F5E',
    accentContrast: '#4C0519',
    secondaryColor: '#06B6D4',
    surfaceCardBg: 'rgba(19, 13, 33, 0.92)',
    surfaceBorder: 'rgba(124, 58, 237, 0.55)',
    heroBgGradient: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #1E1035 100%)',
    sidebarGradient: 'linear-gradient(180deg, #22143B 0%, #100A1D 100%)',
    canvasBg: '#090611',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(124, 58, 237, 0.4), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(244, 63, 94, 0.16), transparent 60%)',
    previewColors: ['#7C3AED', '#F43F5E', '#06B6D4'],
    description: 'Electric neon futuristic interface inspired by Night City synthwave, cyber-interfaces, and glowing wireframes.',
    ambientTextureOpacity: 0.18,
  },
  {
    id: 'amethyst-purple',
    name: 'Amethyst Lumina',
    tagline: 'Lumina-inspired royal purple glass with soft lavender radiance',
    mode: 'dark',
    accentColor: '#C084FC',
    accentContrast: '#3B0764',
    secondaryColor: '#8B5CF6',
    surfaceCardBg: 'rgba(24, 14, 43, 0.92)',
    surfaceBorder: 'rgba(109, 40, 217, 0.55)',
    heroBgGradient: 'linear-gradient(135deg, #6B21A8 0%, #581C87 55%, #3B0764 100%)',
    sidebarGradient: 'linear-gradient(180deg, #2E164D 0%, #160A26 100%)',
    canvasBg: '#0F071D',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(107, 33, 168, 0.38), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(192, 132, 252, 0.14), transparent 60%)',
    previewColors: ['#6B21A8', '#C084FC', '#0F071D'],
    description: 'Harmonious violet crystal tones inspired by modern fintech dashboards with luminous frosted cards.',
    ambientTextureOpacity: 0.15,
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold Luxe',
    tagline: 'Warm cashmere cream, blush rose, and rich burgundy elegance',
    mode: 'light',
    accentColor: '#BE123C',
    accentContrast: '#FFFFFF',
    secondaryColor: '#FB7185',
    surfaceCardBg: 'rgba(255, 255, 255, 0.95)',
    surfaceBorder: 'rgba(254, 205, 211, 0.9)',
    heroBgGradient: 'linear-gradient(135deg, #9F1239 0%, #881337 60%, #4C0519 100%)',
    sidebarGradient: 'linear-gradient(180deg, #4C0519 0%, #2A040E 100%)',
    canvasBg: '#FFF1F2',
    canvasGradients: 'radial-gradient(ellipse 90% 45% at 50% -10%, rgba(225, 29, 72, 0.08), transparent 70%), linear-gradient(180deg, #FFF1F2 0%, #FFE4E6 100%)',
    previewColors: ['#FB7185', '#9F1239', '#FFF1F2'],
    description: 'High-luxury atelier aesthetic blending soft pink champagne, warm blush velvet, and burgundy depth.',
    ambientTextureOpacity: 0.08,
  },
  {
    id: 'slate-minimal',
    name: 'Slate Minimal',
    tagline: 'Industrial stealth graphite with silver titanium accents',
    mode: 'dark',
    accentColor: '#E2E8F0',
    accentContrast: '#0F172A',
    secondaryColor: '#94A3B8',
    surfaceCardBg: 'rgba(18, 24, 38, 0.94)',
    surfaceBorder: 'rgba(51, 65, 85, 0.7)',
    heroBgGradient: 'linear-gradient(135deg, #334155 0%, #1E293B 55%, #0F172A 100%)',
    sidebarGradient: 'linear-gradient(180deg, #1E293B 0%, #0F172A 100%)',
    canvasBg: '#090D16',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(51, 65, 85, 0.35), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(226, 232, 240, 0.06), transparent 60%)',
    previewColors: ['#334155', '#E2E8F0', '#090D16'],
    description: 'No-nonsense engineering theme. Zero distraction, titanium-grade contrast, and brutalist clarity.',
    ambientTextureOpacity: 0.1,
  },
  {
    id: 'forest-mint',
    name: 'Forest Mint',
    tagline: 'Organic eucalyptus daylight with calming botanical sage',
    mode: 'light',
    accentColor: '#166534',
    accentContrast: '#FFFFFF',
    secondaryColor: '#22C55E',
    surfaceCardBg: 'rgba(255, 255, 255, 0.96)',
    surfaceBorder: 'rgba(187, 247, 208, 0.9)',
    heroBgGradient: 'linear-gradient(135deg, #166534 0%, #14532D 60%, #052E16 100%)',
    sidebarGradient: 'linear-gradient(180deg, #14532D 0%, #052E16 100%)',
    canvasBg: '#F0FDF4',
    canvasGradients: 'radial-gradient(ellipse 90% 45% at 50% -10%, rgba(22, 101, 52, 0.09), transparent 70%), linear-gradient(180deg, #F0FDF4 0%, #DCFCE7 100%)',
    previewColors: ['#22C55E', '#166534', '#F0FDF4'],
    description: 'Refreshing organic botanical daylight palette designed to minimize visual stress and spending anxiety.',
    ambientTextureOpacity: 0.09,
  },
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    tagline: 'Royal ruby red with deep dark Cabernet shadows and gold badges',
    mode: 'dark',
    accentColor: '#F87171',
    accentContrast: '#450A0A',
    secondaryColor: '#EF4444',
    surfaceCardBg: 'rgba(28, 12, 14, 0.92)',
    surfaceBorder: 'rgba(153, 27, 27, 0.55)',
    heroBgGradient: 'linear-gradient(135deg, #991B1B 0%, #7F1D1D 55%, #450A0A 100%)',
    sidebarGradient: 'linear-gradient(180deg, #300C10 0%, #170507 100%)',
    canvasBg: '#0F0406',
    canvasGradients: 'radial-gradient(ellipse 85% 45% at 50% -10%, rgba(153, 27, 27, 0.35), transparent 70%), radial-gradient(ellipse 50% 35% at 88% 12%, rgba(248, 113, 113, 0.12), transparent 60%)',
    previewColors: ['#991B1B', '#F87171', '#0F0406'],
    description: 'Bold sovereign ruby and deep burgundy palette with gold accents, exuding assertiveness and command.',
    ambientTextureOpacity: 0.14,
  },
  {
    id: 'glass-lumina',
    name: 'Glassmorphism Lumina',
    tagline: 'Frosted crystalline panels with multi-layer ambient prism refraction',
    mode: 'dark',
    accentColor: '#38BDF8',
    accentContrast: '#082F49',
    secondaryColor: '#818CF8',
    surfaceCardBg: 'rgba(15, 23, 42, 0.65)',
    surfaceBorder: 'rgba(255, 255, 255, 0.18)',
    heroBgGradient: 'linear-gradient(135deg, rgba(79, 70, 229, 0.85) 0%, rgba(37, 99, 235, 0.8) 50%, rgba(15, 23, 42, 0.9) 100%)',
    sidebarGradient: 'linear-gradient(180deg, rgba(15, 23, 42, 0.85) 0%, rgba(2, 6, 23, 0.95) 100%)',
    canvasBg: '#050814',
    canvasGradients: 'radial-gradient(circle at 15% 15%, rgba(99, 102, 241, 0.4), transparent 50%), radial-gradient(circle at 85% 85%, rgba(14, 165, 233, 0.35), transparent 50%), radial-gradient(circle at 50% 50%, rgba(236, 72, 153, 0.2), transparent 60%)',
    previewColors: ['#6366F1', '#38BDF8', '#050814'],
    description: 'The pinnacle of glassmorphism: ultra-deep translucent blurs, prismatic reflections, and crystal border highlights.',
    ambientTextureOpacity: 0.22,
  },
];

export function getThemeById(id?: string): ThemeDefinition {
  const match = THEMES_CATALOG.find((t) => t.id === id);
  return match || THEMES_CATALOG[0];
}

export function applyThemeToDocument(
  themeId: ThemeId,
  customization?: ThemeCustomization
): void {
  const theme = getThemeById(themeId);
  const root = document.documentElement;

  // Set dark class for base Tailwind variant
  if (theme.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  // Remove existing theme classes and add active theme
  THEMES_CATALOG.forEach((t) => {
    root.classList.remove(`theme-${t.id}`);
  });
  root.classList.add(`theme-${theme.id}`);

  // Set dynamic CSS custom properties for instant styling
  root.style.setProperty('--color-theme-accent', theme.accentColor);
  root.style.setProperty('--color-theme-accent-contrast', theme.accentContrast);
  root.style.setProperty('--color-theme-secondary', theme.secondaryColor);
  root.style.setProperty('--theme-hero-gradient', theme.heroBgGradient);
  root.style.setProperty('--theme-sidebar-gradient', theme.sidebarGradient);
  root.style.setProperty('--theme-canvas-bg', theme.canvasBg);
  root.style.setProperty('--theme-canvas-gradients', theme.canvasGradients);
  root.style.setProperty('--theme-card-bg', theme.surfaceCardBg);
  root.style.setProperty('--theme-card-border', theme.surfaceBorder);

  // Set glass blur intensity
  const blurVal =
    customization?.glassBlurIntensity === 'none'
      ? '0px'
      : customization?.glassBlurIntensity === 'subtle'
        ? '8px'
        : customization?.glassBlurIntensity === 'ultra'
          ? '24px'
          : '14px';
  root.style.setProperty('--theme-glass-blur', blurVal);
}
