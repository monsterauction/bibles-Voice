/**
 * Bookshelf Display System
 * Visual bookshelf with book spines showing reading progress
 *
 * Created: browneyes09 session - Jan 2026
 */

// --- Types ---

export interface BookSpine {
  id: string;
  bookId: string;
  title: string;
  author?: string;
  color: SpineColor;
  texture: SpineTexture;
  height: 'short' | 'medium' | 'tall';
  thickness: 'thin' | 'normal' | 'thick';
  progress: number; // 0-100
  isComplete: boolean;
  dateAdded: number;
  dateCompleted?: number;
  totalPages?: number;
  totalChapters?: number;
  category?: string;
  isFavorite: boolean;
  customLabel?: string;
}

export type SpineColor =
  | 'burgundy'
  | 'navy'
  | 'forest'
  | 'brown'
  | 'black'
  | 'cream'
  | 'gold'
  | 'silver'
  | 'red'
  | 'blue'
  | 'green'
  | 'purple'
  | 'orange'
  | 'teal';

export type SpineTexture = 'leather' | 'cloth' | 'paper' | 'embossed' | 'glossy' | 'matte';

export interface Shelf {
  id: string;
  name: string;
  position: number; // Order on bookshelf
  books: string[]; // Book IDs in order
  isDefault: boolean;
  icon?: string;
}

export interface BookshelfConfig {
  shelvesPerView: number;
  booksPerShelf: number;
  showProgress: boolean;
  showLabels: boolean;
  animateOnAdd: boolean;
  sortBy: 'dateAdded' | 'dateCompleted' | 'title' | 'author' | 'progress' | 'custom';
  sortDirection: 'asc' | 'desc';
  filterBy: 'all' | 'reading' | 'completed' | 'favorites';
}

export interface BookshelfState {
  isLoaded: boolean;
  totalBooks: number;
  completedBooks: number;
  currentlyReading: number;
  shelfCount: number;
}

// --- Constants ---

const STORAGE_KEY_SPINES = 'biblesvoice_book_spines';
const STORAGE_KEY_SHELVES = 'biblesvoice_shelves';
const STORAGE_KEY_CONFIG = 'biblesvoice_bookshelf_config';

// Color palette for book spines (CSS variables)
export const SPINE_COLORS: Record<SpineColor, { bg: string; text: string; accent: string }> = {
  burgundy: { bg: '#722F37', text: '#F5E6D3', accent: '#C4A35A' },
  navy: { bg: '#1E3A5F', text: '#F5E6D3', accent: '#C4A35A' },
  forest: { bg: '#2D4A3E', text: '#F5E6D3', accent: '#C4A35A' },
  brown: { bg: '#5D4037', text: '#F5E6D3', accent: '#C4A35A' },
  black: { bg: '#1A1A1A', text: '#F5E6D3', accent: '#C4A35A' },
  cream: { bg: '#F5E6D3', text: '#2D2D2D', accent: '#8B4513' },
  gold: { bg: '#C4A35A', text: '#2D2D2D', accent: '#8B4513' },
  silver: { bg: '#A8A8A8', text: '#2D2D2D', accent: '#4A4A4A' },
  red: { bg: '#8B2500', text: '#F5E6D3', accent: '#C4A35A' },
  blue: { bg: '#2B4F81', text: '#F5E6D3', accent: '#C4A35A' },
  green: { bg: '#3D6B4F', text: '#F5E6D3', accent: '#C4A35A' },
  purple: { bg: '#4A3B6B', text: '#F5E6D3', accent: '#C4A35A' },
  orange: { bg: '#B5651D', text: '#F5E6D3', accent: '#2D2D2D' },
  teal: { bg: '#2B6B6B', text: '#F5E6D3', accent: '#C4A35A' },
};

// Texture CSS styles
export const SPINE_TEXTURES: Record<SpineTexture, string> = {
  leather: 'background-image: url("data:image/svg+xml,..."); background-size: 100px;',
  cloth: 'background-image: repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px);',
  paper: 'background-image: none;',
  embossed: 'box-shadow: inset 0 0 10px rgba(0,0,0,0.3);',
  glossy: 'background-image: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 50%);',
  matte: 'filter: saturate(0.9);',
};

// Default shelves
const DEFAULT_SHELVES: Omit<Shelf, 'id'>[] = [
  { name: 'Currently Reading', position: 0, books: [], isDefault: true, icon: 'book-open' },
  { name: 'Completed', position: 1, books: [], isDefault: true, icon: 'check-circle' },
  { name: 'Favorites', position: 2, books: [], isDefault: true, icon: 'heart' },
  { name: 'Want to Read', position: 3, books: [], isDefault: true, icon: 'bookmark' },
];

// --- Helper Functions ---

function generateSpineColor(title: string): SpineColor {
  // Generate consistent color based on title hash
  const colors: SpineColor[] = [
    'burgundy', 'navy', 'forest', 'brown', 'black',
    'red', 'blue', 'green', 'purple', 'teal',
  ];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function generateSpineHeight(pages?: number): BookSpine['height'] {
  if (!pages) return 'medium';
  if (pages < 150) return 'short';
  if (pages > 400) return 'tall';
  return 'medium';
}

function generateSpineThickness(pages?: number): BookSpine['thickness'] {
  if (!pages) return 'normal';
  if (pages < 100) return 'thin';
  if (pages > 500) return 'thick';
  return 'normal';
}

// --- BookshelfManager Class ---

export type BookshelfListener = (state: BookshelfState) => void;

export class BookshelfManager {
  private spines: Map<string, BookSpine>;
  private shelves: Map<string, Shelf>;
  private config: BookshelfConfig;
  private listeners: Set<BookshelfListener>;
  private state: BookshelfState;

  constructor() {
    this.spines = new Map();
    this.shelves = new Map();
    this.config = {
      shelvesPerView: 3,
      booksPerShelf: 12,
      showProgress: true,
      showLabels: true,
      animateOnAdd: true,
      sortBy: 'dateAdded',
      sortDirection: 'desc',
      filterBy: 'all',
    };
    this.listeners = new Set();
    this.state = {
      isLoaded: false,
      totalBooks: 0,
      completedBooks: 0,
      currentlyReading: 0,
      shelfCount: 0,
    };

    this.loadFromStorage();
  }

  // --- Storage ---

  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      // Load spines
      const spinesJson = localStorage.getItem(STORAGE_KEY_SPINES);
      if (spinesJson) {
        const spinesArray: [string, BookSpine][] = JSON.parse(spinesJson);
        this.spines = new Map(spinesArray);
      }

      // Load shelves
      const shelvesJson = localStorage.getItem(STORAGE_KEY_SHELVES);
      if (shelvesJson) {
        const shelvesArray: [string, Shelf][] = JSON.parse(shelvesJson);
        this.shelves = new Map(shelvesArray);
      } else {
        // Create default shelves
        this.createDefaultShelves();
      }

      // Load config
      const configJson = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (configJson) {
        this.config = { ...this.config, ...JSON.parse(configJson) };
      }

      this.updateState();
    } catch (error) {
      console.error('Failed to load bookshelf data:', error);
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY_SPINES, JSON.stringify([...this.spines]));
      localStorage.setItem(STORAGE_KEY_SHELVES, JSON.stringify([...this.shelves]));
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(this.config));
    } catch (error) {
      console.error('Failed to save bookshelf data:', error);
    }
  }

  private createDefaultShelves(): void {
    DEFAULT_SHELVES.forEach((shelf) => {
      const id = `shelf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.shelves.set(id, { ...shelf, id });
    });
    this.saveToStorage();
  }

  // --- State Management ---

  private updateState(): void {
    const allSpines = [...this.spines.values()];

    this.state = {
      isLoaded: true,
      totalBooks: allSpines.length,
      completedBooks: allSpines.filter((s) => s.isComplete).length,
      currentlyReading: allSpines.filter((s) => s.progress > 0 && !s.isComplete).length,
      shelfCount: this.shelves.size,
    };

    this.notifyListeners();
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  // --- Public API ---

  subscribe(listener: BookshelfListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): BookshelfState {
    return this.state;
  }

  getConfig(): BookshelfConfig {
    return { ...this.config };
  }

  updateConfig(updates: Partial<BookshelfConfig>): void {
    this.config = { ...this.config, ...updates };
    this.saveToStorage();
    this.updateState();
  }

  // --- Book Spines ---

  addBook(book: {
    bookId: string;
    title: string;
    author?: string;
    totalPages?: number;
    totalChapters?: number;
    category?: string;
    color?: SpineColor;
    texture?: SpineTexture;
  }): BookSpine {
    const spine: BookSpine = {
      id: `spine_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      bookId: book.bookId,
      title: book.title,
      author: book.author,
      color: book.color || generateSpineColor(book.title),
      texture: book.texture || 'leather',
      height: generateSpineHeight(book.totalPages),
      thickness: generateSpineThickness(book.totalPages),
      progress: 0,
      isComplete: false,
      dateAdded: Date.now(),
      totalPages: book.totalPages,
      totalChapters: book.totalChapters,
      category: book.category,
      isFavorite: false,
    };

    this.spines.set(spine.id, spine);

    // Add to "Currently Reading" shelf by default
    const currentlyReadingShelf = this.getShelfByName('Currently Reading');
    if (currentlyReadingShelf) {
      currentlyReadingShelf.books.push(spine.id);
      this.shelves.set(currentlyReadingShelf.id, currentlyReadingShelf);
    }

    this.saveToStorage();
    this.updateState();

    return spine;
  }

  updateBook(
    spineId: string,
    updates: Partial<
      Pick<
        BookSpine,
        'progress' | 'isComplete' | 'color' | 'texture' | 'isFavorite' | 'customLabel'
      >
    >
  ): void {
    const spine = this.spines.get(spineId);
    if (!spine) return;

    // Apply updates
    if (updates.progress !== undefined) spine.progress = updates.progress;
    if (updates.isComplete !== undefined) {
      spine.isComplete = updates.isComplete;
      if (updates.isComplete && !spine.dateCompleted) {
        spine.dateCompleted = Date.now();
      }
    }
    if (updates.color !== undefined) spine.color = updates.color;
    if (updates.texture !== undefined) spine.texture = updates.texture;
    if (updates.isFavorite !== undefined) spine.isFavorite = updates.isFavorite;
    if (updates.customLabel !== undefined) spine.customLabel = updates.customLabel;

    this.spines.set(spineId, spine);

    // Auto-move to completed shelf
    if (updates.isComplete) {
      this.moveToShelf(spineId, 'Completed');
    }

    // Auto-add to favorites shelf
    if (updates.isFavorite) {
      const favShelf = this.getShelfByName('Favorites');
      if (favShelf && !favShelf.books.includes(spineId)) {
        favShelf.books.push(spineId);
        this.shelves.set(favShelf.id, favShelf);
      }
    }

    this.saveToStorage();
    this.updateState();
  }

  removeBook(spineId: string): void {
    this.spines.delete(spineId);

    // Remove from all shelves
    for (const shelf of this.shelves.values()) {
      shelf.books = shelf.books.filter((id) => id !== spineId);
    }

    this.saveToStorage();
    this.updateState();
  }

  getBook(spineId: string): BookSpine | null {
    return this.spines.get(spineId) || null;
  }

  getBookByBookId(bookId: string): BookSpine | null {
    for (const spine of this.spines.values()) {
      if (spine.bookId === bookId) return spine;
    }
    return null;
  }

  getAllBooks(): BookSpine[] {
    return [...this.spines.values()];
  }

  getFilteredBooks(): BookSpine[] {
    let books = [...this.spines.values()];

    // Apply filter
    switch (this.config.filterBy) {
      case 'reading':
        books = books.filter((b) => b.progress > 0 && !b.isComplete);
        break;
      case 'completed':
        books = books.filter((b) => b.isComplete);
        break;
      case 'favorites':
        books = books.filter((b) => b.isFavorite);
        break;
    }

    // Apply sort
    books.sort((a, b) => {
      let comparison = 0;
      switch (this.config.sortBy) {
        case 'dateAdded':
          comparison = a.dateAdded - b.dateAdded;
          break;
        case 'dateCompleted':
          comparison = (a.dateCompleted || 0) - (b.dateCompleted || 0);
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'author':
          comparison = (a.author || '').localeCompare(b.author || '');
          break;
        case 'progress':
          comparison = a.progress - b.progress;
          break;
      }
      return this.config.sortDirection === 'asc' ? comparison : -comparison;
    });

    return books;
  }

  // --- Shelves ---

  addShelf(name: string, icon?: string): Shelf {
    const shelf: Shelf = {
      id: `shelf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      position: this.shelves.size,
      books: [],
      isDefault: false,
      icon,
    };

    this.shelves.set(shelf.id, shelf);
    this.saveToStorage();
    this.updateState();

    return shelf;
  }

  updateShelf(shelfId: string, updates: Partial<Pick<Shelf, 'name' | 'icon' | 'position'>>): void {
    const shelf = this.shelves.get(shelfId);
    if (!shelf) return;

    if (updates.name !== undefined) shelf.name = updates.name;
    if (updates.icon !== undefined) shelf.icon = updates.icon;
    if (updates.position !== undefined) shelf.position = updates.position;

    this.shelves.set(shelfId, shelf);
    this.saveToStorage();
    this.updateState();
  }

  removeShelf(shelfId: string): void {
    const shelf = this.shelves.get(shelfId);
    if (!shelf || shelf.isDefault) return; // Can't remove default shelves

    this.shelves.delete(shelfId);
    this.saveToStorage();
    this.updateState();
  }

  getShelf(shelfId: string): Shelf | null {
    return this.shelves.get(shelfId) || null;
  }

  getShelfByName(name: string): Shelf | null {
    for (const shelf of this.shelves.values()) {
      if (shelf.name === name) return shelf;
    }
    return null;
  }

  getAllShelves(): Shelf[] {
    return [...this.shelves.values()].sort((a, b) => a.position - b.position);
  }

  getBooksOnShelf(shelfId: string): BookSpine[] {
    const shelf = this.shelves.get(shelfId);
    if (!shelf) return [];

    return shelf.books
      .map((id) => this.spines.get(id))
      .filter((s): s is BookSpine => s !== undefined);
  }

  moveToShelf(spineId: string, shelfName: string): void {
    const targetShelf = this.getShelfByName(shelfName);
    if (!targetShelf) return;

    // Remove from other shelves (except Favorites which can coexist)
    if (shelfName !== 'Favorites') {
      for (const shelf of this.shelves.values()) {
        if (shelf.name !== 'Favorites' && shelf.name !== shelfName) {
          shelf.books = shelf.books.filter((id) => id !== spineId);
        }
      }
    }

    // Add to target shelf
    if (!targetShelf.books.includes(spineId)) {
      targetShelf.books.push(spineId);
    }

    this.shelves.set(targetShelf.id, targetShelf);
    this.saveToStorage();
    this.updateState();
  }

  reorderBooksOnShelf(shelfId: string, bookIds: string[]): void {
    const shelf = this.shelves.get(shelfId);
    if (!shelf) return;

    shelf.books = bookIds;
    this.shelves.set(shelfId, shelf);
    this.saveToStorage();
  }

  // --- Styling Helpers ---

  getSpineStyle(spine: BookSpine): React.CSSProperties {
    const colors = SPINE_COLORS[spine.color];

    return {
      backgroundColor: colors.bg,
      color: colors.text,
      borderColor: colors.accent,
      height: spine.height === 'short' ? '120px' : spine.height === 'tall' ? '180px' : '150px',
      width: spine.thickness === 'thin' ? '20px' : spine.thickness === 'thick' ? '40px' : '30px',
    };
  }

  getProgressOverlayStyle(spine: BookSpine): React.CSSProperties {
    return {
      height: `${spine.progress}%`,
      backgroundColor: 'rgba(255, 215, 0, 0.3)', // Gold overlay for progress
      position: 'absolute' as const,
      bottom: 0,
      left: 0,
      right: 0,
      transition: 'height 0.3s ease',
    };
  }

  // --- Statistics ---

  getStats(): {
    totalBooks: number;
    completedBooks: number;
    currentlyReading: number;
    averageProgress: number;
    favoriteCount: number;
    totalPagesRead: number;
  } {
    const allSpines = [...this.spines.values()];
    const totalProgress = allSpines.reduce((sum, s) => sum + s.progress, 0);
    const totalPagesRead = allSpines.reduce((sum, s) => {
      if (s.totalPages) {
        return sum + Math.floor((s.progress / 100) * s.totalPages);
      }
      return sum;
    }, 0);

    return {
      totalBooks: allSpines.length,
      completedBooks: allSpines.filter((s) => s.isComplete).length,
      currentlyReading: allSpines.filter((s) => s.progress > 0 && !s.isComplete).length,
      averageProgress: allSpines.length > 0 ? totalProgress / allSpines.length : 0,
      favoriteCount: allSpines.filter((s) => s.isFavorite).length,
      totalPagesRead,
    };
  }

  // --- Import/Export ---

  exportData(): string {
    return JSON.stringify({
      spines: [...this.spines],
      shelves: [...this.shelves],
      config: this.config,
    });
  }

  importData(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);
      if (data.spines) this.spines = new Map(data.spines);
      if (data.shelves) this.shelves = new Map(data.shelves);
      if (data.config) this.config = { ...this.config, ...data.config };

      this.saveToStorage();
      this.updateState();
    } catch (error) {
      console.error('Failed to import bookshelf data:', error);
      throw new Error('Invalid bookshelf data format');
    }
  }

  clearAllData(): void {
    this.spines.clear();
    this.shelves.clear();
    this.createDefaultShelves();
    this.saveToStorage();
    this.updateState();
  }
}

// --- Singleton ---

let bookshelfManagerInstance: BookshelfManager | null = null;

export function getBookshelfManager(): BookshelfManager {
  if (!bookshelfManagerInstance) {
    bookshelfManagerInstance = new BookshelfManager();
  }
  return bookshelfManagerInstance;
}
