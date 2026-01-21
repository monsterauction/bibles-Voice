/**
 * Cross-References
 * Find and link related passages across books
 *
 * Created: browneyes09 session - Jan 2026
 */

import {
  SemanticSearch,
  getSemanticSearch,
  type TextChunk,
  type SearchResult,
} from './semantic-search';

// Cross-reference types
export interface CrossReference {
  sourceId: string;
  sourceText: string;
  sourceMetadata?: TextChunk['metadata'];
  targetId: string;
  targetText: string;
  targetMetadata?: TextChunk['metadata'];
  similarity: number;
  referenceType: ReferenceType;
}

export type ReferenceType =
  | 'similar_theme'      // Similar topic/theme
  | 'parallel_passage'   // Nearly identical content
  | 'related_concept'    // Related but different angle
  | 'quote_reference'    // Direct quote or reference
  | 'continuation'       // Continues the story/thought
  | 'contrast';          // Contrasting viewpoint

// Reference thresholds
const THRESHOLDS = {
  parallel_passage: 0.92,    // Very high similarity
  quote_reference: 0.85,     // High similarity with specific markers
  continuation: 0.80,        // High similarity, sequential
  similar_theme: 0.70,       // Moderate similarity
  related_concept: 0.55,     // Lower similarity but still related
  contrast: 0.40,            // Minimum for any relation
};

// Configuration
export interface CrossRefConfig {
  minSimilarity: number;
  maxRefsPerChunk: number;
  includeContrasts: boolean;
  sameBookAllowed: boolean;
}

const DEFAULT_CONFIG: CrossRefConfig = {
  minSimilarity: 0.55,
  maxRefsPerChunk: 5,
  includeContrasts: false,
  sameBookAllowed: true,
};

/**
 * CrossReferenceEngine - Find related passages
 */
export class CrossReferenceEngine {
  private semanticSearch: SemanticSearch;
  private config: CrossRefConfig;
  private referenceCache: Map<string, CrossReference[]> = new Map();

  constructor(config: Partial<CrossRefConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.semanticSearch = getSemanticSearch();
  }

  /**
   * Initialize (ensures semantic search is ready)
   */
  async initialize(): Promise<void> {
    if (!this.semanticSearch.ready) {
      await this.semanticSearch.initialize();
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<CrossRefConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Find cross-references for a specific chunk
   */
  async findReferences(chunkId: string): Promise<CrossReference[]> {
    // Check cache
    if (this.referenceCache.has(chunkId)) {
      return this.referenceCache.get(chunkId)!;
    }

    // Find similar chunks
    const similar = await this.semanticSearch.findSimilar(
      chunkId,
      this.config.maxRefsPerChunk * 2 // Get extra to filter
    );

    // Convert to cross-references
    const refs = this.convertToReferences(chunkId, similar);

    // Cache results
    this.referenceCache.set(chunkId, refs);

    return refs;
  }

  /**
   * Find references for a query text (not in index)
   */
  async findReferencesForText(text: string): Promise<CrossReference[]> {
    const similar = await this.semanticSearch.search(
      text,
      this.config.maxRefsPerChunk * 2
    );

    return similar
      .filter(result => result.similarity >= this.config.minSimilarity)
      .map(result => ({
        sourceId: 'query',
        sourceText: text,
        targetId: result.chunk.id,
        targetText: result.chunk.text,
        targetMetadata: result.chunk.metadata,
        similarity: result.similarity,
        referenceType: this.classifyReferenceType(
          text,
          result.chunk.text,
          result.similarity
        ),
      }))
      .slice(0, this.config.maxRefsPerChunk);
  }

  /**
   * Convert search results to cross-references
   */
  private convertToReferences(
    sourceId: string,
    results: SearchResult[]
  ): CrossReference[] {
    const refs: CrossReference[] = [];

    for (const result of results) {
      // Skip if below threshold
      if (result.similarity < this.config.minSimilarity) {
        continue;
      }

      // Skip same book if not allowed
      const sourceBookId = sourceId.split('-')[0];
      const targetBookId = result.chunk.id.split('-')[0];
      if (!this.config.sameBookAllowed && sourceBookId === targetBookId) {
        continue;
      }

      // Classify reference type
      const referenceType = this.classifyReferenceType(
        '', // Source text not available here
        result.chunk.text,
        result.similarity
      );

      // Skip contrasts if not included
      if (referenceType === 'contrast' && !this.config.includeContrasts) {
        continue;
      }

      refs.push({
        sourceId,
        sourceText: '', // Would need to look up
        targetId: result.chunk.id,
        targetText: result.chunk.text,
        targetMetadata: result.chunk.metadata,
        similarity: result.similarity,
        referenceType,
      });

      if (refs.length >= this.config.maxRefsPerChunk) {
        break;
      }
    }

    return refs;
  }

  /**
   * Classify the type of reference based on similarity and content
   */
  private classifyReferenceType(
    sourceText: string,
    targetText: string,
    similarity: number
  ): ReferenceType {
    // Parallel passage - very high similarity
    if (similarity >= THRESHOLDS.parallel_passage) {
      return 'parallel_passage';
    }

    // Quote reference - check for quote markers
    if (similarity >= THRESHOLDS.quote_reference) {
      const hasQuoteMarkers = this.hasQuoteMarkers(sourceText, targetText);
      if (hasQuoteMarkers) {
        return 'quote_reference';
      }
    }

    // Continuation - high similarity, might be sequential
    if (similarity >= THRESHOLDS.continuation) {
      return 'continuation';
    }

    // Similar theme
    if (similarity >= THRESHOLDS.similar_theme) {
      return 'similar_theme';
    }

    // Related concept
    if (similarity >= THRESHOLDS.related_concept) {
      return 'related_concept';
    }

    // Contrast (lowest threshold)
    return 'contrast';
  }

  /**
   * Check if texts contain quote markers
   */
  private hasQuoteMarkers(source: string, target: string): boolean {
    const quotePatterns = [
      /it is written/i,
      /as [\w\s]+ said/i,
      /according to/i,
      /scripture says/i,
      /the word says/i,
      /quoted/i,
      /fulfilled/i,
    ];

    const combinedText = source + ' ' + target;
    return quotePatterns.some(pattern => pattern.test(combinedText));
  }

  /**
   * Build cross-reference network for all indexed content
   */
  async buildReferenceNetwork(
    onProgress?: (current: number, total: number) => void
  ): Promise<Map<string, CrossReference[]>> {
    const index = this.semanticSearch.exportIndex();
    const network = new Map<string, CrossReference[]>();

    const total = index.chunks.length;

    for (let i = 0; i < index.chunks.length; i++) {
      const chunk = index.chunks[i];
      const refs = await this.findReferences(chunk.id);
      network.set(chunk.id, refs);

      onProgress?.(i + 1, total);
    }

    return network;
  }

  /**
   * Get reference type display name
   */
  static getReferenceTypeName(type: ReferenceType): string {
    const names: Record<ReferenceType, string> = {
      similar_theme: 'Similar Theme',
      parallel_passage: 'Parallel Passage',
      related_concept: 'Related Concept',
      quote_reference: 'Quote/Reference',
      continuation: 'Continuation',
      contrast: 'Contrast',
    };
    return names[type];
  }

  /**
   * Get reference type description
   */
  static getReferenceTypeDescription(type: ReferenceType): string {
    const descriptions: Record<ReferenceType, string> = {
      similar_theme: 'Discusses a similar topic or theme',
      parallel_passage: 'Nearly identical content, possibly from another source',
      related_concept: 'Related but explores a different angle',
      quote_reference: 'Contains a direct quote or reference',
      continuation: 'Continues the same story or line of thought',
      contrast: 'Presents a contrasting viewpoint',
    };
    return descriptions[type];
  }

  /**
   * Clear reference cache
   */
  clearCache(): void {
    this.referenceCache.clear();
  }

  /**
   * Export reference network
   */
  exportNetwork(): Record<string, CrossReference[]> {
    const exported: Record<string, CrossReference[]> = {};
    for (const [key, refs] of this.referenceCache) {
      exported[key] = refs;
    }
    return exported;
  }

  /**
   * Import reference network
   */
  importNetwork(data: Record<string, CrossReference[]>): void {
    this.referenceCache.clear();
    for (const [key, refs] of Object.entries(data)) {
      this.referenceCache.set(key, refs);
    }
  }
}

// Singleton instance
let crossRefEngine: CrossReferenceEngine | null = null;

export function getCrossReferenceEngine(
  config?: Partial<CrossRefConfig>
): CrossReferenceEngine {
  if (!crossRefEngine) {
    crossRefEngine = new CrossReferenceEngine(config);
  } else if (config) {
    crossRefEngine.updateConfig(config);
  }
  return crossRefEngine;
}
