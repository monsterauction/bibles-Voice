/**
 * Ask Your Book - AI Q&A System
 * Answer questions about book content using semantic search and LLM
 *
 * Created: browneyes09 session - Jan 2026
 */

import {
  SemanticSearch,
  getSemanticSearch,
  type TextChunk,
  type SearchResult,
} from './semantic-search';
import { pipeline, env } from '@huggingface/transformers';

// Configure for browser
env.allowLocalModels = false;
env.useBrowserCache = true;

// Types
export interface Question {
  text: string;
  timestamp: number;
}

export interface Answer {
  text: string;
  confidence: number;
  sources: AnswerSource[];
  isDirectAnswer: boolean;
}

export interface AnswerSource {
  chunk: TextChunk;
  relevance: number;
  excerpt: string;
}

export interface QASession {
  id: string;
  bookId: string;
  history: { question: Question; answer: Answer }[];
}

export interface AskBookConfig {
  topK: number;                  // Number of relevant chunks to retrieve
  minRelevance: number;          // Minimum relevance score for sources
  maxSourceLength: number;       // Max characters per source excerpt
  useLocalModel: boolean;        // Use local model for answer generation
  contextWindow: number;         // Max context tokens for answer generation
}

const DEFAULT_CONFIG: AskBookConfig = {
  topK: 5,
  minRelevance: 0.5,
  maxSourceLength: 500,
  useLocalModel: true,
  contextWindow: 2048,
};

// Question classification types
export type QuestionType =
  | 'factual'        // Who, what, when, where
  | 'explanatory'    // Why, how
  | 'comparative'    // Compare/contrast
  | 'summarization'  // Summarize, overview
  | 'opinion'        // What do you think
  | 'quotation';     // Find quote

/**
 * AskBook - Question answering system for books
 */
export class AskBook {
  private semanticSearch: SemanticSearch;
  private config: AskBookConfig;
  private qaModel: any = null;
  private isInitialized = false;
  private sessions: Map<string, QASession> = new Map();

  constructor(config: Partial<AskBookConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.semanticSearch = getSemanticSearch();
  }

  /**
   * Initialize the QA system
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Initialize semantic search
      if (!this.semanticSearch.ready) {
        await this.semanticSearch.initialize();
      }

      // Load QA model if using local model
      if (this.config.useLocalModel) {
        console.log('Loading QA model...');
        this.qaModel = await pipeline(
          'question-answering',
          'Xenova/distilbert-base-uncased-distilled-squad'
        );
        console.log('QA model loaded');
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize AskBook:', error);
      throw error;
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<AskBookConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Ask a question about the indexed content
   */
  async ask(question: string, sessionId?: string): Promise<Answer> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    // Classify the question type
    const questionType = this.classifyQuestion(question);

    // Retrieve relevant chunks
    const relevantChunks = await this.retrieveContext(question);

    if (relevantChunks.length === 0) {
      return {
        text: "I couldn't find any relevant information in the book to answer your question.",
        confidence: 0,
        sources: [],
        isDirectAnswer: false,
      };
    }

    // Generate answer based on question type
    let answer: Answer;

    switch (questionType) {
      case 'quotation':
        answer = await this.handleQuotationQuestion(question, relevantChunks);
        break;
      case 'summarization':
        answer = await this.handleSummarizationQuestion(question, relevantChunks);
        break;
      case 'comparative':
        answer = await this.handleComparativeQuestion(question, relevantChunks);
        break;
      default:
        answer = await this.handleFactualQuestion(question, relevantChunks);
    }

    // Store in session if provided
    if (sessionId) {
      this.addToSession(sessionId, { text: question, timestamp: Date.now() }, answer);
    }

    return answer;
  }

  /**
   * Classify the question type
   */
  private classifyQuestion(question: string): QuestionType {
    const lowerQ = question.toLowerCase();

    // Quotation questions
    if (/quote|verse|passage|exact words|where does it say/i.test(lowerQ)) {
      return 'quotation';
    }

    // Summarization questions
    if (/summarize|summary|overview|main (point|idea|theme)|what is .* about/i.test(lowerQ)) {
      return 'summarization';
    }

    // Comparative questions
    if (/compare|contrast|difference|similar|versus|vs\.|between .* and/i.test(lowerQ)) {
      return 'comparative';
    }

    // Explanatory questions
    if (/^(why|how)\b/i.test(lowerQ) || /explain|meaning|significance/i.test(lowerQ)) {
      return 'explanatory';
    }

    // Opinion questions
    if (/think|opinion|view|believe|feel about/i.test(lowerQ)) {
      return 'opinion';
    }

    // Default to factual
    return 'factual';
  }

  /**
   * Retrieve relevant context for the question
   */
  private async retrieveContext(question: string): Promise<SearchResult[]> {
    const results = await this.semanticSearch.search(question, this.config.topK * 2);

    // Filter by minimum relevance
    return results.filter(r => r.similarity >= this.config.minRelevance)
      .slice(0, this.config.topK);
  }

  /**
   * Handle factual questions using QA model
   */
  private async handleFactualQuestion(
    question: string,
    context: SearchResult[]
  ): Promise<Answer> {
    // Combine context into a single string
    const contextText = context
      .map(r => r.chunk.text)
      .join('\n\n');

    let answerText = '';
    let confidence = 0;

    if (this.qaModel) {
      try {
        const result = await this.qaModel(question, contextText);
        answerText = result.answer;
        confidence = result.score;
      } catch (error) {
        console.error('QA model error:', error);
        // Fall back to extractive approach
        answerText = this.extractBestAnswer(question, context);
        confidence = context[0]?.similarity || 0;
      }
    } else {
      // No QA model - use extractive approach
      answerText = this.extractBestAnswer(question, context);
      confidence = context[0]?.similarity || 0;
    }

    return {
      text: answerText,
      confidence,
      sources: this.formatSources(context),
      isDirectAnswer: confidence > 0.7,
    };
  }

  /**
   * Handle quotation questions
   */
  private async handleQuotationQuestion(
    question: string,
    context: SearchResult[]
  ): Promise<Answer> {
    // For quotation questions, return the most relevant chunk directly
    const bestMatch = context[0];

    if (!bestMatch) {
      return {
        text: "I couldn't find a matching quote in the book.",
        confidence: 0,
        sources: [],
        isDirectAnswer: false,
      };
    }

    const text = bestMatch.chunk.metadata?.source
      ? `"${bestMatch.chunk.text}"\n\n— ${bestMatch.chunk.metadata.source}`
      : `"${bestMatch.chunk.text}"`;

    return {
      text,
      confidence: bestMatch.similarity,
      sources: this.formatSources([bestMatch]),
      isDirectAnswer: true,
    };
  }

  /**
   * Handle summarization questions
   */
  private async handleSummarizationQuestion(
    question: string,
    context: SearchResult[]
  ): Promise<Answer> {
    // Combine key points from multiple sources
    const keyPoints = context.slice(0, 3).map((r, i) => {
      const excerpt = this.truncateText(r.chunk.text, 200);
      return `${i + 1}. ${excerpt}`;
    });

    const summary = `Based on the content, here are the key points:\n\n${keyPoints.join('\n\n')}`;

    return {
      text: summary,
      confidence: context.reduce((sum, r) => sum + r.similarity, 0) / context.length,
      sources: this.formatSources(context),
      isDirectAnswer: false,
    };
  }

  /**
   * Handle comparative questions
   */
  private async handleComparativeQuestion(
    question: string,
    context: SearchResult[]
  ): Promise<Answer> {
    // Extract comparison terms
    const comparisonMatch = question.match(/between\s+(.+?)\s+and\s+(.+?)(?:\?|$)/i) ||
      question.match(/(.+?)\s+(?:vs\.?|versus)\s+(.+?)(?:\?|$)/i);

    let answerText: string;

    if (comparisonMatch) {
      const term1 = comparisonMatch[1].trim();
      const term2 = comparisonMatch[2].trim();

      // Find context mentioning each term
      const context1 = context.filter(r =>
        r.chunk.text.toLowerCase().includes(term1.toLowerCase())
      );
      const context2 = context.filter(r =>
        r.chunk.text.toLowerCase().includes(term2.toLowerCase())
      );

      answerText = `Regarding "${term1}":\n${this.truncateText(context1[0]?.chunk.text || 'No specific information found.', 200)}\n\nRegarding "${term2}":\n${this.truncateText(context2[0]?.chunk.text || 'No specific information found.', 200)}`;
    } else {
      // General comparison
      answerText = context.slice(0, 2)
        .map((r, i) => `Perspective ${i + 1}: ${this.truncateText(r.chunk.text, 200)}`)
        .join('\n\n');
    }

    return {
      text: answerText,
      confidence: context[0]?.similarity || 0,
      sources: this.formatSources(context),
      isDirectAnswer: false,
    };
  }

  /**
   * Extract best answer using simple heuristics
   */
  private extractBestAnswer(question: string, context: SearchResult[]): string {
    if (context.length === 0) {
      return "I couldn't find relevant information to answer this question.";
    }

    // Get question keywords
    const keywords = this.extractKeywords(question);

    // Find sentence with most keyword overlap
    let bestSentence = '';
    let bestScore = 0;

    for (const result of context) {
      const sentences = result.chunk.text.split(/[.!?]+/);

      for (const sentence of sentences) {
        const score = keywords.reduce((sum, kw) =>
          sum + (sentence.toLowerCase().includes(kw.toLowerCase()) ? 1 : 0), 0
        );

        if (score > bestScore && sentence.length > 20) {
          bestScore = score;
          bestSentence = sentence.trim();
        }
      }
    }

    return bestSentence || this.truncateText(context[0].chunk.text, 300);
  }

  /**
   * Extract keywords from question
   */
  private extractKeywords(question: string): string[] {
    const stopWords = new Set([
      'what', 'who', 'where', 'when', 'why', 'how', 'is', 'are', 'was',
      'were', 'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of',
      'and', 'or', 'but', 'does', 'did', 'do', 'can', 'could', 'would',
      'should', 'this', 'that', 'these', 'those', 'it', 'its',
    ]);

    return question
      .toLowerCase()
      .replace(/[?.,!]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));
  }

  /**
   * Format sources for display
   */
  private formatSources(results: SearchResult[]): AnswerSource[] {
    return results.map(r => ({
      chunk: r.chunk,
      relevance: r.similarity,
      excerpt: this.truncateText(r.chunk.text, this.config.maxSourceLength),
    }));
  }

  /**
   * Truncate text to max length
   */
  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;

    // Try to break at word boundary
    const truncated = text.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');

    return (lastSpace > maxLength * 0.7 ? truncated.slice(0, lastSpace) : truncated) + '...';
  }

  /**
   * Create a new QA session
   */
  createSession(bookId: string): string {
    const id = `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    this.sessions.set(id, {
      id,
      bookId,
      history: [],
    });
    return id;
  }

  /**
   * Add Q&A to session history
   */
  private addToSession(sessionId: string, question: Question, answer: Answer): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.history.push({ question, answer });
    }
  }

  /**
   * Get session history
   */
  getSessionHistory(sessionId: string): { question: Question; answer: Answer }[] {
    return this.sessions.get(sessionId)?.history || [];
  }

  /**
   * Clear session
   */
  clearSession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  /**
   * Get suggested questions based on content
   */
  async suggestQuestions(bookId?: string): Promise<string[]> {
    const suggestions = [
      "What is the main theme of this book?",
      "Who are the main characters?",
      "What happens at the beginning?",
      "Can you summarize the key points?",
      "What lessons can be learned from this?",
    ];

    // If we have indexed content, we could generate more specific suggestions
    // For now, return generic suggestions

    return suggestions;
  }

  /**
   * Check if system is ready
   */
  get ready(): boolean {
    return this.isInitialized;
  }
}

// Singleton instance
let askBook: AskBook | null = null;

export function getAskBook(config?: Partial<AskBookConfig>): AskBook {
  if (!askBook) {
    askBook = new AskBook(config);
  } else if (config) {
    askBook.updateConfig(config);
  }
  return askBook;
}
