import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// R2 catalog URL
const R2_CATALOG_URL = process.env.R2_PUBLIC_URL
  ? `${process.env.R2_PUBLIC_URL}/bibles/catalog.json`
  : null;

// Cache for R2 catalog (revalidate every 5 minutes)
let cachedR2Catalog: any = null;
let cacheTimestamp = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Translation interface for R2 catalog
interface R2Translation {
  filename: string;
  code: string;
  name: string;
  language: string;
  languageCode: string;
  source: string;
  compressedSize: number;
  isFreeTier: boolean;
  isPublicDomain: boolean;
}

/**
 * Fetch catalog from R2 (5327 translations)
 */
async function fetchR2Catalog(): Promise<any | null> {
  // Check cache
  if (cachedR2Catalog && Date.now() - cacheTimestamp < CACHE_TTL) {
    return cachedR2Catalog;
  }

  if (!R2_CATALOG_URL) return null;

  try {
    const response = await fetch(R2_CATALOG_URL, { next: { revalidate: 300 } });
    if (!response.ok) return null;
    cachedR2Catalog = await response.json();
    cacheTimestamp = Date.now();
    return cachedR2Catalog;
  } catch (error) {
    console.error('Failed to fetch R2 catalog:', error);
    return null;
  }
}

/**
 * GET /api/bible/catalog
 * Returns list of all available Bible translations
 *
 * Query params:
 * - language: Filter by language (e.g., "English", "Spanish")
 * - search: Search by name or code
 * - source: "db" | "r2" | "all" (default: "all")
 * - page: Page number for pagination
 * - limit: Results per page (default: 100, max: 500)
 * - freeTierOnly: Only show free tier translations
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get("language");
    const search = searchParams.get("search")?.toLowerCase();
    const source = searchParams.get("source") || "all";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100"), 500);
    const freeTierOnly = searchParams.get("freeTierOnly") === "true";

    let translations: any[] = [];
    let languages: string[] = [];

    // Fetch from database if requested
    if (source === "db" || source === "all") {
      try {
        const where: any = {};

        if (language) {
          where.language = language;
        }

        if (search) {
          where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { code: { contains: search, mode: "insensitive" } },
          ];
        }

        const dbTranslations = await prisma.bibleTranslation.findMany({
          where,
          select: {
            id: true,
            code: true,
            name: true,
            language: true,
            languageCode: true,
            description: true,
            copyright: true,
            isPublicDomain: true,
            fileSize: true,
            verseCount: true,
            bookCount: true,
            hasRedLetter: true,
            sampleVerses: true,
          },
          orderBy: [{ language: "asc" }, { name: "asc" }],
        });

        translations = dbTranslations.map(t => ({ ...t, source: 'db' }));

        const dbLanguages = await prisma.bibleTranslation.findMany({
          select: { language: true },
          distinct: ["language"],
          orderBy: { language: "asc" },
        });
        languages = dbLanguages.map(l => l.language);
      } catch (dbError) {
        console.warn("Database query failed, falling back to R2:", dbError);
      }
    }

    // Fetch from R2 catalog if requested or no DB results
    if ((source === "r2" || source === "all") && (translations.length === 0 || source === "r2")) {
      const r2Catalog = await fetchR2Catalog();

      if (r2Catalog?.translations) {
        let r2Translations: R2Translation[] = r2Catalog.translations;

        // Apply filters
        if (language) {
          r2Translations = r2Translations.filter(t => t.language === language);
        }

        if (search) {
          r2Translations = r2Translations.filter(t =>
            t.name.toLowerCase().includes(search) ||
            t.code.toLowerCase().includes(search)
          );
        }

        if (freeTierOnly) {
          r2Translations = r2Translations.filter(t => t.isFreeTier);
        }

        // Convert to API format
        const mapped = r2Translations.map(t => ({
          id: t.filename,
          code: t.code,
          name: t.name,
          language: t.language,
          languageCode: t.languageCode,
          description: `From ${t.source}`,
          copyright: t.isPublicDomain ? 'Public Domain' : 'See source',
          isPublicDomain: t.isPublicDomain,
          isFreeTier: t.isFreeTier,
          fileSize: t.compressedSize,
          filename: t.filename,
          source: 'r2',
        }));

        // Merge or replace
        if (source === "all" && translations.length > 0) {
          // Merge, avoiding duplicates by code
          const existingCodes = new Set(translations.map(t => t.code));
          const newTranslations = mapped.filter(t => !existingCodes.has(t.code));
          translations = [...translations, ...newTranslations];
        } else {
          translations = mapped;
        }

        // Get languages from R2
        if (r2Catalog.languages) {
          const r2Languages = Object.keys(r2Catalog.languages);
          languages = [...new Set([...languages, ...r2Languages])].sort();
        }
      }
    }

    // Sort by language, then name
    translations.sort((a, b) => {
      if (a.language !== b.language) return a.language.localeCompare(b.language);
      return a.name.localeCompare(b.name);
    });

    // Pagination
    const total = translations.length;
    const startIndex = (page - 1) * limit;
    const paginated = translations.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      translations: paginated,
      languages,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      meta: {
        dbCount: translations.filter(t => t.source === 'db').length,
        r2Count: translations.filter(t => t.source === 'r2').length,
      },
    });
  } catch (error) {
    console.error("Error fetching Bible catalog:", error);
    return NextResponse.json(
      { error: "Failed to fetch Bible catalog" },
      { status: 500 }
    );
  }
}
