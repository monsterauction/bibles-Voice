/**
 * Built-in Translator
 * Translates text to any language using LibreTranslate (free) or other APIs
 */

// Supported translation engines
export type TranslationEngine = 'libre' | 'google' | 'deepl' | 'browser';

// Language codes
export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

// Common languages
export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά' },
  { code: 'la', name: 'Latin', nativeName: 'Latina' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu' },
  { code: 'fil', name: 'Filipino', nativeName: 'Filipino' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi' },
];

export interface TranslationResult {
  original: string;
  translated: string;
  sourceLanguage: string;
  targetLanguage: string;
  engine: TranslationEngine;
  cached: boolean;
}

export interface TranslatorOptions {
  engine?: TranslationEngine;
  cacheResults?: boolean;
}

// LibreTranslate public instances (free)
const LIBRE_TRANSLATE_URLS = [
  'https://libretranslate.com',
  'https://translate.argosopentech.com',
  'https://translate.terraprint.co',
];

/**
 * Translate text using LibreTranslate (free, open source)
 */
async function translateWithLibre(
  text: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<string> {
  const errors: string[] = [];

  for (const baseUrl of LIBRE_TRANSLATE_URLS) {
    try {
      const response = await fetch(`${baseUrl}/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: text,
          source: sourceLanguage,
          target: targetLanguage,
          format: 'text',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.translatedText;
      }

      errors.push(`${baseUrl}: HTTP ${response.status}`);
    } catch (error) {
      errors.push(`${baseUrl}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  throw new Error(`All LibreTranslate instances failed: ${errors.join(', ')}`);
}

/**
 * Translate using Google Translate API (requires API key)
 */
async function translateWithGoogle(
  text: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<string> {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!apiKey) {
    throw new Error('Google Translate API key not configured');
  }

  const response = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: text,
        source: sourceLanguage,
        target: targetLanguage,
        format: 'text',
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Google Translate error: HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.data.translations[0].translatedText;
}

/**
 * Translate using DeepL API (requires API key)
 */
async function translateWithDeepL(
  text: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<string> {
  const apiKey = process.env.DEEPL_API_KEY;
  if (!apiKey) {
    throw new Error('DeepL API key not configured');
  }

  // DeepL uses uppercase language codes
  const response = await fetch('https://api-free.deepl.com/v2/translate', {
    method: 'POST',
    headers: {
      'Authorization': `DeepL-Auth-Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: [text],
      source_lang: sourceLanguage.toUpperCase(),
      target_lang: targetLanguage.toUpperCase(),
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepL error: HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.translations[0].text;
}

/**
 * Main translate function - tries engines in order of preference
 */
export async function translate(
  text: string,
  targetLanguage: string,
  sourceLanguage: string = 'auto',
  options: TranslatorOptions = {}
): Promise<TranslationResult> {
  const { engine = 'libre' } = options;

  let translated: string;

  switch (engine) {
    case 'google':
      translated = await translateWithGoogle(text, sourceLanguage, targetLanguage);
      break;
    case 'deepl':
      translated = await translateWithDeepL(text, sourceLanguage, targetLanguage);
      break;
    case 'libre':
    default:
      translated = await translateWithLibre(text, sourceLanguage === 'auto' ? 'en' : sourceLanguage, targetLanguage);
      break;
  }

  return {
    original: text,
    translated,
    sourceLanguage,
    targetLanguage,
    engine,
    cached: false,
  };
}

/**
 * Translate multiple texts in batch
 */
export async function translateBatch(
  texts: string[],
  targetLanguage: string,
  sourceLanguage: string = 'en',
  options: TranslatorOptions = {}
): Promise<TranslationResult[]> {
  // For now, translate one by one
  // Future optimization: batch API calls where supported
  const results: TranslationResult[] = [];

  for (const text of texts) {
    const result = await translate(text, targetLanguage, sourceLanguage, options);
    results.push(result);
  }

  return results;
}

/**
 * Detect language of text
 */
export async function detectLanguage(text: string): Promise<string> {
  for (const baseUrl of LIBRE_TRANSLATE_URLS) {
    try {
      const response = await fetch(`${baseUrl}/detect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q: text }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          return data[0].language;
        }
      }
    } catch {
      continue;
    }
  }

  return 'en'; // Default to English if detection fails
}

/**
 * Get language name from code
 */
export function getLanguageName(code: string): string {
  const lang = LANGUAGES.find(l => l.code === code);
  return lang ? lang.name : code;
}

/**
 * Get native language name from code
 */
export function getLanguageNativeName(code: string): string {
  const lang = LANGUAGES.find(l => l.code === code);
  return lang ? lang.nativeName : code;
}
