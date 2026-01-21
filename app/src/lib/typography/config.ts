/**
 * BiblesVoice Typography Configuration
 * 24 Body Fonts + 16 Heading Fonts
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

export interface FontOption {
  id: string;
  name: string;
  family: string;
  googleFont: string; // Name for Google Fonts URL
  category: 'body' | 'heading';
  weights?: number[];
}

// ========== BODY FONTS (24 serif fonts for reading) ==========
export const BODY_FONTS: FontOption[] = [
  {
    id: 'eb-garamond',
    name: 'EB Garamond',
    family: "'EB Garamond', Georgia, serif",
    googleFont: 'EB+Garamond:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'crimson-text',
    name: 'Crimson Text',
    family: "'Crimson Text', Georgia, serif",
    googleFont: 'Crimson+Text:wght@400;600;700',
    category: 'body',
    weights: [400, 600, 700],
  },
  {
    id: 'libre-baskerville',
    name: 'Libre Baskerville',
    family: "'Libre Baskerville', Georgia, serif",
    googleFont: 'Libre+Baskerville:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    family: "'Playfair Display', Georgia, serif",
    googleFont: 'Playfair+Display:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'lora',
    name: 'Lora',
    family: "'Lora', Georgia, serif",
    googleFont: 'Lora:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'merriweather',
    name: 'Merriweather',
    family: "'Merriweather', Georgia, serif",
    googleFont: 'Merriweather:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'cormorant-garamond',
    name: 'Cormorant Garamond',
    family: "'Cormorant Garamond', Georgia, serif",
    googleFont: 'Cormorant+Garamond:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'spectral',
    name: 'Spectral',
    family: "'Spectral', Georgia, serif",
    googleFont: 'Spectral:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'source-serif-pro',
    name: 'Source Serif Pro',
    family: "'Source Serif Pro', Georgia, serif",
    googleFont: 'Source+Serif+Pro:wght@400;600;700',
    category: 'body',
    weights: [400, 600, 700],
  },
  {
    id: 'noto-serif',
    name: 'Noto Serif',
    family: "'Noto Serif', Georgia, serif",
    googleFont: 'Noto+Serif:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'pt-serif',
    name: 'PT Serif',
    family: "'PT Serif', Georgia, serif",
    googleFont: 'PT+Serif:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'alegreya',
    name: 'Alegreya',
    family: "'Alegreya', Georgia, serif",
    googleFont: 'Alegreya:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'vollkorn',
    name: 'Vollkorn',
    family: "'Vollkorn', Georgia, serif",
    googleFont: 'Vollkorn:wght@400;500;600;700',
    category: 'body',
    weights: [400, 500, 600, 700],
  },
  {
    id: 'cardo',
    name: 'Cardo',
    family: "'Cardo', Georgia, serif",
    googleFont: 'Cardo:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'old-standard-tt',
    name: 'Old Standard TT',
    family: "'Old Standard TT', Georgia, serif",
    googleFont: 'Old+Standard+TT:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'sorts-mill-goudy',
    name: 'Sorts Mill Goudy',
    family: "'Sorts Mill Goudy', Georgia, serif",
    googleFont: 'Sorts+Mill+Goudy',
    category: 'body',
    weights: [400],
  },
  {
    id: 'gentium-book-basic',
    name: 'Gentium Book Basic',
    family: "'Gentium Book Basic', Georgia, serif",
    googleFont: 'Gentium+Book+Basic:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'neuton',
    name: 'Neuton',
    family: "'Neuton', Georgia, serif",
    googleFont: 'Neuton:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'amiri',
    name: 'Amiri',
    family: "'Amiri', Georgia, serif",
    googleFont: 'Amiri:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
  {
    id: 'della-respira',
    name: 'Della Respira',
    family: "'Della Respira', Georgia, serif",
    googleFont: 'Della+Respira',
    category: 'body',
    weights: [400],
  },
  {
    id: 'im-fell-english',
    name: 'IM Fell English',
    family: "'IM Fell English', Georgia, serif",
    googleFont: 'IM+Fell+English',
    category: 'body',
    weights: [400],
  },
  {
    id: 'goudy-bookletter-1911',
    name: 'Goudy Bookletter 1911',
    family: "'Goudy Bookletter 1911', Georgia, serif",
    googleFont: 'Goudy+Bookletter+1911',
    category: 'body',
    weights: [400],
  },
  {
    id: 'fanwood-text',
    name: 'Fanwood Text',
    family: "'Fanwood Text', Georgia, serif",
    googleFont: 'Fanwood+Text',
    category: 'body',
    weights: [400],
  },
  {
    id: 'judson',
    name: 'Judson',
    family: "'Judson', Georgia, serif",
    googleFont: 'Judson:wght@400;700',
    category: 'body',
    weights: [400, 700],
  },
];

// ========== HEADING FONTS (16 calligraphy fonts for titles) ==========
export const HEADING_FONTS: FontOption[] = [
  {
    id: 'great-vibes',
    name: 'Great Vibes',
    family: "'Great Vibes', cursive",
    googleFont: 'Great+Vibes',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'pinyon-script',
    name: 'Pinyon Script',
    family: "'Pinyon Script', cursive",
    googleFont: 'Pinyon+Script',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'tangerine',
    name: 'Tangerine',
    family: "'Tangerine', cursive",
    googleFont: 'Tangerine:wght@400;700',
    category: 'heading',
    weights: [400, 700],
  },
  {
    id: 'alex-brush',
    name: 'Alex Brush',
    family: "'Alex Brush', cursive",
    googleFont: 'Alex+Brush',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'allura',
    name: 'Allura',
    family: "'Allura', cursive",
    googleFont: 'Allura',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'parisienne',
    name: 'Parisienne',
    family: "'Parisienne', cursive",
    googleFont: 'Parisienne',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'rochester',
    name: 'Rochester',
    family: "'Rochester', cursive",
    googleFont: 'Rochester',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'satisfy',
    name: 'Satisfy',
    family: "'Satisfy', cursive",
    googleFont: 'Satisfy',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'marck-script',
    name: 'Marck Script',
    family: "'Marck Script', cursive",
    googleFont: 'Marck+Script',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'italianno',
    name: 'Italianno',
    family: "'Italianno', cursive",
    googleFont: 'Italianno',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'sacramento',
    name: 'Sacramento',
    family: "'Sacramento', cursive",
    googleFont: 'Sacramento',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'mr-dafoe',
    name: 'Mr Dafoe',
    family: "'Mr Dafoe', cursive",
    googleFont: 'Mr+Dafoe',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'niconne',
    name: 'Niconne',
    family: "'Niconne', cursive",
    googleFont: 'Niconne',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'herr-von-muellerhoff',
    name: 'Herr Von Muellerhoff',
    family: "'Herr Von Muellerhoff', cursive",
    googleFont: 'Herr+Von+Muellerhoff',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'monsieur-la-doulaise',
    name: 'Monsieur La Doulaise',
    family: "'Monsieur La Doulaise', cursive",
    googleFont: 'Monsieur+La+Doulaise',
    category: 'heading',
    weights: [400],
  },
  {
    id: 'mrs-saint-delafield',
    name: 'Mrs Saint Delafield',
    family: "'Mrs Saint Delafield', cursive",
    googleFont: 'Mrs+Saint+Delafield',
    category: 'heading',
    weights: [400],
  },
];

// Combine all fonts
export const ALL_FONTS = [...BODY_FONTS, ...HEADING_FONTS];

// Defaults
export const DEFAULT_BODY_FONT = 'eb-garamond';
export const DEFAULT_HEADING_FONT = 'great-vibes';

// Get font by ID
export function getFont(id: string): FontOption | undefined {
  return ALL_FONTS.find(f => f.id === id);
}

export function getBodyFont(id: string): FontOption {
  return BODY_FONTS.find(f => f.id === id) || BODY_FONTS[0];
}

export function getHeadingFont(id: string): FontOption {
  return HEADING_FONTS.find(f => f.id === id) || HEADING_FONTS[0];
}

// Generate Google Fonts URL for selected fonts
export function generateGoogleFontsUrl(fontIds: string[]): string {
  const fonts = fontIds
    .map(id => getFont(id))
    .filter((f): f is FontOption => f !== undefined);

  if (fonts.length === 0) return '';

  const familyParams = fonts.map(f => f.googleFont).join('&family=');
  return `https://fonts.googleapis.com/css2?family=${familyParams}&display=swap`;
}
