/**
 * Semantic Search
 * Vector embeddings for content understanding and similarity search
 *
 * Uses Transformers.js with all-MiniLM-L6-v2 for efficient browser-based embeddings
 *
 * Created: browneyes09 session - Jan 2026
 * Updated: browneyes17 session - Added IndexedDB persistence
 */

import { pipeline, env } from '@huggingface/transformers';
import Dexie, { type Table } from 'dexie';

// Configure Transformers.js for browser
env.allowLocalModels = false;
env.useBrowserCache = true;

// IndexedDB storage key for metadata
const SEARCH_INDEX_META_KEY = 'semantic_search_index_meta';

// Types
export interface TextChunk {
  id: string;
  text: string;
  metadata?: {
    bookId?: string;
    chapterId?: string;
    verseNumber?: number;
    pageNumber?: number;
    position?: number;
    source?: string;
  };
}

export interface EmbeddedChunk extends TextChunk {
  embedding: number[];
}

export interface SearchResult {
  chunk: TextChunk;
  score: number;
  similarity: number;
}

export interface SemanticSearchState {
  isInitialized: boolean;
  isIndexing: boolean;
  indexedChunks: number;
  modelLoaded: boolean;
}

// IndexedDB record for storing embedded chunks
interface StoredEmbeddedChunk {
  id: string;
  text: string;
  bookId?: string;
  chapterId?: string;
  verseNumber?: number;
  pageNumber?: number;
  position?: number;
  source?: string;
  embedding: string; // JSON stringified array for storage
  createdAt: Date;
}

// Index metadata
interface SearchIndexMeta {
  id: string;
  totalChunks: number;
  lastUpdated: Date;
  bookIds: string[];
}

// Dexie database for semantic search
class SemanticSearchDatabase extends Dexie {
  chunks!: Table<StoredEmbeddedChunk>;
  meta!: Table<SearchIndexMeta>;

  constructor() {
    super('MySpokenPagesSemanticSearch');
    this.version(1).stores({
      chunks: 'id, bookId, chapterId, createdAt',
      meta: 'id',
    });
  }
}

// Database instance (lazy initialized)
let searchDb: SemanticSearchDatabase | null = null;

function getSearchDb(): SemanticSearchDatabase {
  if (!searchDb) {
    searchDb = new SemanticSearchDatabase();
  }
  return searchDb;
}

// Model configuration
const MODEL_NAME = 'Xenova/all-MiniLM-L6-v2';
const EMBEDDING_DIMENSION = 384;
const MAX_CHUNK_LENGTH = 512; // tokens

/**
 * SemanticSearch - Vector-based content search
 */
export class SemanticSearch {
  private embedder: any = null;
  private index: Map<string, EmbeddedChunk> = new Map();
  private state: SemanticSearchState = {
    isInitialized: false,
    isIndexing: false,
    indexedChunks: 0,
    modelLoaded: false,
  };
  private listeners: Set<(state: SemanticSearchState) => void> = new Set();

  constructor() {}

  /**
   * Initialize the embedding model and load persisted index
   */
  async initialize(): Promise<void> {
    if (this.state.isInitialized) return;

    try {
      console.log('Loading embedding model...');
      this.embedder = await pipeline('feature-extraction', MODEL_NAME);

      this.state.modelLoaded = true;

      // Load persisted index from IndexedDB
      await this.loadFromIndexedDB();

      this.state.isInitialized = true;
      this.notifyListeners();
      console.log('Embedding model loaded successfully');
      console.log(`Loaded ${this.index.size} chunks from IndexedDB`);
    } catch (error) {
      console.error('Failed to initialize SemanticSearch:', error);
      throw error;
    }
  }

  /**
   * Load index from IndexedDB
   */
  private async loadFromIndexedDB(): Promise<void> {
    try {
      const db = getSearchDb();
      const storedChunks = await db.chunks.toArray();

      for (const stored of storedChunks) {
        const embedding = JSON.parse(stored.embedding);
        this.index.set(stored.id, {
          id: stored.id,
          text: stored.text,
          metadata: {
            bookId: stored.bookId,
            chapterId: stored.chapterId,
            verseNumber: stored.verseNumber,
            pageNumber: stored.pageNumber,
            position: stored.position,
            source: stored.source,
          },
          embedding,
        });
      }

      this.state.indexedChunks = this.index.size;
    } catch (error) {
      console.warn('Failed to load search index from IndexedDB:', error);
      // Continue with empty index
    }
  }

  /**
   * Save a chunk to IndexedDB
   */
  private async saveChunkToIndexedDB(chunk: EmbeddedChunk): Promise<void> {
    try {
      const db = getSearchDb();
      await db.chunks.put({
        id: chunk.id,
        text: chunk.text,
        bookId: chunk.metadata?.bookId,
        chapterId: chunk.metadata?.chapterId,
        verseNumber: chunk.metadata?.verseNumber,
        pageNumber: chunk.metadata?.pageNumber,
        position: chunk.metadata?.position,
        source: chunk.metadata?.source,
        embedding: JSON.stringify(chunk.embedding),
        createdAt: new Date(),
      });

      // Update metadata
      await this.updateIndexMeta();
    } catch (error) {
      console.warn('Failed to save chunk to IndexedDB:', error);
    }
  }

  /**
   * Remove a chunk from IndexedDB
   */
  private async removeChunkFromIndexedDB(id: string): Promise<void> {
    try {
      const db = getSearchDb();
      await db.chunks.delete(id);
      await this.updateIndexMeta();
    } catch (error) {
      console.warn('Failed to remove chunk from IndexedDB:', error);
    }
  }

  /**
   * Update index metadata in IndexedDB
   */
  private async updateIndexMeta(): Promise<void> {
    try {
      const db = getSearchDb();
      const bookIds = new Set<string>();

      for (const chunk of this.index.values()) {
        if (chunk.metadata?.bookId) {
          bookIds.add(chunk.metadata.bookId);
        }
      }

      await db.meta.put({
        id: SEARCH_INDEX_META_KEY,
        totalChunks: this.index.size,
        lastUpdated: new Date(),
        bookIds: Array.from(bookIds),
      });
    } catch (error) {
      console.warn('Failed to update index metadata:', error);
    }
  }

  /**
   * Clear IndexedDB storage
   */
  private async clearIndexedDB(): Promise<void> {
    try {
      const db = getSearchDb();
      await db.chunks.clear();
      await db.meta.clear();
    } catch (error) {
      console.warn('Failed to clear IndexedDB:', error);
    }
  }

  /**
   * Get current state
   */
  getState(): SemanticSearchState {
    return { ...this.state };
  }

  /**
   * Subscribe to state changes
   */
  subscribe(listener: (state: SemanticSearchState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  /**
   * Generate embedding for text
   */
  async embed(text: string): Promise<number[]> {
    if (!this.embedder) {
      await this.initialize();
    }

    const output = await this.embedder(text, {
      pooling: 'mean',
      normalize: true,
    });

    // Convert to regular array
    return Array.from(output.data);
  }

  /**
   * Generate embeddings for multiple texts (batched)
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    if (!this.embedder) {
      await this.initialize();
    }

    const embeddings: number[][] = [];

    // Process in batches to avoid memory issues
    const batchSize = 8;
    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);

      for (const text of batch) {
        const embedding = await this.embed(text);
        embeddings.push(embedding);
      }
    }

    return embeddings;
  }

  /**
   * Index chunks for searching (with IndexedDB persistence)
   */
  async indexChunks(
    chunks: TextChunk[],
    onProgress?: (indexed: number, total: number) => void
  ): Promise<void> {
    if (!this.embedder) {
      await this.initialize();
    }

    this.state.isIndexing = true;
    this.notifyListeners();

    try {
      const db = getSearchDb();
      const batchSize = 50; // Save to IndexedDB in batches for performance
      const chunksToSave: StoredEmbeddedChunk[] = [];

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];

        // Generate embedding
        const embedding = await this.embed(chunk.text);

        // Create embedded chunk
        const embeddedChunk: EmbeddedChunk = {
          ...chunk,
          embedding,
        };

        // Store in memory index
        this.index.set(chunk.id, embeddedChunk);

        // Prepare for IndexedDB batch save
        chunksToSave.push({
          id: chunk.id,
          text: chunk.text,
          bookId: chunk.metadata?.bookId,
          chapterId: chunk.metadata?.chapterId,
          verseNumber: chunk.metadata?.verseNumber,
          pageNumber: chunk.metadata?.pageNumber,
          position: chunk.metadata?.position,
          source: chunk.metadata?.source,
          embedding: JSON.stringify(embedding),
          createdAt: new Date(),
        });

        // Save batch to IndexedDB
        if (chunksToSave.length >= batchSize) {
          await db.chunks.bulkPut(chunksToSave);
          chunksToSave.length = 0;
        }

        this.state.indexedChunks = this.index.size;
        onProgress?.(i + 1, chunks.length);
      }

      // Save remaining chunks
      if (chunksToSave.length > 0) {
        await db.chunks.bulkPut(chunksToSave);
      }

      // Update metadata
      await this.updateIndexMeta();
    } finally {
      this.state.isIndexing = false;
      this.notifyListeners();
    }
  }

  /**
   * Add a single chunk to the index (with IndexedDB persistence)
   */
  async addChunk(chunk: TextChunk): Promise<void> {
    const embedding = await this.embed(chunk.text);
    const embeddedChunk: EmbeddedChunk = { ...chunk, embedding };
    this.index.set(chunk.id, embeddedChunk);
    this.state.indexedChunks = this.index.size;
    this.notifyListeners();

    // Persist to IndexedDB
    await this.saveChunkToIndexedDB(embeddedChunk);
  }

  /**
   * Remove a chunk from the index (with IndexedDB persistence)
   */
  async removeChunk(id: string): Promise<boolean> {
    const removed = this.index.delete(id);
    if (removed) {
      this.state.indexedChunks = this.index.size;
      this.notifyListeners();

      // Remove from IndexedDB
      await this.removeChunkFromIndexedDB(id);
    }
    return removed;
  }

  /**
   * Search for similar content
   */
  async search(query: string, topK: number = 10): Promise<SearchResult[]> {
    if (this.index.size === 0) {
      return [];
    }

    // Get query embedding
    const queryEmbedding = await this.embed(query);

    // Calculate similarities
    const results: SearchResult[] = [];

    for (const [, chunk] of this.index) {
      const similarity = this.cosineSimilarity(queryEmbedding, chunk.embedding);
      results.push({
        chunk: {
          id: chunk.id,
          text: chunk.text,
          metadata: chunk.metadata,
        },
        score: similarity,
        similarity,
      });
    }

    // Sort by similarity and return top K
    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  /**
   * Find similar chunks to a given chunk
   */
  async findSimilar(chunkId: string, topK: number = 5): Promise<SearchResult[]> {
    const sourceChunk = this.index.get(chunkId);
    if (!sourceChunk) {
      return [];
    }

    const results: SearchResult[] = [];

    for (const [id, chunk] of this.index) {
      if (id === chunkId) continue; // Skip self

      const similarity = this.cosineSimilarity(sourceChunk.embedding, chunk.embedding);
      results.push({
        chunk: {
          id: chunk.id,
          text: chunk.text,
          metadata: chunk.metadata,
        },
        score: similarity,
        similarity,
      });
    }

    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Vectors must have same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    if (magnitude === 0) return 0;

    return dotProduct / magnitude;
  }

  /**
   * Split text into chunks for indexing
   */
  static chunkText(
    text: string,
    options: {
      chunkSize?: number;
      overlap?: number;
      bookId?: string;
      chapterId?: string;
    } = {}
  ): TextChunk[] {
    const {
      chunkSize = 500,
      overlap = 100,
      bookId,
      chapterId,
    } = options;

    const chunks: TextChunk[] = [];

    // Split by paragraphs first
    const paragraphs = text.split(/\n\n+/);
    let currentChunk = '';
    let position = 0;

    for (const paragraph of paragraphs) {
      if (currentChunk.length + paragraph.length > chunkSize) {
        // Save current chunk
        if (currentChunk.trim()) {
          chunks.push({
            id: `${bookId || 'doc'}-${chapterId || 'ch'}-${position}`,
            text: currentChunk.trim(),
            metadata: {
              bookId,
              chapterId,
              position,
            },
          });
          position++;
        }

        // Start new chunk with overlap
        const words = currentChunk.split(' ');
        const overlapWords = words.slice(-Math.floor(overlap / 5));
        currentChunk = overlapWords.join(' ') + ' ' + paragraph;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }

    // Don't forget the last chunk
    if (currentChunk.trim()) {
      chunks.push({
        id: `${bookId || 'doc'}-${chapterId || 'ch'}-${position}`,
        text: currentChunk.trim(),
        metadata: {
          bookId,
          chapterId,
          position,
        },
      });
    }

    return chunks;
  }

  /**
   * Split Bible text into verse chunks
   */
  static chunkBibleText(
    text: string,
    options: {
      bookId?: string;
      chapterId?: string;
    } = {}
  ): TextChunk[] {
    const { bookId, chapterId } = options;
    const chunks: TextChunk[] = [];

    // Match verse patterns: "1 In the beginning..." or "1:1 In the beginning..."
    const versePattern = /(\d+(?::\d+)?)\s+([^0-9]+?)(?=\d+(?::\d+)?\s|$)/g;
    let match;

    while ((match = versePattern.exec(text)) !== null) {
      const verseRef = match[1];
      const verseText = match[2].trim();

      if (verseText) {
        chunks.push({
          id: `${bookId || 'bible'}-${chapterId || 'ch'}-v${verseRef}`,
          text: verseText,
          metadata: {
            bookId,
            chapterId,
            verseNumber: parseInt(verseRef.split(':').pop() || verseRef),
            source: `${chapterId || 'Chapter'}:${verseRef}`,
          },
        });
      }
    }

    return chunks;
  }

  /**
   * Export index for persistence
   */
  exportIndex(): { chunks: EmbeddedChunk[] } {
    return {
      chunks: Array.from(this.index.values()),
    };
  }

  /**
   * Import previously saved index
   */
  importIndex(data: { chunks: EmbeddedChunk[] }): void {
    this.index.clear();
    for (const chunk of data.chunks) {
      this.index.set(chunk.id, chunk);
    }
    this.state.indexedChunks = this.index.size;
    this.notifyListeners();
  }

  /**
   * Clear the index (including IndexedDB)
   */
  async clearIndex(): Promise<void> {
    this.index.clear();
    this.state.indexedChunks = 0;
    this.notifyListeners();

    // Clear IndexedDB storage
    await this.clearIndexedDB();
  }

  /**
   * Get number of indexed chunks
   */
  get size(): number {
    return this.index.size;
  }

  /**
   * Check if model is ready
   */
  get ready(): boolean {
    return this.state.isInitialized && this.state.modelLoaded;
  }
}

// Singleton instance
let semanticSearch: SemanticSearch | null = null;

export function getSemanticSearch(): SemanticSearch {
  if (!semanticSearch) {
    semanticSearch = new SemanticSearch();
  }
  return semanticSearch;
}
