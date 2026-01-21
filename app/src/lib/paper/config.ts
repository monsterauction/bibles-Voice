/**
 * BiblesVoice Paper Texture Configuration
 * 20 Paper Styles (5 Plain + 5 Classic + 5 Textured + 5 Dark)
 *
 * From BUILD_TODO.md Section 11: UI/UX Implementation
 */

export type PaperCategory = 'plain' | 'classic' | 'textured' | 'dark';

export interface PaperStyle {
  id: string;
  letter: string;
  name: string;
  category: PaperCategory;
  description: string;
  // Either an image path or CSS styles
  image?: string;
  css: {
    background: string;
    color: string;
    // Optional additional styles
    textShadow?: string;
    filter?: string;
  };
}

export const PAPER_STYLES: PaperStyle[] = [
  // ========== PLAIN (A-E) ==========
  {
    id: 'pure-cream',
    letter: 'A',
    name: 'Pure Cream',
    category: 'plain',
    description: 'Clean cream background',
    css: {
      background: '#FFF8E7',
      color: '#2D2014',
    },
  },
  {
    id: 'soft-white',
    letter: 'B',
    name: 'Soft White',
    category: 'plain',
    description: 'Nearly white with subtle warmth',
    css: {
      background: '#FEFEFE',
      color: '#1a1a1a',
      textShadow: '0 1px 2px rgba(0,0,0,0.05)',
    },
  },
  {
    id: 'warm-ivory',
    letter: 'C',
    name: 'Warm Ivory',
    category: 'plain',
    description: 'Gradient cream to old lace',
    css: {
      background: 'linear-gradient(180deg, #FFFEF5 0%, #FDF5E6 100%)',
      color: '#3D2914',
    },
  },
  {
    id: 'cool-gray',
    letter: 'D',
    name: 'Cool Gray',
    category: 'plain',
    description: 'Light gray, modern feel',
    css: {
      background: '#F5F5F5',
      color: '#2a2a2a',
    },
  },
  {
    id: 'sepia-light',
    letter: 'E',
    name: 'Sepia Light',
    category: 'plain',
    description: 'Light tan, classic look',
    css: {
      background: '#F5EBD7',
      color: '#3D2914',
    },
  },

  // ========== CLASSIC (F-J) ==========
  {
    id: 'aged-parchment',
    letter: 'F',
    name: 'Aged Parchment',
    category: 'classic',
    description: 'Gradient with aging effect',
    image: '/images/papers/download (6).jpg',
    css: {
      background: 'linear-gradient(180deg, #F5E6D3 0%, #E8D5B7 50%, #D4C4A8 100%)',
      color: '#3D2914',
    },
  },
  {
    id: 'antique-manuscript',
    letter: 'G',
    name: 'Antique Manuscript',
    category: 'classic',
    description: 'Noise texture, aged look',
    image: '/images/papers/download (5).jpg',
    css: {
      background: '#E8DCC8',
      color: '#2D1F10',
    },
  },
  {
    id: 'old-book-page',
    letter: 'H',
    name: 'Old Book Page',
    category: 'classic',
    description: 'Corner aging effects',
    image: '/images/papers/download (4).jpg',
    css: {
      background: '#F0E6D2',
      color: '#3A2A1A',
    },
  },
  {
    id: 'vellum',
    letter: 'I',
    name: 'Vellum',
    category: 'classic',
    description: 'Smooth aged leather feel',
    image: '/images/papers/download (3).jpg',
    css: {
      background: '#EDE4D3',
      color: '#2D2014',
    },
  },
  {
    id: 'tea-stained',
    letter: 'J',
    name: 'Tea-Stained',
    category: 'classic',
    description: 'Random stain patterns',
    image: '/images/papers/download (2).jpg',
    css: {
      background: '#E5D9C3',
      color: '#3D2914',
    },
  },

  // ========== TEXTURED (K-O) ==========
  {
    id: 'linen',
    letter: 'K',
    name: 'Linen',
    category: 'textured',
    description: 'Woven fabric texture',
    image: '/images/papers/pexels-eva-bronzini-7598667.jpg',
    css: {
      background: '#F8F4EF',
      color: '#2D2014',
    },
  },
  {
    id: 'canvas',
    letter: 'L',
    name: 'Canvas',
    category: 'textured',
    description: 'Artist canvas texture',
    image: '/images/papers/pexels-eva-bronzini-7598668.jpg',
    css: {
      background: '#FAF6F1',
      color: '#2D2014',
    },
  },
  {
    id: 'watercolor',
    letter: 'M',
    name: 'Watercolor',
    category: 'textured',
    description: 'Soft wash effects',
    image: '/images/papers/download (1).jpg',
    css: {
      background: '#FDF9F3',
      color: '#3A2A1A',
    },
  },
  {
    id: 'leather',
    letter: 'N',
    name: 'Leather',
    category: 'textured',
    description: 'Leather grain texture',
    image: '/images/papers/pexels-jibarofoto-2294881.jpg',
    css: {
      background: '#D4C4A8',
      color: '#2D1F10',
    },
  },
  {
    id: 'papyrus',
    letter: 'O',
    name: 'Papyrus',
    category: 'textured',
    description: 'Ancient paper texture',
    image: '/images/papers/pexels-pixabay-207300.jpg',
    css: {
      background: '#E8DCC8',
      color: '#3D2914',
    },
  },

  // ========== DARK MODE (P-T) ==========
  {
    id: 'dark-parchment',
    letter: 'P',
    name: 'Dark Parchment',
    category: 'dark',
    description: 'Warm dark brown',
    css: {
      background: '#2A2018',
      color: '#E8D5C4',
    },
  },
  {
    id: 'midnight-blue',
    letter: 'Q',
    name: 'Midnight Blue',
    category: 'dark',
    description: 'Deep blue-gray',
    css: {
      background: '#1a1e2e',
      color: '#E0E4EF',
    },
  },
  {
    id: 'sepia-dark',
    letter: 'R',
    name: 'Sepia Dark',
    category: 'dark',
    description: 'Dark brown tones',
    css: {
      background: '#1E1810',
      color: '#D4C4A8',
    },
  },
  {
    id: 'true-black',
    letter: 'S',
    name: 'True Black',
    category: 'dark',
    description: 'Pure black OLED',
    css: {
      background: '#0a0a0a',
      color: '#E8E8E8',
    },
  },
  {
    id: 'charcoal',
    letter: 'T',
    name: 'Charcoal',
    category: 'dark',
    description: 'Soft dark gray',
    css: {
      background: '#252525',
      color: '#E0E0E0',
    },
  },
];

// Default paper style
export const DEFAULT_PAPER = 'aged-parchment';

// Get paper by ID
export function getPaper(id: string): PaperStyle {
  return PAPER_STYLES.find(p => p.id === id) || PAPER_STYLES.find(p => p.id === DEFAULT_PAPER)!;
}

// Get papers by category
export function getPapersByCategory(category: PaperCategory): PaperStyle[] {
  return PAPER_STYLES.filter(p => p.category === category);
}

// Get all paper categories
export function getPaperCategories(): PaperCategory[] {
  return ['plain', 'classic', 'textured', 'dark'];
}

// Category display names
export const CATEGORY_NAMES: Record<PaperCategory, string> = {
  plain: 'Plain',
  classic: 'Classic',
  textured: 'Textured',
  dark: 'Dark Mode',
};
