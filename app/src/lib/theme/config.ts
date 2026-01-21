/**
 * BiblesVoice Theme Configuration
 * 32 Leather Themes (16 colors × 2 cross styles: rusty/shiny)
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

export type CrossStyle = 'rusty' | 'shiny';

export interface Theme {
  id: string;
  name: string;
  baseColor: string;
  crossStyle: CrossStyle;
  cover: string;        // Book cover image
  background: string;   // Leather background image
  colors: {
    primary: string;    // Primary background color
    secondary: string;  // Secondary background
    accent: string;     // Gold accent color
    text: string;       // Main text color
    textMuted: string;  // Muted text
    surface: string;    // Card/surface background
    surfaceAlt: string; // Alternative surface
    border: string;     // Border color
  };
}

// Base color palettes
const COLOR_PALETTES = {
  black: {
    primary: '#14141A',
    secondary: '#23232A',
    accent: '#C0A860',
    text: '#E8E8E8',
    textMuted: '#888888',
    surface: 'rgba(20, 20, 25, 0.95)',
    surfaceAlt: 'rgba(35, 35, 40, 0.95)',
    border: 'rgba(192, 168, 96, 0.3)',
  },
  brown: {
    primary: '#2A2018',
    secondary: '#3A3028',
    accent: '#C0A860',
    text: '#F5EBD7',
    textMuted: '#A89880',
    surface: 'rgba(42, 32, 24, 0.95)',
    surfaceAlt: 'rgba(58, 48, 38, 0.95)',
    border: 'rgba(192, 168, 96, 0.3)',
  },
  burgundy: {
    primary: '#2D141E',
    secondary: '#41232D',
    accent: '#D4AF37',
    text: '#F5EBD7',
    textMuted: '#B89898',
    surface: 'rgba(45, 20, 30, 0.95)',
    surfaceAlt: 'rgba(65, 35, 45, 0.95)',
    border: 'rgba(212, 175, 55, 0.3)',
  },
  caramel: {
    primary: '#37281C',
    secondary: '#4B3A2A',
    accent: '#D4A84B',
    text: '#F5EBD7',
    textMuted: '#B89B7A',
    surface: 'rgba(55, 40, 28, 0.95)',
    surfaceAlt: 'rgba(75, 58, 42, 0.95)',
    border: 'rgba(212, 168, 75, 0.3)',
  },
  charcoal: {
    primary: '#232326',
    secondary: '#323237',
    accent: '#C0A860',
    text: '#E0E0E0',
    textMuted: '#909090',
    surface: 'rgba(35, 35, 38, 0.95)',
    surfaceAlt: 'rgba(50, 50, 55, 0.95)',
    border: 'rgba(192, 168, 96, 0.3)',
  },
  chocolate: {
    primary: '#231610',
    secondary: '#32231C',
    accent: '#C9A227',
    text: '#E8D5C4',
    textMuted: '#8B7355',
    surface: 'rgba(35, 22, 16, 0.95)',
    surfaceAlt: 'rgba(50, 35, 28, 0.95)',
    border: 'rgba(201, 162, 39, 0.3)',
  },
  cream: {
    primary: '#F5EBDC',
    secondary: '#EBE1CD',
    accent: '#8B7355',
    text: '#3D2914',
    textMuted: '#6B5A48',
    surface: 'rgba(245, 235, 220, 0.95)',
    surfaceAlt: 'rgba(235, 225, 205, 0.95)',
    border: 'rgba(139, 115, 85, 0.3)',
  },
  crimson: {
    primary: '#321414',
    secondary: '#462323',
    accent: '#D4AF37',
    text: '#F5E8E8',
    textMuted: '#B89090',
    surface: 'rgba(50, 20, 20, 0.95)',
    surfaceAlt: 'rgba(70, 35, 35, 0.95)',
    border: 'rgba(212, 175, 55, 0.3)',
  },
  darkbrown: {
    primary: '#1E140F',
    secondary: '#2D2018',
    accent: '#C9A227',
    text: '#E8D5C4',
    textMuted: '#8B7355',
    surface: 'rgba(30, 20, 15, 0.95)',
    surfaceAlt: 'rgba(45, 32, 24, 0.95)',
    border: 'rgba(201, 162, 39, 0.3)',
  },
  forest: {
    primary: '#142319',
    secondary: '#233728',
    accent: '#C9A227',
    text: '#E8F0E8',
    textMuted: '#8B9B8B',
    surface: 'rgba(20, 35, 25, 0.95)',
    surfaceAlt: 'rgba(35, 55, 40, 0.95)',
    border: 'rgba(201, 162, 39, 0.3)',
  },
  gray: {
    primary: '#2D2D30',
    secondary: '#3C3C41',
    accent: '#C0A860',
    text: '#E8E8E8',
    textMuted: '#A0A0A0',
    surface: 'rgba(45, 45, 48, 0.95)',
    surfaceAlt: 'rgba(60, 60, 65, 0.95)',
    border: 'rgba(192, 168, 96, 0.3)',
  },
  maroon: {
    primary: '#281219',
    secondary: '#3A1C26',
    accent: '#D4AF37',
    text: '#F5EBE8',
    textMuted: '#A88888',
    surface: 'rgba(40, 18, 25, 0.95)',
    surfaceAlt: 'rgba(58, 28, 38, 0.95)',
    border: 'rgba(212, 175, 55, 0.3)',
  },
  navy: {
    primary: '#141928',
    secondary: '#1E283C',
    accent: '#C0A860',
    text: '#E8E8F0',
    textMuted: '#8B99A8',
    surface: 'rgba(20, 25, 40, 0.95)',
    surfaceAlt: 'rgba(30, 40, 60, 0.95)',
    border: 'rgba(192, 168, 96, 0.3)',
  },
  purple: {
    primary: '#1E1428',
    secondary: '#322341',
    accent: '#D4AF37',
    text: '#F0E8F5',
    textMuted: '#A898B8',
    surface: 'rgba(30, 20, 40, 0.95)',
    surfaceAlt: 'rgba(50, 35, 65, 0.95)',
    border: 'rgba(212, 175, 55, 0.3)',
  },
  teal: {
    primary: '#142323',
    secondary: '#233737',
    accent: '#C9A227',
    text: '#E8F5F5',
    textMuted: '#8BA8A8',
    surface: 'rgba(20, 35, 35, 0.95)',
    surfaceAlt: 'rgba(35, 55, 55, 0.95)',
    border: 'rgba(201, 162, 39, 0.3)',
  },
  white: {
    primary: '#FFFCF8',
    secondary: '#F5F0E8',
    accent: '#8B7355',
    text: '#2D2014',
    textMuted: '#5B4A38',
    surface: 'rgba(255, 252, 248, 0.95)',
    surfaceAlt: 'rgba(245, 240, 232, 0.95)',
    border: 'rgba(139, 115, 85, 0.3)',
  },
  wine: {
    primary: '#2D121C',
    secondary: '#411E2A',
    accent: '#D4AF37',
    text: '#F5EBE8',
    textMuted: '#B89898',
    surface: 'rgba(45, 18, 28, 0.95)',
    surfaceAlt: 'rgba(65, 30, 42, 0.95)',
    border: 'rgba(212, 175, 55, 0.3)',
  },
};

// Human-readable names for colors
const COLOR_NAMES: Record<string, string> = {
  black: 'Midnight Black',
  brown: 'Classic Brown',
  burgundy: 'Royal Burgundy',
  caramel: 'Warm Caramel',
  charcoal: 'Charcoal Gray',
  chocolate: 'Dark Chocolate',
  cream: 'Soft Cream',
  crimson: 'Deep Crimson',
  darkbrown: 'Espresso',
  forest: 'Forest Green',
  gray: 'Slate Gray',
  maroon: 'Rich Maroon',
  navy: 'Navy Blue',
  purple: 'Royal Purple',
  teal: 'Ocean Teal',
  white: 'Pearl White',
  wine: 'Vintage Wine',
};

const CROSS_NAMES: Record<CrossStyle, string> = {
  rusty: 'Rusty Cross',
  shiny: 'Silver Cross',
};

// Generate all 32 themes
function generateThemes(): Record<string, Theme> {
  const themes: Record<string, Theme> = {};
  const baseColors = Object.keys(COLOR_PALETTES);
  const crossStyles: CrossStyle[] = ['rusty', 'shiny'];

  for (const color of baseColors) {
    for (const cross of crossStyles) {
      const id = `${color}_${cross}`;
      const coverPath = `/images/covers/${id}.png`;

      // Check if this combination exists (some may be missing)
      // We'll include all possible combinations
      themes[id] = {
        id,
        name: `${COLOR_NAMES[color]} - ${CROSS_NAMES[cross]}`,
        baseColor: color,
        crossStyle: cross,
        cover: coverPath,
        background: `/images/backgrounds/${color}.png`,
        colors: COLOR_PALETTES[color as keyof typeof COLOR_PALETTES],
      };
    }
  }

  return themes;
}

export const THEMES: Record<string, Theme> = generateThemes();

// Default theme
export const DEFAULT_THEME = 'brown_rusty';

// Theme list for settings UI
export const THEME_LIST = Object.values(THEMES);

// Get themes grouped by base color
export function getThemesByColor(): Record<string, Theme[]> {
  const grouped: Record<string, Theme[]> = {};

  for (const theme of THEME_LIST) {
    if (!grouped[theme.baseColor]) {
      grouped[theme.baseColor] = [];
    }
    grouped[theme.baseColor].push(theme);
  }

  return grouped;
}

// Get theme by ID with fallback
export function getTheme(id: string): Theme {
  return THEMES[id] || THEMES[DEFAULT_THEME];
}

// Get available base colors
export function getBaseColors(): string[] {
  return Object.keys(COLOR_PALETTES);
}

// Get color palette by base color
export function getColorPalette(baseColor: string) {
  return COLOR_PALETTES[baseColor as keyof typeof COLOR_PALETTES] || COLOR_PALETTES.brown;
}
