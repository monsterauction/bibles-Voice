/**
 * AI Module Index
 * Exports all AI functionality for semantic search, cross-references, and Q&A
 *
 * Created: browneyes09 session - Jan 2026
 */

// Semantic Search exports
export {
  SemanticSearch,
  getSemanticSearch,
  type TextChunk,
  type EmbeddedChunk,
  type SearchResult,
  type SemanticSearchState,
} from './semantic-search';

// Cross-References exports
export {
  CrossReferenceEngine,
  getCrossReferenceEngine,
  type CrossReference,
  type ReferenceType,
  type CrossRefConfig,
} from './cross-references';

// Ask Your Book exports
export {
  AskBook,
  getAskBook,
  type Question,
  type Answer,
  type AnswerSource,
  type QASession,
  type AskBookConfig,
  type QuestionType,
} from './ask-book';

// React Hooks exports
export {
  useSemanticSearch,
  type UseSemanticSearchOptions,
  type UseSemanticSearchReturn,
} from './useSemanticSearch';

export {
  useAskBook,
  type UseAskBookOptions,
  type UseAskBookReturn,
  type QAHistoryItem,
} from './useAskBook';

export {
  useCrossReferences,
  type UseCrossReferencesOptions,
  type UseCrossReferencesReturn,
} from './useCrossReferences';
