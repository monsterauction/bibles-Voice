import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { translate, translateBatch, detectLanguage, LANGUAGES } from '@/lib/translator';

// GET - Get available languages
export async function GET() {
  return NextResponse.json({
    languages: LANGUAGES,
    engines: [
      { id: 'libre', name: 'LibreTranslate', free: true, available: true },
      { id: 'google', name: 'Google Translate', free: false, available: !!process.env.GOOGLE_TRANSLATE_API_KEY },
      { id: 'deepl', name: 'DeepL', free: false, available: !!process.env.DEEPL_API_KEY },
    ],
  });
}

// POST - Translate text
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { text, texts, targetLanguage, sourceLanguage = 'auto', engine = 'libre' } = body;

    if (!targetLanguage) {
      return NextResponse.json({ error: 'Target language is required' }, { status: 400 });
    }

    // Batch translation
    if (texts && Array.isArray(texts)) {
      if (texts.length > 100) {
        return NextResponse.json({ error: 'Maximum 100 texts per batch' }, { status: 400 });
      }

      const results = await translateBatch(texts, targetLanguage, sourceLanguage, { engine });
      return NextResponse.json({ results });
    }

    // Single translation
    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    if (text.length > 10000) {
      return NextResponse.json({ error: 'Text too long (max 10000 characters)' }, { status: 400 });
    }

    const result = await translate(text, targetLanguage, sourceLanguage, { engine });
    return NextResponse.json(result);

  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Translation failed' },
      { status: 500 }
    );
  }
}
